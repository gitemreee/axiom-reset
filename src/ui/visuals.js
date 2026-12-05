/**
 * AXIOM 2.0 görsel metaforları — soyut, sakin, teknolojik (klinik/çocuksu değil).
 *  - helix(): nefes alan yarı saydam DNA heliksi + yukarı akan ışık parçacıkları (canvas)
 *  - neural(): beyin silüetinde hafif nabız atan nöral düğüm ağı (SVG + CSS)
 * Ekran dışındayken çizim durur; reduced-motion / no-fx'te tek kare çizilir.
 */
const reduced = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches || !!document.body.dataset.noFx;

function cssVar(name, fallback) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

/**
 * DNA heliksi. opts.intensity 0–1: ilerleme arttıkça daha parlak/dolu.
 * Dönüş: { el, destroy }
 */
export function helix({ height = 180, intensity = 0.5, label = 'Soyut DNA sarmalı — sembolik görsel' } = {}) {
  const wrap = document.createElement('div');
  wrap.className = 'ax-helix';
  wrap.style.height = height + 'px';
  const cv = document.createElement('canvas');
  cv.setAttribute('role', 'img');
  cv.setAttribute('aria-label', label);
  wrap.append(cv);

  let raf = 0, visible = true, t0 = performance.now();
  const parts = Array.from({ length: 22 }, () => ({ x: Math.random(), y: Math.random(), s: 0.15 + Math.random() * 0.5, r: 0.6 + Math.random() * 1.4 }));
  const strong = cssVar('--ax-g2', '#3E9B6A');
  const soft = cssVar('--ax-mint', '#7ED6C1');

  function draw(now) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = wrap.clientWidth || 300, h = height;
    if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px'; }
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const t = (now - t0) / 1000;
    const breath = 1 + Math.sin(t * 0.8) * 0.06;
    const amp = h * 0.28 * breath, cy = h / 2, k = (Math.PI * 2) / (w * 0.55), phase = t * 0.55;
    const rungs = 34;
    for (let i = 0; i <= rungs; i++) {
      const x = (i / rungs) * w;
      const a = Math.sin(x * k + phase), b = Math.sin(x * k + phase + Math.PI);
      const depth = (Math.cos(x * k + phase) + 1) / 2;
      ctx.strokeStyle = soft;
      ctx.globalAlpha = (0.10 + depth * 0.25) * (0.5 + intensity * 0.5);
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(x, cy + a * amp); ctx.lineTo(x, cy + b * amp); ctx.stroke();
    }
    for (const [off, col, wd] of [[0, strong, 2.4], [Math.PI, soft, 1.8]]) {
      ctx.beginPath();
      for (let x = 0; x <= w; x += 4) {
        const y = cy + Math.sin(x * k + phase + off) * amp;
        x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.strokeStyle = col; ctx.lineWidth = wd; ctx.globalAlpha = 0.55 + intensity * 0.4;
      ctx.shadowColor = col; ctx.shadowBlur = 8 * intensity;
      ctx.stroke(); ctx.shadowBlur = 0;
    }
    for (const p of parts) {
      const y = ((p.y - (t * p.s * 0.08)) % 1 + 1) % 1;
      ctx.globalAlpha = 0.25 + 0.5 * Math.sin(y * Math.PI) * intensity;
      ctx.fillStyle = soft;
      ctx.beginPath(); ctx.arc(p.x * w, y * h, p.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function loop(now) {
    if (visible) draw(now);
    raf = requestAnimationFrame(loop);
  }
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
  requestAnimationFrame(() => {
    if (reduced()) { draw(t0 + 1200); return; }
    io.observe(wrap);
    raf = requestAnimationFrame(loop);
  });
  return { el: wrap, destroy() { cancelAnimationFrame(raf); io.disconnect(); } };
}

/* Beyin silüetine yerleşen düğümler (100×80 ızgara) ve bağlantıları. */
const BRAIN = [
  [22, 40], [28, 26], [40, 17], [54, 14], [68, 18], [79, 28], [84, 42], [78, 55], [66, 62], [52, 64], [38, 62], [27, 54],
  [40, 32], [54, 28], [67, 33], [47, 45], [61, 47], [34, 46], [72, 45]
];
const LINKS = [
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 0],
  [1, 12], [2, 12], [12, 13], [3, 13], [13, 14], [4, 14], [5, 14], [12, 15], [13, 15], [13, 16], [14, 16],
  [15, 16], [15, 17], [17, 11], [17, 0], [16, 18], [18, 6], [18, 7], [15, 9], [16, 8], [17, 10]
];

/** Nöral ağ. glow() çağrısı kısa bir ağ parlaması üretir (AI içgörüsü sonrası). */
export function neural({ size = 120, label = 'Nöral ağ — sembolik görsel' } = {}) {
  const NS = 'http://www.w3.org/2000/svg';
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', '0 0 100 80');
  s.setAttribute('class', 'ax-neural');
  s.setAttribute('role', 'img');
  s.setAttribute('aria-label', label);
  s.style.width = size + 'px';
  for (const [a, b] of LINKS) {
    const l = document.createElementNS(NS, 'line');
    l.setAttribute('x1', BRAIN[a][0]); l.setAttribute('y1', BRAIN[a][1]);
    l.setAttribute('x2', BRAIN[b][0]); l.setAttribute('y2', BRAIN[b][1]);
    l.setAttribute('class', 'ax-nl');
    s.append(l);
  }
  BRAIN.forEach(([x, y], i) => {
    const c = document.createElementNS(NS, 'circle');
    c.setAttribute('cx', x); c.setAttribute('cy', y);
    c.setAttribute('r', i >= 12 ? 2.4 : 1.9);
    c.setAttribute('class', 'ax-nn');
    c.style.setProperty('--i', i);
    s.append(c);
  });
  return {
    el: s,
    glow() {
      s.classList.remove('glow');
      void s.getBoundingClientRect();
      s.classList.add('glow');
      setTimeout(() => s.classList.remove('glow'), 1400);
    }
  };
}
