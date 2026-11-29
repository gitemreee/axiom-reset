// src/logic/crisis.js
// Kriz/riskli içerik anahtar kelime listesi ve eşleştiricisi.
// Liste prototype/index.html'deki Oj dizisinden BİREBİR kopyalanmıştır
// ("bet " ve "doz " girdilerindeki sondaki boşluklar dahil).

/** Kriz anahtar kelimeleri (prototipteki Oj). */
export const CRISIS_KEYWORDS = [
  "alkol",
  "içki",
  "sarhoş",
  "uyuşturucu",
  "esrar",
  "kokain",
  "eroin",
  "bonzai",
  "madde bağımlı",
  "bağımlılık",
  "bağımlıyım",
  "sigara",
  "nikotin",
  "nargile",
  "extacy",
  "ecstasy",
  "metamfetamin",
  "amfetamin",
  "kumar",
  "bahis",
  "iddaa",
  "casino",
  "kumarhane",
  "rulet",
  "slot",
  "bet ",
  "yeme bozukluğu",
  "anoreks",
  "bulimi",
  "kusma",
  "kusuyorum",
  "kusarım",
  "tıkınır",
  "tıkınma",
  "aç kal",
  "aç bırak",
  "kendimi aç",
  "yemek yeme",
  "laksatif",
  "diyet hapı",
  "zayıflama hapı",
  "kendime zarar",
  "kendimi kes",
  "kendimi yarala",
  "intihar",
  "ölmek isti",
  "yaşamak istemi",
  "jilet",
  "canıma kıy",
  "ilaç",
  "ilacım",
  "antidepresan",
  "anksiyolitik",
  "uyku hapı",
  "hapı",
  "haplar",
  "hap al",
  "hap kullan",
  "reçete",
  "doz ",
  "dozu",
  "sakinleştirici",
  "kriz",
  "panik atak",
  "depresyon",
  "depresif",
  "kaygı bozukluğu",
  "şiddet",
  "taciz",
  "istismar",
  "travma"
];

/** Türkçe'ye duyarlı küçük harfe çevirme (prototipteki Mj). */
const toLowerTr = (e) => e.toLocaleLowerCase("tr-TR");

/**
 * Metin kriz anahtar kelimelerinden birini içeriyor mu? (prototipteki ql)
 * Eşleşme, kelimenin başında harf olmaması koşuluyla (sol kelime sınırı)
 * alt dize araması yapar; sağ taraf serbesttir ("intihar" → "intiharı" eşleşir,
 * ama "beyintihar" gibi soldan bitişik kelimeler eşleşmez).
 * @param {string} text
 * @returns {boolean}
 */
export function crisisMatch(text) {
  const n = ` ${toLowerTr(text).replace(/\s+/g, " ").trim()} `;
  return n.trim()
    ? CRISIS_KEYWORDS.some((t) => {
        const r = n.indexOf(t);
        if (r < 0) return !1;
        const i = n.charAt(r - 1);
        return r === 0 || !new RegExp("\\p{L}", "u").test(i);
      })
    : !1;
}
