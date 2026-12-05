// tests/premium.test.js — P0: premium yalnız localStorage bayrağıyla açılamaz
import { describe, it, expect } from "vitest";
import { decidePremium } from "../src/logic/premium.js";
import { relabel, relabelDeep, phaseName } from "../src/content/terms.js";

const today = "2026-12-05";

describe("decidePremium — güven modeli", () => {
  it("hiçbir şey yoksa kapalı", () => {
    expect(decidePremium({ billing: null, stored: null, previewAllowed: true, today })).toBe(false);
  });
  it("mağaza kanalında localStorage'daki 'preview' bayrağı premium AÇMAZ", () => {
    expect(decidePremium({ billing: null, stored: { kind: "preview" }, previewAllowed: false, today })).toBe(false);
  });
  it("localStorage'a elle yazılmış 'lifetime' premium AÇMAZ (yalnız billing yetkilidir)", () => {
    expect(decidePremium({ billing: null, stored: { kind: "lifetime" }, previewAllowed: false, today })).toBe(false);
    expect(decidePremium({ billing: null, stored: { kind: "annual", until: "2099-01-01" }, previewAllowed: true, today })).toBe(false);
  });
  it("önizleme kanalında 'preview' bayrağı açar", () => {
    expect(decidePremium({ billing: null, stored: { kind: "preview" }, previewAllowed: true, today })).toBe(true);
  });
  it("billing lifetime → açık; süreli abonelik bitiş tarihine kadar açık", () => {
    expect(decidePremium({ billing: { kind: "lifetime" }, stored: null, previewAllowed: false, today })).toBe(true);
    expect(decidePremium({ billing: { kind: "annual", until: "2026-12-05" }, stored: null, previewAllowed: false, today })).toBe(true);
    expect(decidePremium({ billing: { kind: "monthly", until: "2026-12-04" }, stored: null, previewAllowed: false, today })).toBe(false);
  });
});

describe("terms — kilitli üretici çıktısının yeniden adlandırılması", () => {
  it("faz adları ve öz bakım", () => {
    expect(relabel("Faz 1 · Boşalt")).toBe("Faz 1 · Alan aç");
    expect(relabel("Boşalt bitince, 63. güne kadar")).toBe("Alan açma evresi bitince, 63. güne kadar");
    expect(relabel("Donanım Dozu kartında 4. sırada.")).toBe("Enerji ve öz bakım kartında 4. sırada.");
    expect(relabel("Kapasite (Donanım)")).toBe("Kapasite (enerji ve öz bakım)");
    expect(relabel("Sabitle")).toBe("Sürdür");
  });
  it("relabelDeep anahtarları korur, değerleri çevirir", () => {
    const out = relabelDeep({ key: "donanim_dozu", name: "Donanım Dozu", list: ["Kodla", 3] });
    expect(out).toEqual({ key: "donanim_dozu", name: "Enerji ve öz bakım", list: ["Yeni rutin", 3] });
  });
  it("phaseName", () => {
    expect(phaseName("bosalt")).toBe("Alan aç");
    expect(phaseName("tamam")).toBe("Tamamlandı");
  });
});
