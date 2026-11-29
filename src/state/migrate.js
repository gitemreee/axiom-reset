// src/state/migrate.js
// Eski kayıt biçimlerini v2 birleşik duruma taşır:
// - v1 birleşik durum (zarflı veya çıplak) → migrateV1
// - eski AXIOM {program, days[, demo]} ve canlı site dışa aktarımı → legacyToState
// - v2 zarf/çıplak v2 → normalize
// Alan eşlemeleri prototype/index.html'deki legacyToState'ten (satır ~494-551)
// birebir taşınmış, canlı site keşif bulgularıyla (yapılandırılmış evening
// nesnesi, axiom.demo.v1, zeroDate, eksik alan raporu) genişletilmiştir.

import { AXI_PROFILES, cleanAnswers, assessmentComplete } from "../logic/questions.js";
import { assess } from "../logic/derive.js";
import { axValidDate } from "../logic/journey.js";
import { blank, normalize, axText, newQuestId } from "./schema.js";

/** Eski kart anahtarları → günlük bayrak eşlemesi (alt dize eşleşmesi). */
export const CARD_KEY_MAP = [
  ["core", "cekirdek_eylem"],
  ["evening", "aksam_gozlemi"],
  ["morning", "sabah_sinyali"],
  ["subtract", "gunun_eksiltmesi"],
  ["care", "donanim_dozu"],
  ["evidence", "kanit_satiri"],
];

/** Boş günlük kaydı (legacy birleşimi için). */
function blankLog() {
  return {
    core: false,
    evening: false,
    morning: false,
    subtract: false,
    care: false,
    evidence: false,
    note: "",
  };
}

/**
 * Yapılandırılmış evening nesnesini okunur Türkçe not satırına çevirir.
 * Canlı site kaydı: {yapildi: "E"|"yarim"|"yarin", alan: -5..+5, yuk: string<=120}.
 * Prototip bu nesneyi sessizce düşürüyordu (axText string olmayanı atar);
 * burada bilinçli olarak nota eklenir. Ham nesne legacyBackup içinde korunur.
 * @param {object} ev evening nesnesi
 * @returns {{line:string, evening:boolean}}
 */
export function structuredEveningToNote(ev) {
  const yapildiMap = { E: "evet", yarim: "yarım", yarin: "yarına kaldı" };
  const parts = [];
  if (typeof ev.yapildi === "string" && yapildiMap[ev.yapildi])
    parts.push(`yapıldı=${yapildiMap[ev.yapildi]}`);
  if (typeof ev.alan === "number" && Number.isFinite(ev.alan))
    parts.push(`alan=${ev.alan >= 0 ? "+" : ""}${ev.alan}`);
  const yuk = axText(ev.yuk, 120);
  if (yuk.trim()) parts.push(`yük=${yuk}`);
  return {
    line: parts.length ? `Akşam: ${parts.join(" · ")}` : "",
    evening: ev.yapildi === "E" || ev.yapildi === "yarim",
  };
}

/**
 * v1 birleşik durumu v2'ye taşır.
 * Eski quest tamamlama anahtarları ("i:text") kararlı kimlikli
 * {id, text, done:true} nesnelerine çevrilir (FIX #2).
 * @param {object} v1 v1 durum nesnesi
 * @returns {object} normalize edilmiş v2 durumu
 */
export function migrateV1(v1) {
  const src = v1 && typeof v1 === "object" ? v1 : {};
  const quests = Array.isArray(src.quests)
    ? src.quests
        .filter((x) => typeof x === "string")
        .map((k) => {
          const i = k.indexOf(":");
          return { id: newQuestId(), text: i >= 0 ? k.slice(i + 1) : k, done: true };
        })
    : [];
  return normalize({
    version: 2,
    day: typeof src.day === "string" ? src.day : "",
    axiom: src.axiom,
    fields: src.fields,
    interrupts: src.interrupts,
    spaces: src.spaces,
    sessions: src.sessions,
    feedback: src.feedback,
    sound: src.sound,
    stage: src.stage,
    bagua: src.bagua,
    quests,
    prefs: { sound: src.sound === true, reducedFx: false, reminderTime: "" },
  });
}

/**
 * axiom.demo.v1 verisini (completions + weeklyNotes) AXIOM alt durumuna işler.
 * Tamamlamalar gün bayraklarıyla BİRLEŞTİRİLİR (union), haftalık notlar
 * "Hafta N: <metin>" satırları olarak weekly alanına eklenir.
 * @param {object} a state.axiom
 * @param {unknown} demo axiom.demo.v1 içeriği
 */
function mergeDemo(a, demo) {
  if (!demo || typeof demo !== "object") return;
  if (demo.completions && typeof demo.completions === "object") {
    for (const [date, keys] of Object.entries(demo.completions)) {
      if (!axValidDate(date) || !Array.isArray(keys)) continue;
      const log = a.logs[date] || (a.logs[date] = blankLog());
      for (const [flag, token] of CARD_KEY_MAP)
        if (keys.some((x) => typeof x === "string" && x.includes(token))) log[flag] = true;
    }
  }
  if (demo.weeklyNotes && typeof demo.weeklyNotes === "object") {
    const lines = Object.entries(demo.weeklyNotes)
      .filter(([, v]) => typeof v === "string" && v.trim())
      .sort(([x], [y]) => Number(x) - Number(y))
      .map(([n, v]) => `Hafta ${n}: ${v.trim()}`);
    if (lines.length) a.weekly = [a.weekly, ...lines].filter(Boolean).join("\n").slice(0, 4000);
  }
}

/**
 * Eski kayıtları v2 durumuna çevirir (prototipteki legacyToState portu).
 * Kabul edilen şekiller:
 * - v1 zarfı {format:'axiom-reset-unified-v1', state}
 * - çıplak v1 durumu {version:1, fields}
 * - eski AXIOM {program, days} / çıplak program {answers, createdAt}
 *   (canlı site dışa aktarımı {exportedAt, mode, me, program, days[], ...}
 *   da program+days üzerinden aynı yoldan geçer; me/axiMessages vb.
 *   birleştirilmez, ham veri legacyBackup'ta bütünüyle saklanır)
 * - isteğe bağlı üçüncü kaynak raw.demo (axiom.demo.v1 içeriği)
 * @param {unknown} raw
 * @returns {object} v2 durumu
 * @throws {Error} 'format' — tanınmayan şekil
 */
export function legacyToState(raw) {
  if (!raw || typeof raw !== "object") throw Error("format");
  if (raw.format === "axiom-reset-unified-v1" && raw.state?.version === 1 && raw.state.axiom) {
    return migrateV1(raw.state);
  }
  if (raw.version === 1 && raw.fields && typeof raw.fields === "object") return migrateV1(raw);
  const p = raw.program || (raw.answers && raw.createdAt ? raw : null);
  if (!p || typeof p !== "object" || !p.answers) throw Error("format");
  const s = blank(),
    a = s.axiom;
  a.answers = cleanAnswers(p.answers);
  a.consent = p.answers.consent18 === true;
  a.assessment = assessmentComplete(a.answers) ? assess(a.answers) : null;
  a.goal = axText(p.yonTaslagi || p.answers.c2); // boş yonTaslagi → c2'ye düşer
  a.release = axText(p.firstSubtraction || p.answers.e6);
  a.pairing = axText(p.eslemeSentence);
  // createdAt yoksa/geçersizse zeroDate'e düşülür (canlı site keşfi #3).
  a.start = axValidDate(p.createdAt?.slice(0, 10))
    ? p.createdAt.slice(0, 10)
    : axValidDate(p.zeroDate?.slice(0, 10))
      ? p.zeroDate.slice(0, 10)
      : "";
  a.waiting = Array.isArray(p.waitingList)
    ? p.waitingList
        .map((x) => (typeof x === "string" ? x : x?.title || ""))
        .filter(Boolean)
        .join("\n")
        .slice(0, 4000)
    : "";
  s.fields.vision = axText(p.profile?.newCode || AXI_PROFILES[a.assessment?.derived.profile]?.newCode);
  s.fields.daily = axText(p.coreAction?.full || p.coreAction?.mini);
  s.fields.dissatisfaction = axText(p.answers.e6);
  const days = Array.isArray(raw.days) ? raw.days : Object.values(raw.days || {});
  for (const d of days) {
    if (!axValidDate(d?.date)) continue;
    const flags = Array.isArray(d.done) ? d.done : [];
    const log = {
      core: flags.some((x) => typeof x === "string" && x.includes("cekirdek_eylem")),
      evening: flags.some((x) => typeof x === "string" && x.includes("aksam_gozlemi")),
      morning: flags.some((x) => typeof x === "string" && x.includes("sabah_sinyali")),
      subtract: flags.some((x) => typeof x === "string" && x.includes("gunun_eksiltmesi")),
      care: flags.some((x) => typeof x === "string" && x.includes("donanim_dozu")),
      evidence: flags.some((x) => typeof x === "string" && x.includes("kanit_satiri")),
      note: axText(d.note || d.eveningNote || d.notes, 2000),
    };
    // Canlı site keşfi #1: yapılandırılmış evening nesnesi nota çevrilir;
    // yapildi E/yarim ise evening bayrağı işaretlenir (done[] ile birleşim).
    if (d.evening && typeof d.evening === "object" && !Array.isArray(d.evening)) {
      const conv = structuredEveningToNote(d.evening);
      if (conv.line) log.note = (log.note ? `${log.note}\n${conv.line}` : conv.line).slice(0, 2000);
      log.evening = log.evening || conv.evening;
    }
    a.logs[d.date] = log;
  }
  mergeDemo(a, raw.demo); // Canlı site keşfi #2: axiom.demo.v1 birleşimi.
  a.legacyBackup = raw;
  return normalize(s);
}

/**
 * Her bilinen biçimi v2 durumuna yönlendirir.
 * @param {unknown} raw
 * @returns {object} v2 durumu
 * @throws {Error} 'format'
 */
export function detectAndMigrate(raw) {
  if (!raw || typeof raw !== "object") throw Error("format");
  if (raw.format === "axiom-reset-unified-v2" && raw.state && typeof raw.state === "object")
    return normalize(raw.state);
  if (raw.version === 2 && raw.fields && typeof raw.fields === "object") return normalize(raw);
  return legacyToState(raw);
}

/**
 * İçe aktarım öncesi insan-okur önizleme özeti.
 * missingFields: eski (legacy) içe aktarımda taşınamayan alanlar —
 * [coreAction, eslemeSentence, yonTaslagi] içinden eksik olanlar
 * (boş string yonTaslagi da eksik sayılır; canlı site keşfi #4-#5).
 * @param {unknown} candidate içe aktarılacak ham veri
 * @returns {{goalExcerpt:string, logCount:number, hasAssessment:boolean, newestLogDate:string, missingFields:string[]}}
 */
export function describeImport(candidate) {
  const state = detectAndMigrate(candidate);
  const a = state.axiom;
  const dates = Object.keys(a.logs).sort();
  const missingFields = [];
  const p =
    candidate && typeof candidate === "object"
      ? candidate.program || (candidate.answers && candidate.createdAt ? candidate : null)
      : null;
  if (p && typeof p === "object" && p.answers) {
    const hasCore =
      p.coreAction &&
      ((typeof p.coreAction.full === "string" && p.coreAction.full.trim()) ||
        (typeof p.coreAction.mini === "string" && p.coreAction.mini.trim()));
    if (!hasCore) missingFields.push("coreAction");
    if (!(typeof p.eslemeSentence === "string" && p.eslemeSentence.trim()))
      missingFields.push("eslemeSentence");
    if (!(typeof p.yonTaslagi === "string" && p.yonTaslagi.trim())) missingFields.push("yonTaslagi");
  }
  return {
    goalExcerpt: a.goal.slice(0, 120),
    logCount: dates.length,
    hasAssessment: !!a.assessment,
    newestLogDate: dates.length ? dates[dates.length - 1] : "",
    missingFields,
  };
}
