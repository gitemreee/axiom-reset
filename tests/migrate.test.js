// tests/migrate.test.js
import { describe, it, expect } from "vitest";
import {
  migrateV1,
  legacyToState,
  detectAndMigrate,
  describeImport,
  structuredEveningToNote,
} from "../src/state/migrate.js";
import { parseImportFile } from "../src/state/storage.js";
import { SCHEMA_VERSION, blank } from "../src/state/schema.js";
import { localDay } from "../src/logic/journey.js";
import { otopilotAnswers } from "./fixtures/answers.js";

const legacyProgram = (over = {}) => ({
  answers: { ...otopilotAnswers, consent18: true },
  createdAt: "2026-01-10T08:30:00.000Z",
  yonTaslagi: "Sabahları kitap okumak",
  firstSubtraction: "Gereksiz bildirimler",
  eslemeSentence: "Kahveden sonra iki dakika okurum",
  coreAction: { full: "20 dakika kitap oku", mini: "2 dakika oku" },
  waitingList: ["İspanyolca", { title: "Yüzme kursu" }],
  profile: { id: "otopilot", newCode: "Neye düzenli bakarsam onu değiştirebilirim." },
  ...over,
});

describe("legacyToState — eski AXIOM {program, days}", () => {
  it("tam program: alan eşlemeleri prototiple aynı", () => {
    const raw = {
      program: legacyProgram(),
      days: [
        { date: "2026-01-10", done: ["cekirdek_eylem", "aksam_gozlemi", "sabah_sinyali"], note: "iyi gün" },
        { date: "2026-01-11", done: ["gunun_eksiltmesi", "donanim_dozu", "kanit_satiri"], eveningNote: "yorgun" },
      ],
    };
    const s = legacyToState(raw);
    const a = s.axiom;
    expect(s.version).toBe(SCHEMA_VERSION);
    expect(a.consent).toBe(true);
    expect(a.goal).toBe("Sabahları kitap okumak");
    expect(a.release).toBe("Gereksiz bildirimler");
    expect(a.pairing).toBe("Kahveden sonra iki dakika okurum");
    expect(a.start).toBe("2026-01-10");
    expect(a.waiting).toBe("İspanyolca\nYüzme kursu");
    expect(s.fields.vision).toBe("Neye düzenli bakarsam onu değiştirebilirim.");
    expect(s.fields.daily).toBe("20 dakika kitap oku");
    expect(s.fields.dissatisfaction).toBe("");
    expect(a.assessment).not.toBeNull();
    expect(a.assessment.derived.profile).toBe("otopilot");
    // done[] alt dize eşlemesi
    expect(a.logs["2026-01-10"]).toMatchObject({
      core: true,
      evening: true,
      morning: true,
      subtract: false,
      care: false,
      evidence: false,
      note: "iyi gün",
    });
    expect(a.logs["2026-01-11"]).toMatchObject({
      core: false,
      evening: false,
      subtract: true,
      care: true,
      evidence: true,
      note: "yorgun",
    });
    // ham verinin tamamı legacyBackup'ta
    expect(a.legacyBackup).toEqual(raw);
  });

  it("coreAction ve eslemeSentence YOKKEN çökmaz: daily='' ve pairing=''", () => {
    const raw = {
      program: legacyProgram({ coreAction: undefined, eslemeSentence: undefined, profile: undefined }),
      days: [],
    };
    const s = legacyToState(raw);
    expect(s.fields.daily).toBe("");
    expect(s.axiom.pairing).toBe("");
    // profil yokken vision yeniden hesaplanan değerlendirmeden gelir
    expect(s.fields.vision).toBe("Neye düzenli bakarsam onu değiştirebilirim.");
  });

  it("days nesne (dizi değil) olarak da kabul edilir", () => {
    const raw = {
      program: legacyProgram(),
      days: { x: { date: "2026-01-12", done: ["cekirdek_eylem"] }, y: { date: "kötü-tarih", done: [] } },
    };
    const a = legacyToState(raw).axiom;
    expect(Object.keys(a.logs)).toEqual(["2026-01-12"]);
    expect(a.logs["2026-01-12"].core).toBe(true);
  });

  it("boş string yonTaslagi → goal answers.c2'ye düşer (canlı site #5)", () => {
    const raw = { program: legacyProgram({ yonTaslagi: "" }), days: [] };
    expect(legacyToState(raw).axiom.goal).toBe(otopilotAnswers.c2);
  });

  it("createdAt yok/geçersizken zeroDate'e düşülür (canlı site #3)", () => {
    const raw = { program: legacyProgram({ createdAt: undefined, zeroDate: "2026-02-01" }), days: [] };
    expect(legacyToState(raw).axiom.start).toBe("2026-02-01");
    const raw2 = { program: legacyProgram({ createdAt: "geçersiz", zeroDate: "2026-02-02T10:00:00Z" }), days: [] };
    expect(legacyToState(raw2).axiom.start).toBe("2026-02-02");
    const raw3 = { program: legacyProgram({ createdAt: undefined }), days: [] };
    expect(legacyToState(raw3).axiom.start).toBe("");
  });

  it("tanınmayan şekil Error('format') fırlatır", () => {
    expect(() => legacyToState(null)).toThrow();
    expect(() => legacyToState({ foo: 1 })).toThrow("format");
    expect(() => legacyToState({ program: { noAnswers: true } })).toThrow("format");
  });
});

describe("legacyToState — yapılandırılmış evening nesnesi (canlı site #1)", () => {
  it("nesne, nota okunur satır olarak eklenir ve bayrağı belirler", () => {
    const raw = {
      program: legacyProgram(),
      days: [
        {
          date: "2026-01-10",
          done: ["cekirdek_eylem"],
          note: "sabah koşusu",
          evening: { yapildi: "E", alan: 2, yuk: "toplantı yoğunluğu" },
        },
        { date: "2026-01-11", done: [], evening: { yapildi: "yarim", alan: -1, yuk: "" } },
        { date: "2026-01-12", done: [], evening: { yapildi: "yarin", alan: 0, yuk: "erteleme" } },
      ],
    };
    const a = legacyToState(raw).axiom;
    expect(a.logs["2026-01-10"].note).toBe("sabah koşusu\nAkşam: yapıldı=evet · alan=+2 · yük=toplantı yoğunluğu");
    expect(a.logs["2026-01-10"].evening).toBe(true); // yapildi==='E'
    expect(a.logs["2026-01-11"].note).toBe("Akşam: yapıldı=yarım · alan=-1");
    expect(a.logs["2026-01-11"].evening).toBe(true); // yapildi==='yarim'
    expect(a.logs["2026-01-12"].note).toBe("Akşam: yapıldı=yarına kaldı · alan=+0 · yük=erteleme");
    expect(a.logs["2026-01-12"].evening).toBe(false); // 'yarin' bayrak açmaz
    // ham nesne legacyBackup içinde dokunulmadan durur
    expect(a.legacyBackup.days[0].evening).toEqual({ yapildi: "E", alan: 2, yuk: "toplantı yoğunluğu" });
  });

  it("structuredEveningToNote eşlemesi", () => {
    expect(structuredEveningToNote({ yapildi: "E", alan: 2, yuk: "x" })).toEqual({
      line: "Akşam: yapıldı=evet · alan=+2 · yük=x",
      evening: true,
    });
    expect(structuredEveningToNote({ yapildi: "yarin" }).evening).toBe(false);
    expect(structuredEveningToNote({}).line).toBe("");
  });
});

describe("canlı site dışa aktarımı + demo birleşimi (canlı site #2)", () => {
  it("tam dışa aktarım şekli legacy yoldan geçer; demo tamamlamaları ve haftalık notlar birleşir", () => {
    const raw = {
      exportedAt: "2026-02-01T10:00:00.000Z",
      mode: "full",
      me: { name: "kişi", email: "x@example.com" },
      program: legacyProgram(),
      days: [
        {
          date: "2026-01-10",
          done: ["sabah_sinyali"],
          completedAt: "2026-01-10T21:00:00Z",
          evening: { yapildi: "E", alan: 1, yuk: "iş" },
          note: "",
          extraTasks: [],
        },
      ],
      axiMessages: [{ text: "selam" }],
      assessments: [],
      archives: [],
      demo: {
        version: 1,
        answers: {},
        plan: {},
        startDate: "2026-01-10",
        completions: {
          "2026-01-10": ["cekirdek_eylem", "donanim_dozu"],
          "2026-01-13": ["kanit_satiri"],
          "kötü-tarih": ["cekirdek_eylem"],
        },
        extraTasks: [],
        weeklyNotes: { 1: "İlk hafta yavaş başladı", 2: "İkinci hafta ritim oturdu" },
      },
    };
    const s = legacyToState(raw);
    const a = s.axiom;
    // done[] + demo birleşimi (union)
    expect(a.logs["2026-01-10"]).toMatchObject({ morning: true, core: true, care: true, evening: true });
    // yalnız demo'da olan gün de oluşur
    expect(a.logs["2026-01-13"]).toMatchObject({ evidence: true, core: false });
    expect(a.logs["kötü-tarih"]).toBeUndefined();
    // haftalık notlar
    expect(a.weekly).toBe("Hafta 1: İlk hafta yavaş başladı\nHafta 2: İkinci hafta ritim oturdu");
    // me/axiMessages birleşmez ama ham veri bütünüyle legacyBackup'ta
    expect(a.legacyBackup).toEqual(raw);
    expect(s.fields.daily).toBe("20 dakika kitap oku");
    // detectAndMigrate de aynı yolu kullanır
    expect(detectAndMigrate(raw).axiom.logs["2026-01-13"].evidence).toBe(true);
  });
});

describe("migrateV1", () => {
  const v1State = () => ({
    version: 1,
    day: localDay(), // aynı gün → günlük diziler ve quest done bayrakları korunur
    axiom: {
      answers: { ...otopilotAnswers },
      quizIndex: 5,
      consent: true,
      assessment: { stale: true }, // truthy → yeniden hesaplanır
      start: "2026-01-10",
      goal: "hedefim",
      release: "",
      pairing: "",
      waiting: "",
      weekly: "",
      logs: { "2026-01-10": { core: true, evening: true, note: "ilk gün" } },
      legacyBackup: null,
    },
    fields: { vision: "yeni ben", daily: "Yürüyüş" },
    interrupts: [true, false, true, false, false, false],
    quests: ["0:Yürüyüş", "2:Su iç"],
    spaces: [],
    sessions: [],
    feedback: "güzel",
    sound: true,
    stage: 4,
    bagua: 2,
  });

  it("v1 quest anahtarları kararlı kimlikli nesnelere dönüşür (FIX #2)", () => {
    const s = migrateV1(v1State());
    expect(s.version).toBe(2);
    expect(s.quests).toHaveLength(2);
    expect(s.quests[0]).toMatchObject({ text: "Yürüyüş", done: true });
    expect(s.quests[1]).toMatchObject({ text: "Su iç", done: true });
    expect(typeof s.quests[0].id).toBe("string");
    expect(s.quests[0].id).not.toBe(s.quests[1].id);
  });

  it("alanlar ve axiom taşınır; assessment plan ile yeniden hesaplanır", () => {
    const s = migrateV1(v1State());
    expect(s.fields.vision).toBe("yeni ben");
    expect(s.axiom.goal).toBe("hedefim");
    expect(s.axiom.logs["2026-01-10"].core).toBe(true);
    expect(s.axiom.assessment.derived.profile).toBe("otopilot");
    expect(s.axiom.assessment.plan.L).toBe(s.axiom.assessment.L);
    expect(s.prefs.sound).toBe(true);
    expect(s.axiom.draftAnswers).toEqual({});
    expect(s.protocol21).toEqual({ startedAt: "", currentDay: 0, entries: {} });
  });

  it("eski güne ait v1 durumunda günlük diziler sıfırlanır, quest done bayrakları temizlenir", () => {
    const s = migrateV1({ ...v1State(), day: "2020-01-01" });
    expect(s.interrupts).toEqual([]);
    expect(s.quests.map((q) => q.done)).toEqual([false, false]);
  });

  it("v1 zarfı ve çıplak v1 aynı sonucu verir", () => {
    const v1 = v1State();
    const fromEnvelope = legacyToState({ format: "axiom-reset-unified-v1", state: v1 });
    const bare = legacyToState(v1);
    expect(fromEnvelope.axiom.goal).toBe(bare.axiom.goal);
    expect(fromEnvelope.version).toBe(2);
  });
});

describe("detectAndMigrate yönlendirme", () => {
  it("v2 zarfı ve çıplak v2 normalize edilir", () => {
    const v2 = blank();
    v2.axiom.goal = "v2 hedefi";
    expect(detectAndMigrate({ format: "axiom-reset-unified-v2", state: v2 }).axiom.goal).toBe("v2 hedefi");
    expect(detectAndMigrate(v2).axiom.goal).toBe("v2 hedefi");
  });
  it("geçersiz girdi fırlatır", () => {
    expect(() => detectAndMigrate(null)).toThrow();
    expect(() => detectAndMigrate("metin")).toThrow();
  });
});

describe("parseImportFile", () => {
  it("bozuk JSON temiz şekilde fırlatır", () => {
    expect(() => parseImportFile("{bozuk json")).toThrow("format");
    expect(() => parseImportFile(42)).toThrow("format");
    expect(() => parseImportFile('"sadece string"')).toThrow("format");
  });
  it("boyut sınırı aşılırsa 'size' fırlatır", () => {
    expect(() => parseImportFile('{"a":1}', 3)).toThrow("size");
    expect(parseImportFile('{"a":1}')).toEqual({ a: 1 });
  });
});

describe("describeImport", () => {
  it("özet + missingFields (canlı site #4)", () => {
    const full = { program: legacyProgram(), days: [{ date: "2026-01-10", done: ["cekirdek_eylem", "aksam_gozlemi"] }, { date: "2026-01-12", done: [] }] };
    const d = describeImport(full);
    expect(d.goalExcerpt).toBe("Sabahları kitap okumak");
    expect(d.logCount).toBe(2);
    expect(d.hasAssessment).toBe(true);
    expect(d.newestLogDate).toBe("2026-01-12");
    expect(d.missingFields).toEqual([]);
  });

  it("eksik coreAction/eslemeSentence/boş yonTaslagi raporlanır", () => {
    const d = describeImport({
      program: legacyProgram({ coreAction: undefined, eslemeSentence: undefined, yonTaslagi: "" }),
      days: [],
    });
    expect(d.missingFields).toEqual(["coreAction", "eslemeSentence", "yonTaslagi"]);
    expect(d.goalExcerpt).toBe(otopilotAnswers.c2); // c2'ye düşen hedef
    expect(d.logCount).toBe(0);
    expect(d.newestLogDate).toBe("");
  });

  it("v2 zarfı için missingFields boş", () => {
    const d = describeImport({ format: "axiom-reset-unified-v2", state: blank() });
    expect(d.missingFields).toEqual([]);
    expect(d.hasAssessment).toBe(false);
  });
});
