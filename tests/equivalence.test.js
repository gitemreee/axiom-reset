// tests/equivalence.test.js
// Çıkarılan modüllerin, prototype/index.html içindeki saf puanlama bölümüyle
// (const AXI_QUESTIONS ... function xb) birebir aynı davrandığını doğrular:
// veri sabitleri derin-eşit, 300 rastgele yanıt kümesinde skor/türetilmiş/plan özdeş.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { AXI_QUESTIONS, AXI_EMPTY, AXI_PROFILES, AXI_SECTIONS, cleanAnswers } from "../src/logic/questions.js";
import { CRISIS_KEYWORDS, crisisMatch } from "../src/logic/crisis.js";
import { Uj, Wj, Vj, tf, rf, lf, Rj, Ij, Fj, sf, Mm, Kj, Hj, of_, cf, Yj } from "../src/logic/scoring.js";
import { evaluate, buildPlan } from "../src/logic/derive.js";

function loadPrototypeLogic() {
  const html = readFileSync(join(process.cwd(), "prototype", "index.html"), "utf8");
  const start = html.indexOf("const AXI_QUESTIONS");
  const end = html.indexOf("// The public AXIOM assessment");
  expect(start).toBeGreaterThan(0);
  expect(end).toBeGreaterThan(start);
  const slice = html.slice(start, end);
  return new Function(
    slice +
      ";return {AXI_QUESTIONS,AXI_EMPTY,AXI_PROFILES,AXI_SECTIONS,Oj,ql,tf,rf,lf,Rj,Ij,Fj,sf,Mm,Kj,Hj,of,cf,Yj,Uj,Wj,Vj,nu,xb};",
  )();
}

const ref = loadPrototypeLogic();

describe("prototip eşdeğerliği", () => {
  it("veri sabitleri birebir aynı", () => {
    expect(AXI_QUESTIONS).toEqual(ref.AXI_QUESTIONS);
    expect(AXI_EMPTY).toEqual(ref.AXI_EMPTY);
    expect(AXI_PROFILES).toEqual(ref.AXI_PROFILES);
    expect(AXI_SECTIONS).toEqual(ref.AXI_SECTIONS);
    expect(CRISIS_KEYWORDS).toEqual(ref.Oj);
  });

  it("puan haritaları birebir aynı", () => {
    expect(tf).toEqual(ref.tf);
    expect(rf).toEqual(ref.rf);
    expect(lf).toEqual(ref.lf);
    expect(Rj).toEqual(ref.Rj);
    expect(Ij).toEqual(ref.Ij);
    expect(Fj).toEqual(ref.Fj);
    expect(sf).toEqual(ref.sf);
    expect(Mm).toEqual(ref.Mm);
    expect(Kj).toEqual(ref.Kj);
    expect(Hj).toEqual(ref.Hj);
    expect(of_).toEqual(ref.of);
    expect(cf).toEqual(ref.cf);
    expect(Yj).toEqual(ref.Yj);
  });

  it("regex kaynakları ve bayrakları birebir aynı", () => {
    expect(Uj.source).toBe(ref.Uj.source);
    expect(Uj.flags).toBe(ref.Uj.flags);
    expect(Wj.source).toBe(ref.Wj.source);
    expect(Wj.flags).toBe(ref.Wj.flags);
    expect(Vj.source).toBe(ref.Vj.source);
    expect(Vj.flags).toBe(ref.Vj.flags);
  });

  it("300 rastgele yanıt kümesinde skor/türetilmiş/plan/kriz özdeş", () => {
    const singles = {
      a1: ["sakin", "dolu", "daginik", "tasmis", "bos"],
      a7: ["hayir", "birkac", "haftada", "hergun"],
      b1: ["lt6", "h6_7", "h7_8", "h8p"],
      b3: ["g0", "g1_2", "g3_4", "g5p"],
      b6: ["ekran", "yari", "ekransiz"],
      b7: ["sabah_erken", "ogleden_once", "ogleden_sonra", "aksam"],
      c1: ["bir", "iki_uc", "dort_alti", "sayamam"],
      c5: ["hayal", "plan", "adim", "hic"],
      c6: ["benim", "cevre", "emin_degil"],
      c7: ["is", "beden", "para", "iliskiler", "ogrenme", "zihin"],
      d1: ["hic", "bir", "birkac", "sik"],
      d2: ["biraktim", "sucluluk", "devam", "farketmem"],
      d6: ["vakit", "hafta", "gun_saat", "aliskanlik"],
      d9: ["dolu_raf", "bos_pil", "otopilot", "hep_bastan", "daginik_sinyal", "hazir_olunca"],
      e1: ["dolu_raf", "daginik_sinyal", "hazir_olunca", "bos_pil", "hep_bastan", "otopilot"],
      e4: ["hayir", "zihin", "not", "rakam"],
    };
    const grids = {
      a3: ["is", "ev", "yarim", "borc", "sosyal", "dijital", "ortam", "saglik"],
      d8: ["kahve", "gidis", "ogle", "donus", "yatis"],
    };
    const scales = ["a2", "a4", "a6", "b2", "b4", "c3", "c4", "d3", "d5", "e2", "e5"];
    const texts = [
      "Daha iyi hissetmek istiyorum",
      "her gün 10 dakika yürüyüş yapacağım",
      "kitap bitirmek",
      "",
      "huzur bulmak. mutlu olmak.",
      "3 kilo vereceğim",
      "intihar",
      "sigarayı bırakmak istiyorum",
    ];
    let rng = 1337;
    const rand = () => (rng = (rng * 1103515245 + 12345) % 2147483648) / 2147483648;
    const pick = (arr) => arr[Math.floor(rand() * arr.length)];
    for (let i = 0; i < 300; i++) {
      const ans = {};
      for (const [k, opts] of Object.entries(singles)) if (rand() > 0.1) ans[k] = pick(opts);
      for (const [k, opts] of Object.entries(grids)) if (rand() > 0.1) ans[k] = opts.filter(() => rand() > 0.5);
      for (const k of scales) if (rand() > 0.1) ans[k] = 1 + Math.floor(rand() * 5);
      ans.c2 = pick(texts);
      ans.e6 = pick(texts);
      const merged = { ...AXI_EMPTY, ...cleanAnswers(ans) };
      const mine = evaluate(merged);
      const theirs = ref.nu(merged);
      expect(mine.scores).toEqual(theirs.scores);
      expect(JSON.parse(JSON.stringify(mine.derived))).toEqual(JSON.parse(JSON.stringify(theirs.derived)));
      expect(buildPlan(mine.scores, mine.derived)).toEqual(ref.xb(theirs.scores, theirs.derived));
      expect(crisisMatch(ans.c2)).toBe(ref.ql(ans.c2));
    }
  });
});
