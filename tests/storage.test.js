// tests/storage.test.js — jsdom localStorage üzerinde güvenli yükleme/kaydetme
import { describe, it, expect, beforeEach } from "vitest";
import { loadState, saveState, exportEnvelope, parseImportFile } from "../src/state/storage.js";
import { KEY, SCHEMA_VERSION, blank } from "../src/state/schema.js";
import { localDay } from "../src/logic/journey.js";
import { otopilotAnswers } from "./fixtures/answers.js";

beforeEach(() => {
  localStorage.clear();
});

describe("loadState sırası", () => {
  it("hiç kayıt yoksa boş durum, storageOK=true", () => {
    const r = loadState();
    expect(r.state.version).toBe(SCHEMA_VERSION);
    expect(r.storageOK).toBe(true);
    expect(r.corrupt).toBe(false);
    expect(r.migratedFrom).toBeNull();
  });

  it("önce ana KEY okunur (legacy anahtarlar beklerken bile)", () => {
    const v2 = blank();
    v2.axiom.goal = "ana kayıt";
    localStorage.setItem(KEY, JSON.stringify(v2));
    localStorage.setItem(
      "axiom.reset.unified.v1",
      JSON.stringify({ version: 1, fields: {}, axiom: { goal: "eski kayıt" } }),
    );
    const r = loadState();
    expect(r.state.axiom.goal).toBe("ana kayıt");
    expect(r.migratedFrom).toBeNull();
  });

  it("KEY yoksa v1 anahtarından taşınır", () => {
    localStorage.setItem(
      "axiom.reset.unified.v1",
      JSON.stringify({
        version: 1,
        day: localDay(),
        fields: { vision: "v1 vizyonu" },
        axiom: { goal: "v1 hedefi", logs: {} },
        quests: ["0:Yürüyüş"],
      }),
    );
    const r = loadState();
    expect(r.storageOK).toBe(true);
    expect(r.migratedFrom).toBe("axiom.reset.unified.v1");
    expect(r.state.version).toBe(SCHEMA_VERSION);
    expect(r.state.axiom.goal).toBe("v1 hedefi");
    expect(r.state.fields.vision).toBe("v1 vizyonu");
    expect(r.state.quests[0]).toMatchObject({ text: "Yürüyüş", done: true });
  });

  it("axiom.program.v2, days + demo ile birlikte okunur", () => {
    localStorage.setItem(
      "axiom.program.v2",
      JSON.stringify({
        answers: { ...otopilotAnswers, consent18: true },
        createdAt: "2026-01-10T08:00:00Z",
        yonTaslagi: "Eski hedefim",
      }),
    );
    localStorage.setItem(
      "axiom.days.v1",
      JSON.stringify({ a: { date: "2026-01-10", done: ["cekirdek_eylem"] } }),
    );
    localStorage.setItem(
      "axiom.demo.v1",
      JSON.stringify({ version: 1, completions: { "2026-01-10": ["aksam_gozlemi"] }, weeklyNotes: { 1: "iyi" } }),
    );
    const r = loadState();
    expect(r.migratedFrom).toBe("axiom.program.v2");
    expect(r.state.axiom.goal).toBe("Eski hedefim");
    expect(r.state.axiom.logs["2026-01-10"]).toMatchObject({ core: true, evening: true });
    expect(r.state.axiom.weekly).toBe("Hafta 1: iyi");
  });
});

describe("bozuk kayıt koruması", () => {
  it("bozuk ana anahtar: blank + corrupt bayrağı; blob SİLİNMEZ ve yazma kilitlenir", () => {
    localStorage.setItem(KEY, "{bozuk json!!");
    const r = loadState();
    expect(r.corrupt).toBe(true);
    expect(r.storageOK).toBe(false);
    expect(r.state.version).toBe(SCHEMA_VERSION);
    // blob hâlâ yerinde
    expect(localStorage.getItem(KEY)).toBe("{bozuk json!!");
    // kaydetme korumalı: yazmaz, false döner, fırlatmaz
    expect(saveState(r.state)).toBe(false);
    expect(localStorage.getItem(KEY)).toBe("{bozuk json!!");
  });

  it("bozuk legacy anahtar atlanır, sıradakine geçilir", () => {
    localStorage.setItem("axiom.reset.unified.v1", "{bozuk");
    localStorage.setItem(
      "yeniden.protocol.v1",
      JSON.stringify({ version: 1, fields: {}, axiom: { goal: "yedek hedef" } }),
    );
    const r = loadState();
    expect(r.storageOK).toBe(true);
    expect(r.migratedFrom).toBe("yeniden.protocol.v1");
    expect(r.state.axiom.goal).toBe("yedek hedef");
    expect(localStorage.getItem("axiom.reset.unified.v1")).toBe("{bozuk"); // dokunulmadı
  });
});

describe("saveState", () => {
  it("başarılı yükleme sonrası yazar ve true döner", () => {
    const r = loadState();
    r.state.axiom.goal = "kaydedilecek";
    expect(saveState(r.state)).toBe(true);
    expect(JSON.parse(localStorage.getItem(KEY)).axiom.goal).toBe("kaydedilecek");
    // tekrar yükleme aynı veriyi verir
    expect(loadState().state.axiom.goal).toBe("kaydedilecek");
  });
});

describe("exportEnvelope / parseImportFile gidiş-dönüş", () => {
  it("zarf biçimi ve gidiş-dönüş", () => {
    const s = blank();
    s.axiom.goal = "dışa aktar";
    const env = exportEnvelope(s);
    expect(env.format).toBe("axiom-reset-unified-v2");
    expect(typeof env.exportedAt).toBe("string");
    const parsed = parseImportFile(JSON.stringify(env));
    expect(parsed.state.axiom.goal).toBe("dışa aktar");
  });
});
