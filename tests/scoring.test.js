// tests/scoring.test.js
// Beklenen sayılar, çıkarılan modüllerin prototipe (prototype/index.html)
// karşı 1000 rastgele yanıt kümesiyle birebir doğrulanmış çalıştırmasından
// PİNLENMİŞTİR — prototip-eşdeğeri davranışın regresyon fikstürleridir.
import { describe, it, expect } from "vitest";
import { AXI_EMPTY, AXI_QUESTIONS, cleanAnswers, assessmentComplete } from "../src/logic/questions.js";
import { crisisMatch } from "../src/logic/crisis.js";
import {
  weightedMean,
  scaleTo100,
  yukKaynakPuan,
  rutinSayisiPuan,
  goalScore,
  scoreGoalText,
  computeScores,
} from "../src/logic/scoring.js";
import { evaluate, buildPlan, assess } from "../src/logic/derive.js";
import { selectLifeCode } from "../src/logic/lifecode.js";
import {
  bosPilAnswers,
  hazirZeminAnswers,
  doluRafAnswers,
  otopilotAnswers,
  emptyGoalAnswers,
} from "./fixtures/answers.js";

const run = (ans) => evaluate({ ...AXI_EMPTY, ...cleanAnswers(ans) });

describe("fixture pins (prototype-equivalent)", () => {
  it("bosPil: düşük kapasite → bos_pil basamağı", () => {
    expect(assessmentComplete(cleanAnswers(bosPilAnswers))).toBe(true);
    const { scores, derived } = run(bosPilAnswers);
    expect(scores).toEqual({ yuk: 68, kapasite: 11, sinyal: 57, ritim: 45, esleme: 37, gozlem: 31 });
    expect(derived.profile).toBe("bos_pil");
    expect(derived.secondary).toBe("dolu_raf");
    expect(derived.hazirZemin).toBe(false);
    expect(derived.alanIndeksi).toBe(-57);
    expect(derived.alanBand).toBe("negatif");
    expect(derived.bosaltmaIhtiyaci).toBe("yuksek");
    expect(derived.ritimEtkin).toBe(42);
    expect(derived.tutmaGucu).toBe(0);
    expect(derived.resetSkoru).toBe(34);
    expect(derived.resetSkoruKisa).toBe(33);
    expect(derived.margins).toEqual({
      bos_pil: -29,
      dolu_raf: -67,
      daginik_sinyal: 7,
      hazir_olunca: -8,
      hep_bastan: 0,
      otopilot: -14,
    });
    expect(derived.flags).toEqual({
      borc: true,
      saglik: false,
      eklemeRefleksi: true,
      c2Filtered: false,
      e6Filtered: false,
    });
    expect(buildPlan(scores, derived)).toEqual({
      L: 28,
      coreMinutes: 3,
      ritimHedefi: "6/7",
      donanimOnceligi: "cekirdek",
      gozlemDerin: true,
      haftalikDk: 25,
      phase1CardCompact: true,
    });
  });

  it("hazirZemin: hiçbir basamak tetiklenmez; e1/d9 marj ayarı profili belirler", () => {
    const { scores, derived } = run(hazirZeminAnswers);
    expect(scores).toEqual({ yuk: 2, kapasite: 97, sinyal: 100, ritim: 100, esleme: 100, gozlem: 100 });
    expect(derived.hazirZemin).toBe(true);
    // ham daginik marjı 50 iken e1(daginik_sinyal) −3 ve d9(daginik_sinyal) −1 → 46
    expect(derived.margins.daginik_sinyal).toBe(46);
    expect(derived.profile).toBe("daginik_sinyal");
    expect(derived.secondary).toBe("hazir_olunca");
    expect(derived.alanIndeksi).toBe(95);
    expect(derived.tutmaGucu).toBe(98);
    expect(derived.resetSkoru).toBe(99);
    expect(derived.resetSkoruKisa).toBe(98);
    expect(buildPlan(scores, derived).L).toBe(14); // hazirZemin → 14
    expect(goalScore(hazirZeminAnswers.c2)).toBe(100);
  });

  it("doluRaf: alanIndeksi<=10 → dolu_raf; sinyal<50 → ikincil daginik_sinyal", () => {
    const { scores, derived } = run(doluRafAnswers);
    expect(scores).toEqual({ yuk: 82, kapasite: 76, sinyal: 22, ritim: 78, esleme: 57, gozlem: 14 });
    expect(derived.alanIndeksi).toBe(-6);
    expect(derived.profile).toBe("dolu_raf");
    expect(derived.secondary).toBe("daginik_sinyal"); // özel kural
    expect(derived.hazirZemin).toBe(false);
    expect(derived.resetSkoru).toBe(43);
    expect(derived.resetSkoruKisa).toBe(45);
    expect(buildPlan(scores, derived)).toEqual({
      L: 28,
      coreMinutes: 3,
      ritimHedefi: "6/7",
      donanimOnceligi: "bonus",
      gozlemDerin: true,
      haftalikDk: 25,
      phase1CardCompact: true,
    });
    expect(goalScore(doluRafAnswers.c2)).toBe(40); // soyut hedef cümlesi
  });

  it("otopilot: gözlem<45; ölçülebilir tek cümlelik c2 → 100", () => {
    const { scores, derived } = run(otopilotAnswers);
    expect(scores).toEqual({ yuk: 28, kapasite: 72, sinyal: 92, ritim: 84, esleme: 75, gozlem: 14 });
    expect(derived.profile).toBe("otopilot");
    expect(derived.secondary).toBe("hazir_olunca");
    expect(derived.tutmaGucu).toBe(69);
    expect(derived.resetSkoru).toBe(71);
    expect(goalScore("her gün 10 dakika yürüyüş yapacağım")).toBe(100);
    const a = assess(otopilotAnswers);
    expect(a.L).toBe(14);
    expect(a.plan).toEqual({
      L: 14,
      coreMinutes: 10,
      ritimHedefi: "6/7",
      donanimOnceligi: "bonus",
      gozlemDerin: true,
      haftalikDk: 15,
      phase1CardCompact: false,
    });
    expect(a.scores).toEqual(scores);
  });

  it("emptyGoal: boş c2 → hedef puanı 60, c2Filtered bayrağı", () => {
    const { scores, derived } = run(emptyGoalAnswers);
    expect(scores).toEqual({ yuk: 28, kapasite: 72, sinyal: 82, ritim: 84, esleme: 75, gozlem: 14 });
    expect(goalScore("")).toBe(60);
    expect(derived.flags.c2Filtered).toBe(true);
    expect(derived.profile).toBe("otopilot");
    expect(derived.resetSkoru).toBe(70);
  });
});

describe("scoring unit tests", () => {
  it("weightedMean (eb): girdi yoksa 50", () => {
    expect(weightedMean([])).toBe(50);
    expect(weightedMean([{ s: 80, w: 1 }, { s: 20, w: 1 }])).toBe(50);
    expect(weightedMean([{ s: 100, w: 3 }, { s: 0, w: 1 }])).toBe(75);
  });

  it("scaleTo100 (ei): 1..5 → 0..100", () => {
    expect([1, 2, 3, 4, 5].map(scaleTo100)).toEqual([0, 25, 50, 75, 100]);
  });

  it("yukKaynakPuan (df) sınırları: 12.5/eleman, 100 tavan", () => {
    expect(yukKaynakPuan(0)).toBe(0);
    expect(yukKaynakPuan(1)).toBe(12.5);
    expect(yukKaynakPuan(8)).toBe(100);
    expect(yukKaynakPuan(9)).toBe(100);
  });

  it("rutinSayisiPuan (Gj) sınırları: 0→10, 1-2→45, 3-4→75, 5+→100", () => {
    expect(rutinSayisiPuan(0)).toBe(10);
    expect(rutinSayisiPuan(1)).toBe(45);
    expect(rutinSayisiPuan(2)).toBe(45);
    expect(rutinSayisiPuan(3)).toBe(75);
    expect(rutinSayisiPuan(4)).toBe(75);
    expect(rutinSayisiPuan(5)).toBe(100);
  });

  it("goalScore: kriz içeren metin nötr 60 alır", () => {
    expect(goalScore("intihar etmeyi düşünüyorum")).toBe(60);
    expect(scoreGoalText("her gün 10 dakika yürüyüş yapacağım")).toBe(100);
  });

  it("boş yanıt kümesi: prototiple aynı varsayılan puanlar", () => {
    expect(computeScores({ ...AXI_EMPTY })).toEqual({
      yuk: 0,
      kapasite: 50,
      sinyal: 60,
      ritim: 50,
      esleme: 10,
      gozlem: 50,
    });
  });

  it("selectLifeCode: hazirZemin yolunda e1 −3 / d9 −1 beraberliği bozar", () => {
    // Tüm eşiklerin üzerinde eşit skorlar → tüm marjlar eşit (5) → sırada ilk olan kazanırdı;
    // e1 ipucu otopilot'u −3 ile öne geçirir, d9 ikincili belirler.
    const scores = { kapasite: 45, sinyal: 55, esleme: 50, ritim: 50, gozlem: 50 };
    const r = selectLifeCode(scores, { alanIndeksi: 15 }, { e1: "otopilot", d9: "hep_bastan" });
    expect(r.hazirZemin).toBe(true);
    expect(r.profile).toBe("otopilot"); // 5−3=2
    expect(r.secondary).toBe("hep_bastan"); // 5−1=4
    const noHints = selectLifeCode(scores, { alanIndeksi: 15 }, {});
    // Tüm marjlar 5'te eşit: kesin `<` karşılaştırmasıyla PROFILE_ORDER'da ilk olan kazanır.
    expect(noHints.profile).toBe("dolu_raf");
    expect(noHints.secondary).toBe("daginik_sinyal");
  });
});

describe("crisis matcher", () => {
  it("kriz kelimelerini sol kelime sınırıyla yakalar", () => {
    expect(crisisMatch("intihar")).toBe(true);
    expect(crisisMatch("dün intihar haberi okudum")).toBe(true);
    expect(crisisMatch("İNTİHAR")).toBe(true); // tr-TR küçük harf duyarlı
    expect(crisisMatch("intiharı düşündüm")).toBe(true); // sağ taraf serbest
    expect(crisisMatch("canıma kıymak istiyorum")).toBe(true);
  });

  it("daha uzun kelimenin içinde (soldan bitişik) eşleşmez", () => {
    expect(crisisMatch("beyintihar")).toBe(false); // 'intihar' soldan harfe bitişik
    expect(crisisMatch("diyabet hastasıyım")).toBe(false); // 'bet ' soldan bitişik
    expect(crisisMatch("")).toBe(false);
    expect(crisisMatch("   ")).toBe(false);
    expect(crisisMatch("bugün yürüyüş yaptım")).toBe(false);
  });

  it("boşluklu anahtarlar normalize edilmiş metinde eşleşir", () => {
    expect(crisisMatch("bet  oynamayı bırakamıyorum")).toBe(true); // çoklu boşluk tek boşluğa iner
    expect(crisisMatch("panik atak yaşıyorum")).toBe(true);
  });
});

describe("veri bütünlüğü", () => {
  it("31 soru ve kimlikleri prototiptekiyle aynı", () => {
    expect(AXI_QUESTIONS).toHaveLength(31);
    expect(AXI_QUESTIONS.map((q) => q.id)).toEqual([
      "a1", "a2", "a3", "a4", "a6", "a7",
      "b1", "b2", "b3", "b4", "b6", "b7",
      "c1", "c2", "c3", "c4", "c5", "c6", "c7",
      "d1", "d2", "d3", "d5", "d6", "d8", "d9",
      "e1", "e2", "e4", "e5", "e6",
    ]);
  });
});
