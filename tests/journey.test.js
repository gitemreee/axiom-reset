// tests/journey.test.js
import { describe, it, expect } from "vitest";
import {
  localDay,
  axDay,
  axDate,
  axValidDate,
  phaseFor,
  planLength,
  dayStatus,
  countPracticeDays,
} from "../src/logic/journey.js";
import { buildPlan } from "../src/logic/derive.js";

const SCORES = { yuk: 50, kapasite: 50, sinyal: 50, ritim: 50, esleme: 50, gozlem: 50 };
const derived = (over) => ({ alanBand: "var", tutmaGucu: 50, hazirZemin: false, profile: "otopilot", ...over });

describe("L kuralları (buildPlan)", () => {
  it("hazirZemin → 14 (banttan bağımsız)", () => {
    expect(buildPlan(SCORES, derived({ hazirZemin: true, alanBand: "negatif" })).L).toBe(14);
  });
  it("negatif → 28, dar → 21, var → 14", () => {
    expect(buildPlan(SCORES, derived({ alanBand: "negatif" })).L).toBe(28);
    expect(buildPlan(SCORES, derived({ alanBand: "dar" })).L).toBe(21);
    expect(buildPlan(SCORES, derived({ alanBand: "var" })).L).toBe(14);
  });
  it("değerlendirme yokken varsayılan L=21 (planLength)", () => {
    expect(planLength(null)).toBe(21);
    expect(planLength(undefined)).toBe(21);
    expect(planLength({ L: 28 })).toBe(28);
  });
});

describe("faz sınırları (phaseFor)", () => {
  it("L=21 için sınır günleri", () => {
    const L = 21;
    expect(phaseFor(0, L)).toBe("sifir");
    expect(phaseFor(1, L)).toBe("bosalt");
    expect(phaseFor(L, L)).toBe("bosalt"); // gün L hâlâ Boşalt
    expect(phaseFor(L + 1, L)).toBe("kodla"); // gün L+1 Kodla
    expect(phaseFor(63, L)).toBe("kodla");
    expect(phaseFor(64, L)).toBe("sabitle");
    expect(phaseFor(90, L)).toBe("sabitle");
    expect(phaseFor(91, L)).toBe("tamam");
  });
  it("L=28 ve L=14 için aynı kurallar", () => {
    expect(phaseFor(28, 28)).toBe("bosalt");
    expect(phaseFor(29, 28)).toBe("kodla");
    expect(phaseFor(14, 14)).toBe("bosalt");
    expect(phaseFor(15, 14)).toBe("kodla");
  });
});

describe("tarih yardımcıları", () => {
  it("axValidDate gerçek takvim günlerini doğrular", () => {
    expect(axValidDate("2026-02-28")).toBe(true);
    expect(axValidDate("2026-02-30")).toBe(false);
    expect(axValidDate("2024-02-29")).toBe(true); // artık yıl
    expect(axValidDate("2026-13-01")).toBe(false);
    expect(axValidDate("26-01-01")).toBe(false);
    expect(axValidDate(20260101)).toBe(false);
  });

  it("axDay: 1 tabanlı; UTC öğlen çapası DST kaymalarını yutar", () => {
    expect(axDay("2026-03-01", "2026-03-01")).toBe(1);
    expect(axDay("2026-03-01", "2026-03-02")).toBe(2);
    // Avrupa yaz saati geçişi (2026-03-29) üzerinden: tam gün sayısı korunur
    expect(axDay("2026-03-28", "2026-03-30")).toBe(3);
    // ABD DST (2026-03-08) üzerinden
    expect(axDay("2026-03-07", "2026-03-09")).toBe(3);
    // Sonbahar geri alma (2026-10-25) üzerinden
    expect(axDay("2026-10-24", "2026-10-26")).toBe(3);
    expect(axDay("", "2026-01-01")).toBe(0); // geçersiz başlangıç
    expect(axDay("2026-05-10", "2026-05-01")).toBe(0); // gelecekteki başlangıç → 0 tabanı
  });

  it("axDate: offset ile takvim günü; ay/yıl taşmaları doğru", () => {
    expect(axDate("2026-01-01", 0)).toBe("2026-01-01");
    expect(axDate("2026-01-31", 1)).toBe("2026-02-01");
    expect(axDate("2026-12-31", 1)).toBe("2027-01-01");
    expect(axDate("2026-01-01", 89)).toBe("2026-03-31");
  });

  it("localDay: YYYY-MM-DD biçimi", () => {
    expect(localDay(new Date(2026, 0, 5))).toBe("2026-01-05");
    expect(localDay()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe("gün durumu (dayStatus)", () => {
  it("done = core + evening", () => {
    expect(dayStatus({ core: true, evening: true })).toEqual({ done: true, partial: false });
    expect(dayStatus({ core: true, evening: false })).toEqual({ done: false, partial: true });
  });
  it("yalnız kanıt satırı → partial (FIX #4)", () => {
    expect(dayStatus({ evidence: true })).toEqual({ done: false, partial: true });
  });
  it("yalnız not → partial; boş kayıt/değer yok → ikisi de false", () => {
    expect(dayStatus({ note: "bugün iyiydi" })).toEqual({ done: false, partial: true });
    expect(dayStatus({ note: "" })).toEqual({ done: false, partial: false });
    expect(dayStatus(null)).toEqual({ done: false, partial: false });
    expect(dayStatus(undefined)).toEqual({ done: false, partial: false });
  });
});

describe("countPracticeDays", () => {
  const log = (core, evening) => ({ core, evening, note: "" });
  it("core+evening günlerini 90 günlük pencere içinde sayar", () => {
    const logs = {
      "2026-01-01": log(true, true),
      "2026-01-02": log(true, false),
      "2026-01-03": log(true, true),
      "2026-03-31": log(true, true), // gün 90 (start+89) → dahil
      "2026-04-01": log(true, true), // gün 91 → pencere dışı
      "2025-12-31": log(true, true), // başlangıçtan önce → dışı
    };
    expect(countPracticeDays(logs, "2026-01-01")).toBe(3);
  });
  it("start boşken tüm core+evening günleri sayılır", () => {
    const logs = { "2025-12-31": log(true, true), "2026-04-01": log(true, true) };
    expect(countPracticeDays(logs, "")).toBe(2);
  });
});
