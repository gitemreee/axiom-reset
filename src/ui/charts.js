/**
 * AXIOM 2.0 grafik bileşenleri — saf SVG, bağımlılıksız.
 * Hareket: çizgiler çizilerek, halkalar sweep ile, çubuklar ease-out ile gelir.
 * reduced-motion / no-fx: CSS animasyonları kapanır, son hâl doğrudan görünür.
 * Renkler CSS değişkenlerinden okunur → koyu temada da çalışır.
 */
const NS = 'http://www.w3.org/2000/svg';
let uid = 0;

function svg(w, h, cls) {
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', `0 0 ${w} ${h}`);
  s.setAttribute('class', cls);
  return s;
}
function node(tag, attrs = {}) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  return n;
}

/** İlerleme halkası. pct 0–100; içine etiket ve alt yazı. */
export function ring(pct, { size = 132, stroke = 11, label, sub, tone = 'g' } = {}) {
  const wrap = document.createElement('div');
  wrap.className = 'ax-ring';
  wrap.style.setProperty('--size', size + 'px');
  const r = (size - stroke) / 2;
  const C = 2 * Math.PI * r;
  const s = svg(size, size, 'ax-ring-svg');
  const id = 'rg' + (++uid);
  s.innerHTML = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="var(--ax-${tone}1)"/><stop offset="1" stop-color="var(--ax-${tone}2)"/></linearGradient></defs>`;
  s.append(node('circle', { cx: size / 2, cy: size / 2, r, class: 'ax-ring-track', 'stroke-width': stroke, fill: 'none' }));
  const arc = node('circle', {
    cx: size / 2, cy: size / 2, r, fill: 'none', 'stroke-width': stroke, 'stroke-linecap': 'round',
    stroke: `url(#${id})`, 'stroke-dasharray': C, transform: `rotate(-90 ${size / 2} ${size / 2})`, class: 'ax-ring-arc'
  });
  arc.style.setProperty('--c', C);
  arc.style.setProperty('--off', C * (1 - Math.max(0, Math.min(100, pct)) / 100));
  s.append(arc);
  const center = document.createElement('div');
  center.className = 'ax-ring-center';
  const v = document.createElement('b');
  v.textContent = label ?? `%${Math.round(pct)}`;
  center.append(v);
  if (sub) { const sm = document.createElement('small'); sm.textContent = sub; center.append(sm); }
  wrap.append(s, center);
  wrap.setAttribute('role', 'img');
  wrap.setAttribute('aria-label', `${sub ? sub + ': ' : ''}${label ?? '%' + Math.round(pct)}`);
  return wrap;
}

/** Çizgi grafik (0–1 değerler; null = veri yok). Kendini çizen çizgi + yumuşak alan. */
export function lineChart(values, { w = 320, h = 120, labels = [], ariaLabel = 'Çizgi grafik' } = {}) {
  const s = svg(w, h + 22, 'ax-line');
  s.setAttribute('role', 'img');
  s.setAttribute('aria-label', ariaLabel);
  const pad = 10, n = values.length;
  const x = (i) => pad + (i * (w - pad * 2)) / Math.max(1, n - 1);
  const y = (v) => pad + (1 - v) * (h - pad * 2);
  for (const g of [0, 0.5, 1]) s.append(node('line', { x1: pad, x2: w - pad, y1: y(g), y2: y(g), class: 'ax-grid' }));
  const pts = values.map((v, i) => (v === null ? null : [x(i), y(v)]));
  const segs = [];
  let cur = [];
  pts.forEach((p) => { if (p) cur.push(p); else if (cur.length) { segs.push(cur); cur = []; } });
  if (cur.length) segs.push(cur);
  const id = 'la' + (++uid);
  s.insertAdjacentHTML('afterbegin', `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="var(--ax-g2)" stop-opacity=".28"/><stop offset="1" stop-color="var(--ax-g2)" stop-opacity="0"/></linearGradient></defs>`);
  for (const sg of segs) {
    const d = sg.map((p, i) => {
      if (i === 0) return `M${p[0]} ${p[1]}`;
      const [px, py] = sg[i - 1];
      const cx = (px + p[0]) / 2;
      return `C${cx} ${py} ${cx} ${p[1]} ${p[0]} ${p[1]}`;
    }).join(' ');
    if (sg.length > 1) {
      s.append(node('path', { d: `${d} L${sg[sg.length - 1][0]} ${h - pad} L${sg[0][0]} ${h - pad} Z`, fill: `url(#${id})`, class: 'ax-area' }));
    }
    s.append(node('path', { d, class: 'ax-stroke', pathLength: 1 }));
  }
  pts.forEach((p, i) => {
    if (p) s.append(node('circle', { cx: p[0], cy: p[1], r: i === n - 1 ? 4.5 : 3, class: 'ax-dot' + (i === n - 1 ? ' last' : '') }));
  });
  labels.forEach((t, i) => {
    const tx = node('text', { x: x(i), y: h + 16, class: 'ax-axis', 'text-anchor': 'middle' });
    tx.textContent = t;
    s.append(tx);
  });
  return s;
}

/** Çubuklar (0–1; null = başlamadan önce). 30 günlük istikrar için. */
export function bars(values, { w = 320, h = 90, ariaLabel = 'Çubuk grafik' } = {}) {
  const s = svg(w, h, 'ax-bars');
  s.setAttribute('role', 'img');
  s.setAttribute('aria-label', ariaLabel);
  const n = values.length, gap = 3;
  const bw = (w - gap * (n - 1)) / n;
  values.forEach((v, i) => {
    const bh = v === null ? 3 : Math.max(4, v * (h - 6));
    const r = node('rect', {
      x: i * (bw + gap), y: h - bh, width: bw, height: bh, rx: Math.min(3, bw / 2),
      class: 'ax-bar ' + (v === null ? 'none' : v >= 1 ? 'done' : v > 0 ? 'part' : 'zero')
    });
    r.style.setProperty('--i', i);
    s.append(r);
  });
  return s;
}

/** Altı boyutlu radar: başlangıç (kesik çizgi) ve şimdi (dolgu). */
export function radar(dims, { size = 260 } = {}) {
  const s = svg(size, size, 'ax-radar');
  s.setAttribute('role', 'img');
  s.setAttribute('aria-label', 'Altı boyut: ' + dims.map((d) => `${d.label} ${d.now}`).join(', '));
  const c = size / 2, R = size / 2 - 38, n = dims.length;
  const pt = (i, v) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return [c + Math.cos(a) * R * v, c + Math.sin(a) * R * v];
  };
  for (const g of [0.33, 0.66, 1]) {
    s.append(node('polygon', { points: dims.map((_, i) => pt(i, g).join(',')).join(' '), class: 'ax-radar-grid' }));
  }
  dims.forEach((_, i) => { const [x, y] = pt(i, 1); s.append(node('line', { x1: c, y1: c, x2: x, y2: y, class: 'ax-radar-grid' })); });
  s.append(node('polygon', { points: dims.map((d, i) => pt(i, d.base / 100).join(',')).join(' '), class: 'ax-radar-base' }));
  const now = node('polygon', { points: dims.map((d, i) => pt(i, d.now / 100).join(',')).join(' '), class: 'ax-radar-now' });
  now.style.transformOrigin = `${c}px ${c}px`;
  s.append(now);
  dims.forEach((d, i) => {
    const [x, y] = pt(i, 1.2);
    const t = node('text', { x, y, class: 'ax-radar-label', 'text-anchor': 'middle', 'dominant-baseline': 'middle' });
    t.textContent = d.label;
    s.append(t);
  });
  return s;
}

/**
 * DNA ilerleme merdiveni: 3 sarmal sıra × 30 gün. Tamamlanan gün = parlayan basamak.
 * İplikler, ilerledikçe daha görünür olur.
 */
export function dnaLadder(states, { w = 340 } = {}) {
  const rowH = 46, rows = 3, per = 30;
  const s = svg(w, rows * rowH + 6, 'ax-dna');
  const done = states.filter((x) => x === 'done').length;
  s.setAttribute('role', 'img');
  s.setAttribute('aria-label', `DNA ilerleme merdiveni: 90 günün ${done} günü tamamlandı.`);
  s.style.setProperty('--glow', String(0.25 + 0.75 * (done / 90)));
  const padX = 8, step = (w - padX * 2) / (per - 1);
  for (let r = 0; r < rows; r++) {
    const cy = 3 + r * rowH + rowH / 2, amp = rowH * 0.34;
    const yA = (i) => cy + Math.sin(i * 0.42 + r) * amp;
    const yB = (i) => cy - Math.sin(i * 0.42 + r) * amp;
    let dA = '', dB = '';
    for (let i = 0; i < per; i++) {
      const x = padX + i * step;
      dA += (i ? ' L' : 'M') + x.toFixed(1) + ' ' + yA(i).toFixed(1);
      dB += (i ? ' L' : 'M') + x.toFixed(1) + ' ' + yB(i).toFixed(1);
    }
    s.append(node('path', { d: dA, class: 'ax-dna-strand' }), node('path', { d: dB, class: 'ax-dna-strand b' }));
    for (let i = 0; i < per; i++) {
      const idx = r * per + i, st = states[idx] || 'future';
      const x = padX + i * step;
      const ln = node('line', { x1: x, x2: x, y1: yA(i), y2: yB(i), class: 'ax-rung ' + st });
      ln.style.setProperty('--i', idx);
      s.append(ln);
      if (st === 'done' || st === 'today') {
        s.append(node('circle', { cx: x, cy: yA(i), r: st === 'today' ? 3.2 : 2.2, class: 'ax-node ' + st }),
          node('circle', { cx: x, cy: yB(i), r: st === 'today' ? 3.2 : 2.2, class: 'ax-node ' + st }));
      }
    }
  }
  return s;
}

/**
 * Dönüşüm yolculuğu: soldaki düşük enerjili noktadan sağdaki parlak düğüme akan çizgi.
 * milestones: [{day, label}], progress 0–1.
 */
export function journeyPath(progress, milestones, { w = 340, h = 110 } = {}) {
  const s = svg(w, h, 'ax-journey');
  s.setAttribute('role', 'img');
  s.setAttribute('aria-label', `Dönüşüm yolculuğu: %${Math.round(progress * 100)} tamamlandı.`);
  const x0 = 16, x1 = w - 18, yLow = h - 30, yHigh = 26;
  const d = `M${x0} ${yLow} C ${w * 0.35} ${yLow}, ${w * 0.55} ${yHigh + 34}, ${x1} ${yHigh}`;
  s.append(node('path', { d, class: 'ax-jr-ghost' }));
  const lit = node('path', { d, class: 'ax-jr-lit', pathLength: 1 });
  lit.style.setProperty('--p', String(Math.max(0.015, Math.min(1, progress))));
  s.append(lit);
  const probe = node('path', { d });
  // Düğümleri eğri üzerine yerleştirmek için yolu geçici olarak ölçeriz.
  probe.setAttribute('visibility', 'hidden');
  s.append(probe);
  requestAnimationFrame(() => {
    let len = 0;
    try { len = probe.getTotalLength(); } catch { len = 0; }
    if (!len) return;
    for (const m of milestones) {
      const t = m.day / 90;
      const p = probe.getPointAtLength(len * t);
      const reached = progress >= t - 1e-6;
      const g = node('g', { class: 'ax-jr-node' + (reached ? ' on' : '') + (m.final ? ' final' : '') });
      g.append(node('circle', { cx: p.x, cy: p.y, r: m.final ? 9 : 5.5, class: 'ax-jr-halo' }),
        node('circle', { cx: p.x, cy: p.y, r: m.final ? 5 : 3.4, class: 'ax-jr-core' }));
      const tx = node('text', { x: p.x, y: p.y + (m.final ? -16 : 20), 'text-anchor': m.final ? 'end' : 'middle', class: 'ax-jr-label' });
      tx.textContent = m.label;
      g.append(tx);
      s.append(g);
    }
    const here = probe.getPointAtLength(len * Math.max(0.015, Math.min(1, progress)));
    s.append(node('circle', { cx: here.x, cy: here.y, r: 7, class: 'ax-jr-you-halo' }),
      node('circle', { cx: here.x, cy: here.y, r: 4, class: 'ax-jr-you' }));
    probe.remove();
  });
  return s;
}
