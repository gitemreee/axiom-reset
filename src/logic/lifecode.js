// src/logic/lifecode.js
// Yaşam kodu (profil) seçimi: marjlar, basamaklı (cascade) kurallar,
// ikincil profil ve beraberlik çözümü. Eşikler prototype/index.html'den
// (satır ~377-418) BİREBİR taşınmıştır.

/** Profil sırası (prototipteki Ss) — beraberlik çözümünde tur sırası budur. */
export const PROFILE_ORDER = ["dolu_raf", "daginik_sinyal", "hazir_olunca", "bos_pil", "hep_bastan", "otopilot"];
export const Ss = PROFILE_ORDER;

/**
 * Yaşam kodu marjları (prototipteki ob): her profil için puan − eşik.
 * Negatif marj eşiğin altında kalındığını gösterir.
 * @param {object} e boyut puanları
 * @param {number} n alanIndeksi (kapasite − yük)
 * @returns {object} profil → marj
 */
export function margins(e, n) {
  return {
    bos_pil: e.kapasite - 40,
    dolu_raf: n - 10,
    daginik_sinyal: e.sinyal - 50,
    hazir_olunca: e.esleme - 45,
    hep_bastan: e.ritim - 45,
    otopilot: e.gozlem - 45,
  };
}
export const ob = margins;

/**
 * En düşük marjlı profili seçer (prototipteki yo). Beraberlikte
 * PROFILE_ORDER'da önce gelen kazanır (yalnızca kesin `<` karşılaştırması).
 * @param {object} e marjlar
 * @param {string} [n] dışlanacak profil (birincil seçiliyken ikincil için)
 * @returns {string}
 */
export function lowestMargin(e, n) {
  let t = null;
  for (const r of PROFILE_ORDER) r !== n && (t === null || e[r] < e[t]) && (t = r);
  return t ?? "dolu_raf";
}
export const yo = lowestMargin;

/**
 * Basamaklı profil seçimi (prototipteki cb).
 * Öncelik sırası: kapasite<40 → bos_pil; alanIndeksi<=10 → dolu_raf;
 * sinyal<50 → daginik_sinyal; esleme<45 → hazir_olunca; ritim<45 → hep_bastan;
 * gozlem<45 → otopilot. Özel kural: birincil dolu_raf iken sinyal<50 ise
 * ikincil daginik_sinyal olur. Hiçbiri tetiklenmezse hazirZemin=true;
 * marjlar yanıt ipuçlarıyla ayarlanır (e1 yanıtının profili −3, d9'unki −1)
 * ve en düşük marjlı profil seçilir.
 * @param {object} e boyut puanları
 * @param {{alanIndeksi:number}} n türetilmiş değerler (alanIndeksi kullanılır)
 * @param {object} t yanıtlar (e1 ve d9 ipuçları için)
 * @returns {{profile:string, secondary:string, margins:object, hazirZemin:boolean}}
 */
export function selectLifeCode(e, n, t) {
  const r = n.alanIndeksi,
    i = margins(e, r);
  let l = null;
  if (
    (e.kapasite < 40
      ? (l = "bos_pil")
      : r <= 10
        ? (l = "dolu_raf")
        : e.sinyal < 50
          ? (l = "daginik_sinyal")
          : e.esleme < 45
            ? (l = "hazir_olunca")
            : e.ritim < 45
              ? (l = "hep_bastan")
              : e.gozlem < 45 && (l = "otopilot"),
    l !== null)
  ) {
    let c = lowestMargin(i, l);
    return (
      l === "dolu_raf" && e.sinyal < 50 && (c = "daginik_sinyal"),
      { profile: l, secondary: c, margins: i, hazirZemin: !1 }
    );
  }
  const s = { ...i };
  t.e1 && (s[t.e1] -= 3), t.d9 && (s[t.d9] -= 1);
  const o = lowestMargin(s);
  return { profile: o, secondary: lowestMargin(s, o), margins: s, hazirZemin: !0 };
}
export const cb = selectLifeCode;
