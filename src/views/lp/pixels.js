/**
 * Açılış başlığının 9×9 piksel ikonları — AXIOM'un dokunduğu altı hayat alanı + yeni gün.
 * Sıra: fidan (başlangıç), kalp (ilişkiler), kitap (öğrenme), çanta (iş),
 * para, ampul (zihin), güneş (yeni gün).
 */
const PAL = { k: '#17211C', g: '#2B7A57', m: '#A7C8B1', w: '#ffffff', o: '#D4B866' };

export const PIXEL_ICONS = [
  { name: 'fidan', rows: ['..kk.kk..', '.kmmkggk.', '.kmmkggk.', '..kkkkk..', '....k....', '.kkkkkkk.', '.kooooook', '..kooook.', '..kkkkk..'] },
  { name: 'kalp', rows: ['.........', '.kkk.kkk.', 'kgggkgggk', 'kgwgggggk', 'kgggggggk', '.kgggggk.', '..kgggk..', '...kgk...', '....k....'] },
  { name: 'kitap', rows: ['.........', '.kkk.kkk.', 'kwwwkwwwk', 'kwmmkmmwk', 'kwwwkwwwk', 'kwmmkmmwk', 'kwwwkwwwk', '.kkkkkkk.', '.........'] },
  { name: 'çanta', rows: ['.........', '...kkk...', '...k.k...', 'kkkkkkkkk', 'kgggggggk', 'kkkkokkkk', 'kgggggggk', 'kkkkkkkkk', '.........'] },
  { name: 'para', rows: ['..kkkkk..', '.koooook.', 'kowoooook', 'koookoook', 'koookoook', 'koookoook', 'koooooook', '.koooook.', '..kkkkk..'] },
  { name: 'ampul', rows: ['...kkk...', '..kwwwk..', '.kwooook.', '.kowoook.', '..koook..', '...kok...', '...kkk...', '...kmk...', '....k....'] },
  { name: 'güneş', rows: ['....o....', '.o..o..o.', '...kkk...', '..koook..', 'ookoookoo', '..koook..', '...kkk...', '.o..o..o.', '....o....'] }
];

/** 9×9 ızgarayı keskin kenarlı SVG'ye çevirir. */
export function pixelSvg(rows) {
  const NS = 'http://www.w3.org/2000/svg';
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', '0 0 9 9');
  s.setAttribute('shape-rendering', 'crispEdges');
  s.setAttribute('aria-hidden', 'true');
  rows.forEach((row, y) => {
    [...row].forEach((c, x) => {
      if (!PAL[c]) return;
      const r = document.createElementNS(NS, 'rect');
      r.setAttribute('x', x); r.setAttribute('y', y);
      r.setAttribute('width', '1.02'); r.setAttribute('height', '1.02');
      r.setAttribute('fill', PAL[c]);
      s.append(r);
    });
  });
  return s;
}
