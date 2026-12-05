/**
 * Açılış kahramanı — piksel ikonlardan kendini kuran başlık.
 * Bir yaprak süzülerek ilk ikon yuvasına konar; yedi hayat alanı ikonu dizilir,
 * sonra ikonlar birer birer mürekkep çizgisine dönüşüp "Kendine yer aç." harflerine yer açar.
 * Zaman tabanlı (t = yüklemeden beri saniye); scroll'dan bağımsız.
 */
import { el, btn } from '../../ui/dom.js';
import { PIXEL_ICONS, pixelSvg } from './pixels.js';
import { createAxiHi } from './axihi.js';

const WORD = [...'Kendine yer aç.'];
const SERIF = new Set([8, 9, 10]); // "yer" — serif italik, yeşil
const LETTERS_TOTAL = WORD.filter((c) => c !== ' ').length; // 13
const LAND = 1.27, MORPH_AT = 1.9, STEP = 0.2;
export const HERO_DONE_AT = MORPH_AT + WORD.length * STEP + 0.5;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** Yaprağın düşüş yolu: (t, x%W, y%H) — son nokta ilk ikon yuvasıdır (çalışırken eklenir). */
const LEAF_PATH = [
  [0.33, 86, -6], [0.45, 78, 6], [0.58, 66, 13], [0.70, 60, 22],
  [0.80, 52, 27], [0.90, 45, 31], [1.00, 41, 35], [1.10, 38, 38]
];

function catmull(p0, p1, p2, p3, u) {
  const u2 = u * u, u3 = u2 * u;
  return 0.5 * (2 * p1 + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u2 + (-p0 + 3 * p1 - 3 * p2 + p3) * u3);
}
function pathAt(pts, t) {
  let i = 0;
  while (i < pts.length - 2 && t > pts[i + 1][0]) i++;
  const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)];
  const u = clamp((t - b[0]) / (c[0] - b[0]));
  return [catmull(a[1], b[1], c[1], d[1], u), catmull(a[2], b[2], c[2], d[2], u)];
}

const LEAF_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20C4 10 10 4 20 4c0 10-6 16-16 16Z" fill="#3E9B6A"/><path d="M4 20 15 9" stroke="#2B7A57" stroke-width="1.6" stroke-linecap="round" fill="none"/></svg>';

/**
 * Başlığın arkasında dönen cam pusula. Beyaz zeminde üretildi; multiply ile beyaz kaybolur,
 * böylece alfa kanalı gerekmez. Hareketsiz modda yalnız poster görünür, video hiç yüklenmez.
 */
function createBgVideo(media, still) {
  const wrap = el('div', 'lp-hvid');
  wrap.setAttribute('aria-hidden', 'true');
  if (!media) return { wrap, setVisible() {} };
  const poster = document.createElement('img');
  poster.src = media.poster; poster.alt = ''; poster.decoding = 'async';
  wrap.append(poster);
  if (still) return { wrap, setVisible() {} };

  const v = document.createElement('video');
  v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = true;
  v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
  v.preload = 'auto';
  v.poster = media.poster;
  for (const [src, type] of [[media.webm, 'video/webm; codecs=vp9'], [media.mp4, 'video/mp4']]) {
    const s = document.createElement('source');
    s.src = src; s.type = type;
    v.append(s);
  }
  v.addEventListener('playing', () => wrap.classList.add('live'), { once: true });
  wrap.append(v);
  let visible = true;
  const tryPlay = () => v.play?.().catch(() => { /* otomatik oynatma engellendi: poster kalır */ });
  tryPlay();
  return {
    wrap,
    setVisible(on) {
      if (on === visible) return;
      visible = on;
      if (on) tryPlay(); else v.pause();
    }
  };
}

export function createHero({ onLearn, media, axiMedia, still = false }) {
  const root = el('header', 'lp-hero2');
  const col = el('div', 'lp-hcol');
  const kicker = el('div', 'lp-kicker mono', 'AXIOM × RESET');
  const holder = el('div', 'lp-hhold');
  holder.setAttribute('role', 'heading');
  holder.setAttribute('aria-level', '1');
  holder.setAttribute('aria-label', WORD.join(''));
  const row = el('div', 'lp-hrow');
  row.setAttribute('aria-hidden', 'true');
  holder.append(row);

  const letters = WORD.map((ch, i) => {
    const it = el('div', 'lp-hi lp-hl');
    const sp = el('span', 'lp-hch' + (SERIF.has(i) ? ' serif' : ''), ch === ' ' ? ' ' : ch);
    it.append(sp);
    row.append(it);
    return { it, sp, ch, w: 0 };
  });
  const icons = PIXEL_ICONS.map((ic) => {
    const it = el('div', 'lp-hi lp-hic');
    const inner = el('span', 'lp-hicin');
    inner.append(pixelSvg(ic.rows));
    it.append(inner);
    row.append(it);
    return { it, inner, gone: false, shown: false };
  });

  const sub = el('p', 'lp-hsub', 'Değişemiyorsan tembel olduğun için değil, günün dolu olduğu için değişemiyorsun. AXIOM önce yükünü görmeni, sonra kendine yer açmanı sağlar.');
  const cta = btn('btn lp-hcta', 'AXIOM’u tanı', onLearn);
  col.append(kicker, holder, sub, cta);
  const leaf = el('div', 'lp-leaf');
  leaf.innerHTML = LEAF_SVG;
  const bg = createBgVideo(media, still);
  const axi = createAxiHi({ media: axiMedia, still });
  root.append(bg.wrap, col, axi.el, leaf);

  let S = null, shown = 0, measured = false, finished = false;

  function measure() {
    const probe = el('div', 'lp-hrow lp-probe');
    holder.append(probe);
    for (const L of letters) {
      const s = el('span', L.sp.className, L.sp.textContent);
      probe.append(s);
      L.w = s.getBoundingClientRect().width;
    }
    probe.remove();
    measured = true;
  }

  /** Harfleri + kalan ikonları tek grup olarak ortalar; CSS geçişi kaydırır. */
  function layout() {
    if (!S || !measured) return;
    const ic = S.ic, gap = ic * 0.2, gapLI = gap * 1.6;
    const live = icons.filter((x) => !x.gone);
    const lw = letters.slice(0, shown).reduce((a, L) => a + L.w, 0);
    const iw = live.length ? (shown ? gapLI : 0) + live.length * ic + (live.length - 1) * gap : 0;
    let x = -(lw + iw) / 2;
    letters.forEach((L, i) => {
      L.it.style.transform = `translate3d(${x}px,-50%,0)`;
      if (i < shown) x += L.w;
    });
    if (live.length && shown) x += gapLI;
    for (const I of icons) {
      I.it.style.width = I.it.style.height = ic + 'px';
      if (I.gone) continue;
      I.it.style.transform = `translate3d(${x}px,-50%,0)`;
      x += ic + gap;
    }
  }

  /** İlk ikon yuvasının ekran konumu (yaprağın konacağı yer). */
  function firstSlot() {
    const r = holder.getBoundingClientRect();
    const ic = S.ic, gap = ic * 0.2;
    const total = 7 * ic + 6 * gap;
    return [r.left + r.width / 2 - total / 2 + ic / 2, r.top + r.height / 2];
  }

  function stepTo(n) {
    while (shown < n) {
      shown++;
      const L = letters[shown - 1];
      L.it.classList.add('on');
      const left = letters.slice(shown).filter((x) => x.ch !== ' ').length;
      const want = Math.ceil((7 * left) / LETTERS_TOTAL);
      let live = icons.filter((x) => !x.gone);
      while (live.length > want) {
        const I = live[0];
        I.gone = true;
        I.it.classList.add('eat');
        live = live.slice(1);
      }
    }
    layout();
  }

  function update(t) {
    if (finished || !S) return;
    // yaprak
    if (t >= 0.33 && t < LAND + 0.08) {
      const [sx, sy] = firstSlot();
      const pts = LEAF_PATH.map(([tt, x, y]) => [tt, (x / 100) * S.W, (y / 100) * S.H]);
      pts.push([LAND, sx, sy]);
      const tt = Math.min(t, LAND);
      const [x, y] = pathAt(pts, tt);
      const [x2, y2] = pathAt(pts, Math.min(LAND, tt + 0.02));
      const dir = (Math.atan2(y2 - y, x2 - x) * 180) / Math.PI;
      const sway = Math.sin(t * 9) * 14;
      const k = clamp((t - LAND) / 0.06);
      leaf.style.opacity = String(1 - k);
      leaf.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%) rotate(${dir + sway - 40}deg) scale(${1 - 0.4 * k})`;
    } else {
      leaf.style.opacity = '0';
    }
    // ikonların belirişi
    icons.forEach((I, j) => {
      const at = j === 0 ? LAND : LAND + 0.03 + (j - 1) * 0.07;
      if (!I.shown && t >= at) { I.shown = true; I.it.classList.add('on'); }
    });
    if (t >= 2.0) sub.classList.add('on');
    if (t >= 2.3) cta.classList.add('on');
    // ikon → harf dönüşümü
    if (measured && t >= MORPH_AT) {
      const n = Math.min(WORD.length, 1 + Math.floor((t - MORPH_AT) / STEP));
      if (n > shown) stepTo(n);
    }
    if (t >= HERO_DONE_AT - 0.5) axi.enter();
    if (t > HERO_DONE_AT) finished = true;
  }

  /** AXI’nin yeri: düğme ile yelpaze arası ya da başlığın sağı. */
  function placeAxi() {
    if (!S) return;
    const rr = root.getBoundingClientRect();
    const cr = cta.getBoundingClientRect();
    const hr = holder.getBoundingClientRect();
    const fanTop = S.H * 0.86 + (S.mobile ? S.cw * 0.2 : 0) - S.cw * 0.66 - 6;
    const wordW = letters.reduce((a, L) => a + L.w, 0);
    axi.place({
      ctaBottom: cr.bottom - rr.top, fanTop, midY: hr.top - rr.top + hr.height / 2,
      contentW: Math.max(wordW, sub.offsetWidth), W: S.W, mobile: S.mobile
    });
  }

  function resize(sizes) {
    S = sizes;
    measure();
    layout();
    requestAnimationFrame(placeAxi);
  }

  /** Hareketsiz mod: son hâl. */
  function skip() {
    icons.forEach((I) => { I.gone = true; I.it.classList.add('eat'); });
    for (const L of letters) L.it.classList.add('on');
    shown = WORD.length;
    sub.classList.add('on'); cta.classList.add('on');
    leaf.style.opacity = '0';
    finished = true;
    layout();
    axi.showStill();
    requestAnimationFrame(placeAxi);
  }

  /** Scroll'da başlık nav'a varmadan söner. */
  function fade(navH) {
    if (!S) return;
    const top = holder.getBoundingClientRect().top;
    const fs = S.hfs;
    const o = clamp((top - (navH + 0.55 * fs)) / (1.35 * fs));
    col.style.opacity = String(o);
    axi.setOpacity(o);
    // pusula: sayfa aşağı indikçe küçülür ve söner
    const sh = clamp(-root.getBoundingClientRect().top / (S.H * 0.9));
    bg.wrap.style.scale = String(1 - 0.5 * sh);
    bg.wrap.style.opacity = String(clamp((1 - sh) / 0.45));
    bg.setVisible(sh < 0.999);
  }

  return { root, update, resize, skip, fade, cleanup: axi.cleanup };
}
