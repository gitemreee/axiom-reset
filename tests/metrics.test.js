// tests/metrics.test.js — uygulama içi gelişim göstergeleri
import { describe, it, expect } from "vitest";
import {
  dayScore, lastDays, scoreSeries, momentum, consistency, flagRate,
  identityShift, dimensions, ladder, weeklyInsight
} from "../src/logic/metrics.js";

const done = { core: true, evening: true };
const part = { core: true };
const today = "2026-01-10";

describe("temel", () => {
  it("dayScore", () => {
    expect(dayScore(done)).toBe(1);
    expect(dayScore(part)).toBe(0.5);
    expect(dayScore(undefined)).toBe(0);
  });
  it("lastDays eskiden yeniye, bugünü içerir", () => {
    expect(lastDays(today, 3)).toEqual(["2026-01-08", "2026-01-09", "2026-01-10"]);
  });
  it("scoreSeries: başlangıç öncesi ve boş bugün null", () => {
    const logs = { "2026-01-09": done };
    expect(scoreSeries(logs, today, 3, "2026-01-09")).toEqual([null, 1, null]);
  });
});

describe("momentum", () => {
  it("hiç veri yok → 0, başlıyor", () => {
    const m = momentum({}, today, "2026-01-10");
    expect(m).toMatchObject({ score: 0, trend: "start", label: "Başlıyor" });
  });
  it("hepsi tamam → 100, dengede", () => {
    const logs = {};
    lastDays(today, 7).forEach((d) => (logs[d] = done));
    expect(momentum(logs, today, "2026-01-01")).toMatchObject({ score: 100, trend: "steady" });
  });
  it("son günler daha iyi → yükseliyor", () => {
    const logs = {};
    lastDays(today, 7).forEach((d, i) => (logs[d] = i >= 4 ? done : {}));
    // boş nesne de bir kayıttır ama puanı 0
    const m = momentum(logs, today, "2026-01-01");
    expect(m.trend).toBe("up");
    expect(m.label).toBe("Yükseliyor");
  });
  it("son günler kötüleşti → yavaşladı", () => {
    const logs = {};
    lastDays(today, 7).forEach((d, i) => (logs[d] = i < 4 ? done : {}));
    expect(momentum(logs, today, "2026-01-01").trend).toBe("down");
  });
});

describe("istikrar ve oranlar", () => {
  it("consistency başlangıçtan beri olan günlerle sınırlı", () => {
    const logs = { "2026-01-08": done, "2026-01-09": part, "2026-01-10": done };
    expect(consistency(logs, today, "2026-01-08")).toEqual({ rate: 67, done: 2, days: 3 });
  });
  it("flagRate", () => {
    const logs = { "2026-01-09": { care: true }, "2026-01-10": {} };
    expect(flagRate(logs, today, "2026-01-09", "care", 7)).toBe(50);
  });
  it("identityShift 0..100", () => {
    const logs = { "2026-01-09": { ...done, evidence: true }, "2026-01-10": done };
    expect(identityShift(logs, today, "2026-01-09")).toBe(80);
    expect(identityShift({}, today, "")).toBe(0);
  });
});

describe("boyutlar ve merdiven", () => {
  it("dimensions: pratik yoksa şimdi = başlangıç; pratik varsa artar ama 100'ü geçmez", () => {
    const axes = { hafiflik: 40, kapasite: 50, sinyal: 60, ritim: 20, esleme: 30, gozlem: 90 };
    const none = dimensions(axes, {}, today, "2026-01-01");
    expect(none.map((d) => d.now)).toEqual([40, 50, 60, 20, 30, 90]);
    const logs = {};
    lastDays(today, 14).forEach((d) => (logs[d] = { core: true, evening: true, care: true, morning: true, subtract: true }));
    const full = dimensions(axes, logs, today, "2025-12-01");
    expect(full[0]).toMatchObject({ label: "Zihin", base: 40, now: 70 });
    expect(full.every((d) => d.now <= 100 && d.now >= d.base)).toBe(true);
  });
  it("ladder: 90 segment, gelecek/bugün/tamam ayrımı", () => {
    const logs = { "2026-01-08": done, "2026-01-09": part };
    const l = ladder(logs, "2026-01-08", today);
    expect(l).toHaveLength(90);
    expect(l.slice(0, 4)).toEqual(["done", "partial", "today", "future"]);
    expect(ladder({}, "", today).every((s) => s === "future")).toBe(true);
  });
  it("weeklyInsight en az bir cümle üretir", () => {
    expect(weeklyInsight({}, today, "2026-01-10").lines.length).toBeGreaterThan(0);
  });
});
