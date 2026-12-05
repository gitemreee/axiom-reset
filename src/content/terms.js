/**
 * Kullanıcıya görünen terimlerin tek kaynağı (AXIOM 2.0 metin standardı).
 * İç anahtarlar (bosalt/kodla/sabitle, donanim_dozu) ve kilitli plan üreticisi
 * (logic/plan90.js) değişmez; yeni adlar yalnızca gösterim katmanında uygulanır.
 */

export const PHASE = {
  sifir: { name: 'Başlangıç', desc: 'Yolculuk henüz başlamadı.' },
  bosalt: {
    name: 'Alan aç',
    desc: 'Yeni bir şey eklemeden önce her gün tek bir fazlalığı bırakırsın.'
  },
  kodla: {
    name: 'Yeni rutin',
    desc: 'Açılan alana tek bir rutin yerleştirir, günündeki sabit bir âna bağlarsın.'
  },
  sabitle: {
    name: 'Sürdür',
    desc: 'Rutinini zor haftalarda da sürdürür, 90. günde yeniden ölçersin.'
  },
  tamam: { name: 'Tamamlandı', desc: '90 günü tamamladın. Yeniden ölçme zamanı.' }
};

export const phaseName = (key) => PHASE[key]?.name || '';
export const PHASE_TRIO = 'Alan aç · Yeni rutin · Sürdür';
export const CARE_NAME = 'Enerji ve öz bakım';
export const DISCOVER_NAME = 'Kendini keşfet';

/* Eski terim → yeni terim. Sıra önemli: uzun ifadeler kısa olanlardan önce. */
const MAP = [
  ['Kapasite (Donanım)', 'Kapasite (enerji ve öz bakım)'],
  ['Donanım Dozu', CARE_NAME],
  ['Donanım dozu', CARE_NAME],
  ['Boşalt bitince', 'Alan açma evresi bitince'],
  ['Boşalt fazı', 'Alan açma evresi'],
  ['Boşalt', PHASE.bosalt.name],
  ['Kodla', PHASE.kodla.name],
  ['Sabitle', PHASE.sabitle.name],
  ['Donanım', CARE_NAME]
];

/** Metin içindeki eski terimleri yenileriyle değiştirir. */
export function relabel(text) {
  if (typeof text !== 'string') return text;
  let s = text;
  for (const [from, to] of MAP) s = s.split(from).join(to);
  return s;
}

/** Plan gibi iç içe veriler için: tüm string değerleri relabel eder (anahtarlar korunur). */
export function relabelDeep(value) {
  if (typeof value === 'string') return relabel(value);
  if (Array.isArray(value)) return value.map(relabelDeep);
  if (value && typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = relabelDeep(v);
    return out;
  }
  return value;
}
