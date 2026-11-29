// src/logic/scoring.js
// AXIOM puanlama çekirdeği. Tüm harita değerleri, ağırlıklar ve regex'ler
// prototype/index.html'den (satır ~192-355) BİREBİR kopyalanmıştır.
// Prototipteki kısa (minified) adlar, testlerde ve çapraz doğrulamada
// kullanılabilsin diye açıklayıcı adların yanında aynen dışa aktarılır.

import { crisisMatch } from "./crisis.js";

/** Boyut anahtarları (prototipteki Ia). */
export const DIMENSIONS = ["yuk", "kapasite", "sinyal", "ritim", "esleme", "gozlem"];

/** 0-100 aralığına kıskaçlama (prototipteki Mi). */
export const clamp100 = (e) => Math.max(0, Math.min(100, e));
export const Mi = clamp100;

/** Yuvarlama (prototipteki As). */
export const round = (e) => Math.round(e);
export const As = round;

/** 1-5 ölçeğini 0-100'e çevirir (prototipteki ei). */
export const scaleTo100 = (e) => (e - 1) * 25;
export const ei = scaleTo100;

/** 0-100 değerini tersine çevirir (prototipteki $j). */
export const invert100 = (e) => 100 - e;
export const $j = invert100;

// --- Tek seçimli soruların puan haritaları (prototipten birebir) ---

/** a1 · günün genel hali → yük puanı (tf). */
export const gunPuan = { sakin: 10, dolu: 50, daginik: 70, tasmis: 90, bos: 30 };
export const tf = gunPuan;

/** a7 · not alma sıklığı → gözlem puanı (rf). */
export const notAlmaPuan = { hayir: 0, birkac: 35, haftada: 65, hergun: 100 };
export const rf = notAlmaPuan;

/** b1 · uyku süresi → kapasite puanı (lf). */
export const uykuPuan = { lt6: 10, h6_7: 50, h7_8: 90, h8p: 85 };
export const lf = uykuPuan;

/** b3 · hareket günü → kapasite puanı (Rj). */
export const hareketPuan = { g0: 10, g1_2: 40, g3_4: 70, g5p: 100 };
export const Rj = hareketPuan;

/** b6 · yatmadan önce ekran → kapasite puanı (Ij). */
export const ekranKapasitePuan = { ekran: 20, yari: 60, ekransiz: 100 };
export const Ij = ekranKapasitePuan;

/** b6 · yatmadan önce ekran → yük puanı (Fj). */
export const ekranYukPuan = { ekran: 80, yari: 40, ekransiz: 0 };
export const Fj = ekranYukPuan;

/** c1 · değiştirilmek istenen şey sayısı → sinyal puanı (sf). */
export const hedefSayisiPuan = { bir: 100, iki_uc: 65, dort_alti: 30, sayamam: 5 };
export const sf = hedefSayisiPuan;

/** c5 · hedef için yapılan → sinyal/eşleme puanı (Mm). */
export const hedefEylemPuan = { hayal: 30, plan: 50, adim: 100, hic: 10 };
export const Mm = hedefEylemPuan;

/** c6 · hedefi kim istiyor → sinyal puanı (Kj). */
export const hedefSahipligiPuan = { benim: 100, cevre: 30, emin_degil: 50 };
export const Kj = hedefSahipligiPuan;

/** d1 · 60+ gün alışkanlık geçmişi → ritim puanı (Hj). */
export const aliskanlikGecmisiPuan = { hic: 10, bir: 45, birkac: 75, sik: 100 };
export const Hj = aliskanlikGecmisiPuan;

/** d2 · gün kaçırınca tepki → ritim puanı (of). */
export const kacirmaTepkisiPuan = { biraktim: 10, sucluluk: 40, devam: 100, farketmem: 60 };
export const of_ = kacirmaTepkisiPuan;

/** d6 · başlama anı → eşleme puanı (cf). */
export const baslamaAniPuan = { vakit: 10, hafta: 35, gun_saat: 80, aliskanlik: 100 };
export const cf = baslamaAniPuan;

/** e4 · haftalık geri bakış → gözlem puanı (Yj). */
export const geriBakisPuan = { hayir: 0, zihin: 35, not: 75, rakam: 100 };
export const Yj = geriBakisPuan;

/** a3 · yorulma kaynağı sayısı → yük puanı (prototipteki df). */
export function yukKaynakPuan(e) {
  return Math.min(e * 12.5, 100);
}
export const df = yukKaynakPuan;

/** d8 · sabit saatli rutin sayısı → eşleme puanı (prototipteki Gj). */
export function rutinSayisiPuan(e) {
  return e <= 0 ? 10 : e <= 2 ? 45 : e <= 4 ? 75 : 100;
}
export const Gj = rutinSayisiPuan;

// --- Hedef cümlesi (c2) metin puanlayıcı regex'leri (prototipten birebir) ---

/** Ölçülebilirlik işaretleri (prototipteki Uj). */
export const MEASURABLE_RE =
  /\d|%|\b(gün|hafta|ay|yıl|dakika|dk|saat|kez|kere|defa|her|sayfa|kilo|kg|km|adım|lira|tl|tane|yüzde|sabah|akşam|yarım|haftada|günde|ayda)\b/;
export const Uj = MEASURABLE_RE;

/** Eylem fiilleri (prototipteki Wj). */
export const ACTION_RE = new RegExp(
  "\\b(yap|yaz|oku|yürü|koş|uyu|yat|kalk|bırak|azalt|artır|arttır|biriktir|öğren|bitir|başla|çalış|kaydet|kapat|git|gid|gör|ara|konuş|kur|tamamla|öde|çık|esne|düzenle|topla|temizle|çiz|dinle|hareket|pratik|antrenman|egzersiz|spor|kitap|tasarruf|birikim|uygula|sil|ekle|taşı|hazırla|pişir|teslim|gönder|paylaş|yayınla|yayımla|kaydol|dene|koy|sor|seç|yürüyüş|meditasyon|nefes|yüzme|bisiklet|koşu|su iç|yemek yap)\\p{L}*",
  "u",
);
export const Wj = ACTION_RE;

/** Soyut/duygu-odaklı ifadeler (prototipteki Vj). */
export const VAGUE_RE =
  /daha\s+(iyi|mutlu|başarılı|huzurlu|sakin|güçlü|özgüvenli|rahat|verimli|iyi\s+hisset|düzenli|disiplinli|sağlıklı|üretken)|(mutlu|başarılı|huzurlu|iyi|sakin|özgüvenli|güçlü)\s+(olmak|olayım|olacağım|olmak\s+istiyorum)|iyi\s+hissetmek|kendimi\s+(bulmak|sevmek|iyi\s+hissetmek)|\bhuzur\b|\bözgüven\b|\bmutluluk\b|\bbaşarı\b/;
export const Vj = VAGUE_RE;

const toLowerTr = (e) => e.toLocaleLowerCase("tr-TR"); // prototipteki Xj

/** Cümle sayısı (prototipteki Qj). */
export function sentenceCount(e) {
  return e
    .split(/[.!?\n]+/)
    .map((n) => n.trim())
    .filter((n) => n.length > 0).length;
}
export const Qj = sentenceCount;

/**
 * Hedef cümlesini (c2) puanlar (prototipteki Zj).
 * Tek cümle + eylem fiili + ölçülebilirlik → 100; soyut ve eylemsiz → 40; diğer → 60.
 * @param {string} e
 * @returns {number}
 */
export function scoreGoalText(e) {
  const n = toLowerTr(e.trim());
  if (!n) return 60;
  const t = sentenceCount(n) <= 1,
    r = MEASURABLE_RE.test(n),
    i = ACTION_RE.test(n),
    l = VAGUE_RE.test(n);
  return t && i && r ? 100 : l && !i && !r ? 40 : 60;
}
export const Zj = scoreGoalText;

/**
 * c2 için güvenli hedef puanı (prototipteki Jj):
 * boş veya kriz içerikli metin nötr 60 alır.
 * @param {string} e
 * @returns {number}
 */
export function goalScore(e) {
  return !e.trim() || crisisMatch(e) ? 60 : scoreGoalText(e);
}
export const Jj = goalScore;

/**
 * Boyut ağırlık tablosu (prototipteki qj): her yanıtı ilgili boyutlara
 * {s: puan, w: ağırlık} girdileri olarak dağıtır. Ağırlıklar prototipten birebir.
 * @param {object} e AXI_EMPTY ile birleştirilmiş yanıtlar
 * @returns {{yuk:Array,kapasite:Array,sinyal:Array,ritim:Array,esleme:Array,gozlem:Array}}
 */
export function dimensionEntries(e) {
  const n = {
      yuk: [],
      kapasite: [],
      sinyal: [],
      ritim: [],
      esleme: [],
      gozlem: [],
    },
    t = (l, s, o) => {
      s !== null && n[l].push({ s, w: o });
    },
    r = (l) => (l === null ? null : ei(l)),
    i = (l) => (l === null ? null : $j(ei(l)));
  return (
    t("yuk", e.a1 ? tf[e.a1] : null, 1),
    t("yuk", r(e.a2), 1),
    t("yuk", df(e.a3.length), 1.2),
    t("yuk", r(e.a4), 0.8),
    t("gozlem", r(e.a6), 1),
    t("gozlem", e.a7 ? rf[e.a7] : null, 1),
    t("kapasite", e.b1 ? lf[e.b1] : null, 1.2),
    t("kapasite", r(e.b2), 1),
    t("kapasite", e.b3 ? Rj[e.b3] : null, 1),
    t("kapasite", r(e.b4), 0.7),
    t("kapasite", e.b6 ? Ij[e.b6] : null, 0.6),
    t("yuk", e.b6 ? Fj[e.b6] : null, 0.3),
    t("sinyal", e.c1 ? sf[e.c1] : null, 1.2),
    t("sinyal", Jj(e.c2), 1.5),
    t("sinyal", r(e.c3), 1),
    t("sinyal", i(e.c4), 1),
    t("ritim", i(e.c4), 0.3),
    t("sinyal", e.c5 ? Mm[e.c5] : null, 0.6),
    t("esleme", e.c5 ? Mm[e.c5] : null, 0.6),
    t("sinyal", e.c6 ? Kj[e.c6] : null, 0.8),
    t("ritim", e.d1 ? Hj[e.d1] : null, 1.2),
    t("ritim", e.d2 ? of_[e.d2] : null, 1.3),
    t("ritim", i(e.d3), 1),
    t("esleme", r(e.d5), 1),
    t("esleme", e.d6 ? cf[e.d6] : null, 1.5),
    t("esleme", Gj(e.d8.length), 0.8),
    t("gozlem", e.e4 ? Yj[e.e4] : null, 1),
    t("gozlem", r(e.e5), 0.5),
    n
  );
}
export const qj = dimensionEntries;

/**
 * Ağırlıklı ortalama (prototipteki eb). Girdi yoksa 50 döner.
 * @param {Array<{s:number,w:number}>} e
 * @returns {number}
 */
export function weightedMean(e) {
  const n = e.reduce((t, r) => t + r.w, 0);
  return n === 0 ? 50 : e.reduce((t, r) => t + r.w * r.s, 0) / n;
}
export const eb = weightedMean;

/**
 * Boyut girdilerini 0-100 tam sayı puanlara indirger (prototipteki uf).
 * @param {object} e dimensionEntries çıktısı
 * @returns {object} boyut → puan
 */
export function reduceDimensions(e) {
  const n = {};
  for (const t of DIMENSIONS) n[t] = Mi(As(eb(e[t])));
  return n;
}
export const uf = reduceDimensions;

/**
 * Yanıtlardan altı boyut puanı üretir (prototipteki nb).
 * @param {object} e AXI_EMPTY ile birleştirilmiş yanıtlar
 * @returns {object} {yuk,kapasite,sinyal,ritim,esleme,gozlem}
 */
export function computeScores(e) {
  return uf(qj(e));
}
export const nb = computeScores;

/**
 * Kısa form yeniden puanlayıcı (prototipteki mf): 10 çekirdek soruyla
 * aynı boyutları hesaplar (resetSkoruKisa için).
 * @param {object} e yanıtlar
 * @returns {object} boyut puanları
 */
export function shortFormScores(e) {
  const n = {
      yuk: [],
      kapasite: [],
      sinyal: [],
      ritim: [],
      esleme: [],
      gozlem: [],
    },
    t = (r, i, l) => {
      i !== null && n[r].push({ s: i, w: l });
    };
  return (
    t("yuk", e.a1 ? tf[e.a1] : null, 1),
    t("yuk", e.a2 === null ? null : ei(e.a2), 1),
    t("yuk", df(e.a3.length), 1.2),
    t("kapasite", e.b1 ? lf[e.b1] : null, 1.2),
    t("kapasite", e.b2 === null ? null : ei(e.b2), 1),
    t("sinyal", e.c1 ? sf[e.c1] : null, 1.2),
    t("sinyal", e.c3 === null ? null : ei(e.c3), 1),
    t("ritim", e.d2 ? of_[e.d2] : null, 1.3),
    t("esleme", e.d6 ? cf[e.d6] : null, 1.5),
    t("gozlem", e.a7 ? rf[e.a7] : null, 1),
    uf(n)
  );
}
export const mf = shortFormScores;

/**
 * Radar eksen değerleri (prototipteki hf): yük tersine çevrilip
 * "hafiflik" olarak sunulur.
 * @param {object} e boyut puanları
 * @returns {object}
 */
export function axes(e) {
  return {
    hafiflik: Mi(100 - e.yuk),
    kapasite: e.kapasite,
    sinyal: e.sinyal,
    ritim: e.ritim,
    esleme: e.esleme,
    gozlem: e.gozlem,
  };
}
export const hf = axes;

/**
 * İçerik bayrakları (prototipteki sb): borç/sağlık yükü, ekleme refleksi,
 * c2/e6 metinlerinin kriz filtresine takılması.
 * @param {object} e yanıtlar
 * @returns {object}
 */
export function flags(e) {
  const n = e.c2.trim(),
    t = e.e6.trim();
  return {
    borc: e.a3.includes("borc"),
    saglik: e.a3.includes("saglik"),
    eklemeRefleksi: (e.e2 !== null && e.e2 >= 4) || (e.e5 !== null && e.e5 <= 2),
    c2Filtered: n === "" || crisisMatch(n),
    e6Filtered: t !== "" && crisisMatch(t),
  };
}
export const sb = flags;

/**
 * Dışa dönük API: temiz yanıtlardan boyut puanlarını üretir.
 * @param {object} answers AXI_EMPTY ile birleştirilmiş yanıtlar
 * @returns {{scores: object}}
 */
export function scoreAnswers(answers) {
  return { scores: computeScores(answers) };
}
