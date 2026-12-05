// tests/schema.test.js — v2 blank/normalize davranışları (FIX #2, #3, #10)
import { describe, it, expect } from "vitest";
import { SCHEMA_VERSION, blank, normalize, axNormalize, newQuestId } from "../src/state/schema.js";
import { localDay, axDate } from "../src/logic/journey.js";
import { otopilotAnswers } from "./fixtures/answers.js";

describe("blank", () => {
  it("v2 şeması: draftAnswers, protocol21, prefs mevcut", () => {
    const s = blank();
    expect(s.version).toBe(SCHEMA_VERSION);
    expect(s.axiom.draftAnswers).toEqual({});
    expect(s.protocol21).toEqual({ startedAt: "", currentDay: 0, entries: {} });
    expect(s.prefs).toEqual({ sound: false, reducedFx: false, reminderTime: "" });
    expect(s.quests).toEqual([]);
    expect(s.day).toBe(localDay());
  });
});

describe("normalize", () => {
  it("yanlış sürüm → boş durum", () => {
    expect(normalize({ version: 1 }).axiom.goal).toBe("");
    expect(normalize(null).version).toBe(SCHEMA_VERSION);
  });

  it("FIX #3: draftAnswers answers'tan ayrı temizlenir", () => {
    const s = blank();
    s.axiom.answers = { a1: "sakin" };
    s.axiom.draftAnswers = { a1: "dolu", a2: 99 }; // a2 geçersiz → atılır
    const n = normalize(s);
    expect(n.axiom.answers).toEqual({ a1: "sakin" });
    expect(n.axiom.draftAnswers).toEqual({ a1: "dolu" });
  });

  it("FIX #10: log'lar tarihe göre sıralanıp son 730 gün tutulur", () => {
    const s = blank();
    const start = "2020-01-01";
    // 1000 gün, kasıtlı karışık ekleme sırası
    const dates = Array.from({ length: 1000 }, (_, i) => axDate(start, i));
    for (const d of [...dates].reverse()) s.axiom.logs[d] = { note: d, core: true };
    const n = normalize(s);
    const kept = Object.keys(n.axiom.logs);
    expect(kept).toHaveLength(730);
    // en yeni 730 gün kalır (ekleme sırası değil, tarih sırası)
    expect(kept).toContain(dates[999]);
    expect(kept).toContain(dates[270]);
    expect(kept).not.toContain(dates[269]);
  });

  it("metin alanları 4000/2000 ile kırpılır", () => {
    const s = blank();
    s.axiom.goal = "x".repeat(5000);
    s.axiom.logs[localDay()] = { note: "y".repeat(3000) };
    s.feedback = "z".repeat(3000);
    const n = normalize(s);
    expect(n.axiom.goal).toHaveLength(4000);
    expect(n.axiom.logs[localDay()].note).toHaveLength(2000);
    expect(n.feedback).toHaveLength(2000);
  });

  it("gün değişince günlük diziler sıfırlanır, quest done bayrakları temizlenir (FIX #2 kimlikler korunur)", () => {
    const s = blank();
    s.day = "2020-01-01";
    s.interrupts = [true, true, true, true, true, true];
    s.quests = [{ id: "sabit-id", text: "Yürüyüş", done: true }];
    const n = normalize(s);
    expect(n.interrupts).toEqual([]);
    expect(n.quests).toEqual([{ id: "sabit-id", text: "Yürüyüş", done: false }]);
    // aynı gün → korunur
    const t = blank();
    t.interrupts = [true, false, false, false, false, false];
    t.quests = [{ id: "sabit-id", text: "Yürüyüş", done: true }];
    const m = normalize(t);
    expect(m.interrupts[0]).toBe(true);
    expect(m.quests[0].done).toBe(true);
  });

  it("assessment, plan alanıyla birlikte yeniden hesaplanır", () => {
    const s = blank();
    s.axiom.answers = { ...otopilotAnswers };
    s.axiom.assessment = { anything: true };
    const n = normalize(s);
    expect(n.axiom.assessment.L).toBe(14);
    expect(n.axiom.assessment.plan.coreMinutes).toBe(10);
    expect(n.axiom.assessment.derived.profile).toBe("otopilot");
  });

  it("protocol21 ve prefs tolerant normalize edilir", () => {
    const s = blank();
    s.protocol21 = { startedAt: "2026-01-05", currentDay: 99, entries: { 1: { note: "a" }, 2: "bozuk" } };
    s.prefs = { sound: "evet", reducedFx: true, reminderTime: "08:30" };
    const n = normalize(s);
    expect(n.protocol21.startedAt).toBe("2026-01-05");
    expect(n.protocol21.currentDay).toBe(21); // 0..21 aralığına kıskaç
    expect(n.protocol21.entries).toEqual({ 1: { note: "a" } });
    expect(n.prefs).toEqual({ sound: false, reducedFx: true, reminderTime: "08:30" });
  });
});

describe("axNormalize / newQuestId", () => {
  it("geçersiz girdi boş axiom verir; legacyBackup geçer", () => {
    expect(axNormalize(null).goal).toBe("");
    const a = axNormalize({ legacyBackup: { old: 1 }, goal: "g" });
    expect(a.legacyBackup).toEqual({ old: 1 });
    expect(a.goal).toBe("g");
  });
  it("newQuestId benzersiz string üretir", () => {
    const a = newQuestId();
    const b = newQuestId();
    expect(typeof a).toBe("string");
    expect(a).not.toBe(b);
  });
});

describe("log bayrakları", () => {
  it("ertelendi (postponed) yeniden yüklemede korunur", () => {
    const s = blank();
    s.axiom.logs[localDay()] = { postponed: true, core: false };
    const n = normalize(s);
    expect(n.axiom.logs[localDay()].postponed).toBe(true);
  });
});
