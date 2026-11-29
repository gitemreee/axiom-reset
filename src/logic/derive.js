// src/logic/derive.js
// Türetilmiş metrikler (alan indeksi, tutma gücü, reset skoru), 90 günlük
// plan parametreleri (buildPlan) ve uçtan uca değerlendirme (assess).
// Formüller ve eşikler prototype/index.html'den (satır ~288-463) birebirdir.

import { AXI_EMPTY, cleanAnswers } from "./questions.js";
import {
  Mi,
  As,
  computeScores,
  shortFormScores,
  axes,
  flags,
} from "./scoring.js";
import { selectLifeCode } from "./lifecode.js";

/**
 * Alan bandı (prototipteki ab): alanIndeksi<=0 → negatif, <=25 → dar, aksi → var.
 * @param {number} e alanIndeksi
 * @returns {"negatif"|"dar"|"var"}
 */
export function alanBand(e) {
  return e <= 0 ? "negatif" : e <= 25 ? "dar" : "var";
}
export const ab = alanBand;

/**
 * Boşaltma ihtiyacı (prototipteki tb).
 * @param {"negatif"|"dar"|"var"} e alan bandı
 * @returns {"yuksek"|"orta"|"dusuk"}
 */
export function bosaltmaIhtiyaci(e) {
  return e === "negatif" ? "yuksek" : e === "dar" ? "orta" : "dusuk";
}
export const tb = bosaltmaIhtiyaci;

/**
 * Etkin ritim (prototipteki rb): 0.6·ritim + 0.4·esleme.
 * @param {object} e boyut puanları
 * @returns {number}
 */
export function ritimEtkin(e) {
  return Mi(As(0.6 * e.ritim + 0.4 * e.esleme));
}
export const rb = ritimEtkin;

/**
 * Tutma gücü (prototipteki ib): alanIndeksi<=0 ise 0; aksi halde
 * 100·∛(alan/100 · sinyal/100 · ritimEtkin/100).
 * @param {number} e alanIndeksi
 * @param {number} n sinyal
 * @param {number} t ritimEtkin
 * @returns {number}
 */
export function tutmaGucu(e, n, t) {
  if (e <= 0) return 0;
  const r = (e / 100) * (n / 100) * (t / 100);
  return Mi(As(100 * Math.cbrt(r)));
}
export const ib = tutmaGucu;

/**
 * Reset skoru (prototipteki eu): ağırlıklar .3/.2/.15/.15/.1/.1.
 * @param {object} e boyut puanları
 * @returns {number}
 */
export function resetSkoru(e) {
  return Mi(
    As(
      0.3 * (100 - e.yuk) +
        0.2 * e.kapasite +
        0.15 * e.sinyal +
        0.15 * e.ritim +
        0.1 * e.esleme +
        0.1 * e.gozlem,
    ),
  );
}
export const eu = resetSkoru;

/**
 * Kısa form reset skoru (prototipteki lb): 10 soruluk kısa formdan.
 * @param {object} e yanıtlar
 * @returns {number}
 */
export function resetSkoruKisa(e) {
  return resetSkoru(shortFormScores(e));
}
export const lb = resetSkoruKisa;

/**
 * Türetilmiş metrik paketi (prototipteki db).
 * @param {object} e boyut puanları
 * @param {object} n yanıtlar
 * @returns {object} derived
 */
export function deriveMetrics(e, n) {
  const t = e.kapasite - e.yuk,
    r = alanBand(t),
    i = ritimEtkin(e),
    l = selectLifeCode(e, { alanIndeksi: t }, n);
  return {
    alanIndeksi: t,
    alanBand: r,
    bosaltmaIhtiyaci: bosaltmaIhtiyaci(r),
    ritimEtkin: i,
    tutmaGucu: tutmaGucu(t, e.sinyal, i),
    resetSkoru: resetSkoru(e),
    resetSkoruKisa: resetSkoruKisa(n),
    hazirZemin: l.hazirZemin,
    profile: l.profile,
    secondary: l.secondary,
    margins: l.margins,
    flags: flags(n),
    axes: axes(e),
  };
}
export const db = deriveMetrics;

/**
 * Puanlar + türetilmişler (prototipteki nu).
 * @param {object} e AXI_EMPTY ile birleştirilmiş yanıtlar
 * @returns {{scores:object, derived:object}}
 */
export function evaluate(e) {
  const n = computeScores(e);
  return { scores: n, derived: deriveMetrics(n, e) };
}
export const nu = evaluate;

/**
 * 90 günlük plan parametreleri (prototipteki xb) — TÜM alanlarıyla:
 * L (Boşalt süresi), coreMinutes, ritimHedefi, donanimOnceligi,
 * gozlemDerin, haftalikDk, phase1CardCompact.
 * @param {object} e boyut puanları
 * @param {object} n türetilmiş metrikler
 * @returns {{L:number, coreMinutes:number, ritimHedefi:string, donanimOnceligi:string, gozlemDerin:boolean, haftalikDk:number, phase1CardCompact:boolean}}
 */
export function buildPlan(e, n) {
  const { alanBand: t, tutmaGucu: r, hazirZemin: i, profile: l } = n,
    s = i ? 14 : t === "negatif" ? 28 : t === "dar" ? 21 : 14,
    o = r < 35 ? 3 : r <= 65 ? 5 : 10,
    c = e.ritim < 45 ? "5/7" : "6/7",
    d = e.kapasite < 40 ? "cekirdek" : e.kapasite <= 65 ? "kart" : "bonus",
    m = e.gozlem < 45,
    u = (e.yuk + (100 - e.gozlem)) / 2 > 60 ? 25 : 15;
  return {
    L: s,
    coreMinutes: o,
    ritimHedefi: c,
    donanimOnceligi: d,
    gozlemDerin: m,
    haftalikDk: u,
    phase1CardCompact: l === "dolu_raf" || l === "bos_pil",
  };
}
export const xb = buildPlan;

/**
 * Uçtan uca değerlendirme (prototipteki assess).
 * Prototipin kaydettiği {scores, derived, L} şekli korunur; ek olarak
 * tam plan `plan` alanında döner (ekleme — geriye dönük uyumlu).
 * @param {object} answers ham yanıtlar
 * @returns {{scores:object, derived:object, L:number, plan:object}}
 */
export function assess(answers) {
  const result = evaluate({ ...AXI_EMPTY, ...cleanAnswers(answers) });
  const plan = buildPlan(result.scores, result.derived);
  return { scores: result.scores, derived: result.derived, L: plan.L, plan };
}
