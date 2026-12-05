/**
 * Koyu yeşil manifesto — tek uzun cümle yana kayar; harfler düşerek yerine oturur,
 * etiketler ve karakter çıkartmaları yaylanarak belirir.
 * Metin tam cümlelerdir: "Başarı bir yarış değil; sana ait bir hayat. Önce yükünü bırak,
 * sonra tek bir yön seç. Küçük adımını her gün aynı âna bağla ve doksan gün sonra farkı kendin gör."
 */
import { el } from '../../ui/dom.js';

const SPARK = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 0c.8 5.6 3.6 8.6 10 10-6.4 1.4-9.2 4.4-10 10-.8-5.6-3.6-8.6-10-10 6.4-1.4 9.2-4.4 10-10z" fill="#DCEEE2"/></svg>';

export function createManifesto({ IMG }) {
  const section = el('section', 'lp-mani');
  section.setAttribute('aria-label', 'AXIOM manifestosu');
  const stage = el('div', 'lp-mani-stage');
  const track = el('div', 'lp-track');
  stage.append(track);
  section.append(stage);

  const sr = el('p', 'sr-only', 'Başarı bir yarış değil; sana ait bir hayat. Önce yükünü bırak, sonra tek bir yön seç. Küçük adımını her gün aynı âna bağla ve doksan gün sonra farkı kendin gör.');
  section.append(sr);
  track.setAttribute('aria-hidden', 'true');

  const items = []; // { node, kind:'word'|'pop', rot }

  const word = (text, grey, parent = track) => {
    const w = el('span', 'lp-mw' + (grey ? ' grey' : ''));
    [...text].forEach((ch, i) => {
      const c = el('span', 'lp-mc', ch);
      c.style.transitionDelay = (i * 0.035).toFixed(3) + 's';
      w.append(c);
    });
    parent.append(w);
    items.push({ node: w, kind: 'word' });
    return w;
  };
  const label = (text, bg, rot, { big = true, dot = false, parent = track, pos } = {}) => {
    const l = el('span', 'lp-lab lp-pop' + (big ? ' big' : ''), text);
    l.style.background = bg;
    l.style.setProperty('--r', rot + 'deg');
    if (dot) l.append(el('i', 'lp-dot'));
    if (pos) Object.assign(l.style, pos);
    parent.append(l);
    items.push({ node: l, kind: 'pop' });
    return l;
  };
  const sticker = (src, size, rot, round = false, extra = '') => {
    const s = el('span', 'lp-stk lp-pop' + (round ? ' round' : '') + (extra ? ' ' + extra : ''));
    s.style.setProperty('--r', rot + 'deg');
    s.style.width = size + 'em';
    const im = document.createElement('img');
    im.src = src; im.alt = ''; im.loading = 'lazy';
    s.append(im);
    track.append(s);
    items.push({ node: s, kind: 'pop' });
  };
  const spark = (size = 0.34) => {
    const s = el('span', 'lp-spark lp-pop');
    s.style.width = size + 'em';
    s.style.setProperty('--r', '0deg');
    s.innerHTML = SPARK;
    track.append(s);
    items.push({ node: s, kind: 'pop' });
  };

  /* 1 — giriş bloğu */
  const intro = el('div', 'lp-intro');
  const r1 = el('div', 'lp-irow'), r2 = el('div', 'lp-irow');
  word('Başarı', true, r1); word('bir', false, r1); word('yarış', false, r1); word('değil;', false, r1);
  word('sana', false, r2); word('ait', false, r2); word('bir', false, r2); word('hayat.', true, r2);
  intro.append(r1, r2);
  label('AXIOM × RESET', '#DCEEE2', -6, { big: false, parent: intro, pos: { top: '-.95em', left: '0' } });
  label('senin hızında', '#f8c4a1', -4, { big: false, parent: intro, pos: { top: '-1.1em', left: '4.6em' } });
  label('90 gün · 21 gün', '#A7C8B1', 4, { big: false, parent: intro, pos: { bottom: '-1em', left: '.6em' } });
  track.append(intro);

  /* 2 — cümle akışı */
  sticker(IMG.axiGreen, 1.15, -10, true, 'axi');
  word('Önce'); word('yükünü', true); word('bırak,');
  const stack = el('span', 'lp-stack');
  label('alan aç', '#f8c4a1', -8, { dot: true, parent: stack });
  label('yer aç', '#A7C8B1', 6, { big: false, parent: stack });
  track.append(stack);
  word('sonra'); word('tek', true); word('bir'); word('yön', true); word('seç.');
  spark(); sticker(IMG.charKadin, 1.05, 8, true);
  word('Küçük'); word('adımını'); word('her', true); word('gün', true); word('aynı'); word('âna'); word('bağla');
  label('yeni rutin', '#DCEEE2', -8);
  sticker(IMG.charErkek, 1.05, -6, true);
  spark(0.28);
  label('sürdür', '#f8c4a1', 4);
  word('ve'); word('doksan', true); word('gün'); word('sonra'); word('farkı'); word('kendin', true); word('gör.');
  label('yeniden ölç', '#A7C8B1', -6);
  track.append(el('span', 'lp-tspace'));

  let S = null, offsets = [], trackW = 0;

  function resize(sizes) {
    S = sizes;
    requestAnimationFrame(() => {
      trackW = track.scrollWidth;
      offsets = items.map((it) => {
        let x = 0, n = it.node;
        while (n && n !== track) { x += n.offsetLeft; n = n.offsetParent; }
        return x;
      });
    });
  }

  /** p: bölüm ilerlemesi 0–1; near: bölüm görüş alanına %20 yaklaştı mı */
  function update(p, near) {
    if (!S || !trackW) return;
    const x0 = S.W * (S.mobile ? 0.08 : 0.06), x1 = -(trackW - S.W * 0.9);
    const x = x0 + (x1 - x0) * p;
    track.style.transform = `translate3d(${x.toFixed(1)}px,-50%,0)`;
    if (!near) return;
    const edge = S.W * (S.mobile ? 0.92 : 0.86);
    items.forEach((it, i) => {
      if (it.on) return;
      if (offsets[i] + x < edge) { it.on = true; it.node.classList.add('in'); }
    });
  }

  function revealAll() {
    for (const it of items) { it.on = true; it.node.classList.add('in'); }
  }

  return { section, update, resize, revealAll };
}
