// tests/journey-state.test.js — P0: takvim durum karşılaştırması ve 90. gün bitişi
import { describe, it, expect } from "vitest";
import { dayState, journeyPosition, dayStatus } from "../src/logic/journey.js";

describe("dayState — görünümlerin string karşılaştırması", () => {
  it("çekirdek + akşam gözlemi → 'done'", () => {
    expect(dayState({ core: true, evening: true })).toBe("done");
  });
  it("yalnız kısmi kayıt → 'partial'", () => {
    expect(dayState({ core: true })).toBe("partial");
    expect(dayState({ note: "x" })).toBe("partial");
    expect(dayState({ evidence: true })).toBe("partial");
  });
  it("kayıt yok / boş kayıt → 'none'", () => {
    expect(dayState(undefined)).toBe("none");
    expect(dayState(null)).toBe("none");
    expect(dayState({})).toBe("none");
  });
  it("regresyon: dayStatus nesnesi string'e eşit DEĞİL (eski hata)", () => {
    expect(dayStatus({ core: true, evening: true }) === "done").toBe(false);
    expect(dayState({ core: true, evening: true }) === "done").toBe(true);
  });
});

describe("journeyPosition — 90. gün sonrası bitiş", () => {
  const start = "2026-01-01";
  it("başlamadıysa gün 0, faz sifir", () => {
    const p = journeyPosition("", 21, "2026-01-05");
    expect(p).toMatchObject({ raw: 0, day: 0, phase: "sifir", finished: false });
  });
  it("gün 1 → bosalt, 89 gün kaldı", () => {
    expect(journeyPosition(start, 21, "2026-01-01")).toMatchObject({ raw: 1, day: 1, phase: "bosalt", finished: false, daysLeft: 89 });
  });
  it("faz sınırları L'ye göre: 21 → bosalt, 22 → kodla, 64 → sabitle", () => {
    expect(journeyPosition(start, 21, "2026-01-21").phase).toBe("bosalt");
    expect(journeyPosition(start, 21, "2026-01-22").phase).toBe("kodla");
    expect(journeyPosition(start, 21, "2026-03-05").phase).toBe("sabitle");
  });
  it("gün 90 hâlâ sabitle ve bitmemiş", () => {
    const p = journeyPosition(start, 21, "2026-03-31");
    expect(p).toMatchObject({ raw: 90, day: 90, phase: "sabitle", finished: false, daysLeft: 0 });
  });
  it("gün 91+ → tamam, görüntülenen gün 90'da kalır", () => {
    const p = journeyPosition(start, 21, "2026-04-01");
    expect(p).toMatchObject({ raw: 91, day: 90, phase: "tamam", finished: true, daysLeft: 0 });
    expect(journeyPosition(start, 21, "2026-06-01")).toMatchObject({ day: 90, phase: "tamam", finished: true });
  });
});
