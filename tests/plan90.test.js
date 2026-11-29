// tests/plan90.test.js
// buildPlan90 — 90 günlük plan dokümanı üretiminin bundle-eşdeğer davranışı.

import { describe, it, expect } from "vitest";
import { assess } from "../src/logic/derive.js";
import { axDate } from "../src/logic/journey.js";
import {
  buildPlan90,
  BOS_PIL_ACTION,
  ANCHOR_PHRASES,
  CORE_ACTIONS,
} from "../src/logic/plan90.js";
import {
  bosPilAnswers,
  hazirZeminAnswers,
  doluRafAnswers,
  otopilotAnswers,
} from "./fixtures/answers.js";

const START = "2026-03-02";

function build(answers, extra = {}) {
  const assessment = assess(answers);
  return {
    assessment,
    plan: buildPlan90({ answers, assessment, startDate: START, ...extra }),
  };
}

describe("alan seçimi (c7 → yön alanı)", () => {
  it("c7 alanını seçer (doluRaf: c7=is → İş ve kariyer)", () => {
    const { assessment, plan } = build(doluRafAnswers);
    expect(assessment.derived.profile).toBe("dolu_raf");
    expect(plan.core.area).toBe("is");
    expect(plan.cover.area).toBe("İş ve kariyer");
  });

  it("otopilot: c7=beden → beden alanı eylemleri", () => {
    const { assessment, plan } = build(otopilotAnswers);
    expect(assessment.derived.profile).toBe("otopilot");
    expect(plan.core.area).toBe("beden");
    const fulls = CORE_ACTIONS.beden.map((a) => a.full);
    expect(fulls).toContain(plan.core.actionFull);
  });

  it("bos_pil alanı c7'yi ezer: alan beden, etiket Donanım", () => {
    const { assessment, plan } = build(bosPilAnswers);
    expect(assessment.derived.profile).toBe("bos_pil");
    expect(plan.core.area).toBe("beden");
    expect(plan.cover.area).toBe("Donanım");
  });
});

describe("eşleme cümlesi (d8 çapası)", () => {
  it("token-örtüşme seçimi + d8'e çapa düzeltme (otopilot)", () => {
    // c2 "her gün 10 dakika yürüyüş yapacağım" → beden[0] "10 dk yürüyüş"
    // (tetikleyicisi ogle); d8=["kahve","yatis"] ogle'yi içermez → kahve.
    const { plan } = build(otopilotAnswers);
    expect(plan.core.actionFull).toBe("10 dk yürüyüş");
    expect(plan.core.anchor.key).toBe("kahve");
    expect(plan.core.eslemeSentence).toBe(
      "Sabah kahvemi/çayımı koyduktan sonra, mutfakta, 10 dk yürüyüş yaparım.",
    );
  });

  it("çapa d8 içindeyse korunur (hazirZemin: tüm çapalar işaretli)", () => {
    // c2 "her gün 20 dakika kitap okuyacağım" → ogrenme adayları arasından
    // token örtüşmesiyle seçim; seçilen eylemin kendi çapası d8'de olduğundan
    // değişmeden kalır.
    const { assessment, plan } = build(hazirZeminAnswers);
    expect(assessment.derived.hazirZemin).toBe(true);
    const chosen = CORE_ACTIONS.ogrenme.find((a) => a.full === plan.core.actionFull);
    expect(chosen).toBeTruthy();
    expect(plan.core.anchor.key).toBe(chosen.trigger);
    const phrase = ANCHOR_PHRASES[chosen.trigger];
    expect(plan.core.eslemeSentence.startsWith(`${phrase.after}, ${phrase.where}, `)).toBe(true);
    expect(plan.core.eslemeSentence.endsWith(".")).toBe(true);
  });

  it("bPlan d9 koşulunu kullanır", () => {
    const { plan } = build(otopilotAnswers); // d9 = hazir_olunca
    expect(plan.core.bPlan).toContain("Eğer doğru an bir türlü gelmezse");
    expect(plan.core.bPlan).toContain("2 dakikalık hali yeter:");
  });
});

describe("bos_pil sabit eylemi ($m)", () => {
  it("bos_pil profili $m eylemini zorlar, çapa her zaman yatış", () => {
    const { plan } = build(bosPilAnswers);
    expect(plan.core.actionFull).toBe(BOS_PIL_ACTION.full);
    expect(plan.core.actionMini).toBe(BOS_PIL_ACTION.mini);
    expect(plan.core.anchor.key).toBe("yatis");
    expect(plan.core.eslemeSentence).toBe(
      "Yatışa hazırlanmaya başladıktan sonra, yatak odasında, " +
        "yatış saatinden 1 saat önce ekranı kapat + gün içinde 10 dk yürüyüş yaparım.",
    );
    expect(plan.core.alternatives).toEqual([]);
  });
});

describe("eksiltme listesi", () => {
  it.each([
    ["bosPil", bosPilAnswers],
    ["hazirZemin", hazirZeminAnswers],
    ["doluRaf", doluRafAnswers],
    ["otopilot", otopilotAnswers],
  ])("uzunluk == L ve tarihler ardışık (%s)", (_n, answers) => {
    const { assessment, plan } = build(answers);
    const L = assessment.L;
    expect(plan.subtractions).toHaveLength(L);
    plan.subtractions.forEach((s, i) => {
      expect(s.day).toBe(i + 1);
      expect(s.date).toBe(axDate(START, i));
      expect(typeof s.text).toBe("string");
      expect(s.text.length).toBeGreaterThan(0);
    });
  });

  it("a3'te işaretli yük kaynağı listeye önce girer (doluRaf: is[0] ilk)", () => {
    const { plan } = build({ ...doluRafAnswers, e6: "" });
    expect(plan.subtractions[0].text).toBe(
      "Bu haftaki bir toplantıyı iptal et ya da katılma",
    );
    expect(plan.space.firstSubtraction).toBe(plan.subtractions[0].text);
  });

  it("kullanılabilir e6 listenin başına geçer", () => {
    const { plan } = build(doluRafAnswers); // e6 = "sosyal medya"
    expect(plan.subtractions[0].text).toBe("sosyal medya");
  });

  it("borc eksiltme maddesi ÜRETMEZ ama bayrak + destek metni üretir", () => {
    const { assessment, plan } = build(bosPilAnswers); // a3 = [is, ev, borc]
    expect(assessment.derived.flags.borc).toBe(true);
    expect(plan.flags.borc).toBe(true);
    for (const s of plan.subtractions) {
      expect(s.text.toLocaleLowerCase("tr-TR")).not.toContain("borc");
      expect(s.text.toLocaleLowerCase("tr-TR")).not.toContain("borç");
    }
    const para = plan.areas.find((a) => a.key === "uc").items[0];
    expect(para.sub).toContain(
      "Borç bu listede çıkarılacak bir madde olarak yer almaz",
    );
  });

  it("borc yoksa destek metni yerine abonelik önerisi gelir", () => {
    const { plan } = build(doluRafAnswers);
    expect(plan.flags.borc).toBe(false);
    const para = plan.areas.find((a) => a.key === "uc").items[0];
    expect(para.sub).toContain("Kullanmadığın bir aboneliğe bakmak");
  });
});

describe("kilometre taşları (L = 14 / 21 / 28)", () => {
  function expectMilestones(answers, expectedL) {
    const { assessment, plan } = build(answers);
    expect(assessment.L).toBe(expectedL);
    const m = plan.calendar.milestones;
    expect(m.map((x) => [x.day, x.label])).toEqual([
      [0, "Sıfır Noktası"],
      [expectedL, "Yön Kilidi"],
      [45, "Kısa Röntgen"],
      [64, "Faz 3"],
      [90, "Yeniden ölçüm"],
    ]);
    expect(m[0].date).toBe(START);
    expect(m[1].date).toBe(axDate(START, expectedL - 1));
    expect(m[2].date).toBe(axDate(START, 44));
    expect(m[3].date).toBe(axDate(START, 63));
    expect(m[4].date).toBe(axDate(START, 89));
    // Fazlar kilometre taşlarıyla tutarlı
    expect(plan.calendar.phases[0]).toMatchObject({ startDay: 1, endDay: expectedL });
    expect(plan.calendar.phases[1]).toMatchObject({ startDay: expectedL + 1, endDay: 63 });
    expect(plan.calendar.phases[2]).toMatchObject({ startDay: 64, endDay: 90 });
  }

  it("L=28 (negatif alan — bosPil)", () => expectMilestones(bosPilAnswers, 28));
  it("L=14 (hazır zemin)", () => expectMilestones(hazirZeminAnswers, 14));
  it("L=28 (negatif alan — doluRaf)", () => expectMilestones(doluRafAnswers, 28));
  it("L=21 (dar alan — otopilot varyantı)", () => {
    // otopilot kümesini "dar" banda çek: assess ile doğrula.
    const variant = { ...otopilotAnswers, a1: "dolu", a2: 3, a4: 3, a3: ["is", "dijital"] };
    const { derived } = assess(variant);
    // Varyant dar banda düşmüyorsa fikstürü kaydırmadan testi anlamlı tut:
    if (derived.alanBand === "dar" && !derived.hazirZemin) {
      expectMilestones(variant, 21);
    } else {
      // dar bandı garanti eden ikinci varyant
      const v2 = { ...otopilotAnswers, a1: "daginik", a2: 4, a3: ["is", "ev", "dijital"] };
      const d2 = assess(v2).derived;
      expect(d2.alanBand).toBe("dar");
      expectMilestones(v2, 21);
    }
  });

  it("cover ve çekirdek tarihleri", () => {
    const { assessment, plan } = build(hazirZeminAnswers);
    expect(plan.cover.day90Date).toBe(axDate(START, 89));
    expect(plan.cover.phase1Days).toBe(assessment.L);
    expect(plan.core.fullFrom).toEqual({
      day: assessment.L + 1,
      date: axDate(START, assessment.L),
    });
  });
});

describe("kriz filtresi", () => {
  const crisisC2 = { ...doluRafAnswers, c2: "intihar etmeyi düşünüyorum" };
  const crisisE6 = { ...doluRafAnswers, e6: "alkol içmek" };

  function allText(plan) {
    return JSON.stringify(plan);
  }

  it("kriz içeren c2 hiçbir çıktı metninde görünmez", () => {
    const { assessment, plan } = build(crisisC2);
    expect(assessment.derived.flags.c2Filtered).toBe(true);
    expect(allText(plan)).not.toContain("intihar");
    // yön taslağı boşa düşer → sabah sinyali "___" kullanır
    const sabah = plan.dailyCard.find((m) => m.key === "sabah_sinyali");
    expect(sabah.text).toContain('"Bu 90 gün: ___."');
  });

  it("kriz içeren e6 eksiltmelere ve ilk eksiltmeye girmez", () => {
    const { assessment, plan } = build(crisisE6);
    expect(assessment.derived.flags.e6Filtered).toBe(true);
    expect(allText(plan)).not.toContain("alkol");
    expect(plan.space.firstSubtraction).toBe(
      "Bu haftaki bir toplantıyı iptal et ya da katılma",
    );
  });

  it("kriz içeren motivasyon cevabı null olur, metinde görünmez", () => {
    const { plan } = build(doluRafAnswers, {
      motivasyon: {
        m1: "Çünkü artık değişmek istiyorum",
        m2: "kumar borçlarımdan kurtulmak için",
        m3: "",
      },
    });
    expect(plan.motivation.m1).toBe("Çünkü artık değişmek istiyorum");
    expect(plan.motivation.m2).toBeNull();
    expect(plan.motivation.m3).toBeNull();
    expect(allText(plan)).not.toContain("kumar");
  });

  it("uzman-destek güvenlik satırı eklenir (e6 filtreli)", () => {
    const { plan } = build(crisisE6);
    expect(plan.honesty.safetyLines).toContain(
      "Bu konuda bir uzmandan destek alman daha doğru olur. Planın geri kalanında seninleyiz.",
    );
  });
});

describe("opsiyonel girdiler olmadan da üretir", () => {
  it("motivasyon/profil/degisim/name yok → null/boş değerlerle tam doküman", () => {
    const { plan } = build(otopilotAnswers);
    expect(plan.motivation.m1).toBeNull();
    expect(plan.motivation.m2).toBeNull();
    expect(plan.motivation.m3).toBeNull();
    expect(plan.motivation.axiLine.startsWith("Testte sana")).toBe(true);
    expect(plan.cover.nextAreas).toEqual([]);
    expect(plan.cover.name).toBe("");
    // 14 bölümün hepsi mevcut
    for (const k of [
      "cover", "code", "space", "map", "subtractions", "core", "calendar",
      "dailyCard", "missedDays", "areas", "motivation", "honesty",
    ]) {
      expect(plan[k]).toBeTruthy();
    }
    expect(plan.dailyCard).toHaveLength(6);
    expect(plan.areas).toHaveLength(3);
    expect(plan.honesty.refs).toHaveLength(11);
  });

  it("name verilince axiLine ve kapak adı kişiselleşir", () => {
    const { plan } = build(hazirZeminAnswers, { name: "Yakup" });
    expect(plan.cover.name).toBe("Yakup");
    expect(plan.motivation.axiLine.startsWith("Yakup, testte")).toBe(true);
  });
});

describe("günlük kart ve kaçırma protokolü", () => {
  it("2 zorunlu madde: Çekirdek Eylem + Akşam Gözlemi", () => {
    const { plan } = build(doluRafAnswers);
    const required = plan.dailyCard.filter((m) => m.required).map((m) => m.key);
    expect(required).toEqual(["cekirdek_eylem", "aksam_gozlemi"]);
  });

  it("bos_pil: donanım dozu çekirdekle birleşir, akşam gözlemine enerji eklenir", () => {
    const { plan } = build(bosPilAnswers);
    const donanim = plan.dailyCard.find((m) => m.key === "donanim_dozu");
    expect(donanim.text).toContain("Bu madde çekirdek eyleminle aynı");
    const aksam = plan.dailyCard.find((m) => m.key === "aksam_gozlemi");
    expect(aksam.text).toContain("Enerji (1–5)");
  });

  it("missedDays bundle metinlerinin ok-sonrası halini taşır", () => {
    const { plan } = build(otopilotAnswers);
    expect(plan.missedDays.one).toBe(
      "Gün gri görünür ve hiçbir şey sıfırlanmaz.",
    );
    expect(plan.missedDays.two).toContain('AXI kartı "Devam" başlığıyla açar');
    expect(plan.missedDays.three).toContain("Eşleme Onarımı");
  });
});
