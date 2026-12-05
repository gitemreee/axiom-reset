/**
 * İlerleme — AXIOM 2.0 (brif §7.3). Kullanıcı gelişimini görsel olarak görür:
 * 7 günlük momentum · 30 günlük istikrar · tamamlanma · 6 boyut radar ·
 * DNA ilerleme merdiveni · başlangıç → şimdi → hedef haritası · haftalık rapor.
 * Tüm değerler "uygulama içi gösterge"dir; bilimsel ölçüm iddiası yoktur.
 */
import { el, btn, icon } from '../ui/dom.js';
import { makeScene, buildTopbar } from '../app/app.js';
import { store } from '../app/store.js';
import { localDay, axDate, journeyPosition, planLength, countPracticeDays } from '../logic/journey.js';
import {
  momentum, consistency, scoreSeries, identityShift, dimensions, ladder, weeklyInsight, flagRate
} from '../logic/metrics.js';
import { lineChart, bars, ring, radar, dnaLadder } from '../ui/charts.js';
import { helix } from '../ui/visuals.js';
import { phaseName } from '../content/terms.js';
import { isPremium, openPaywall } from '../logic/premium.js';

const NOTE = 'Uygulama içi gösterge: kendi günlük işaretlerinden hesaplanır, bilimsel bir ölçüm değildir.';

function weekdayShort(iso) {
  try { return new Date(iso + 'T12:00:00').toLocaleDateString('tr-TR', { weekday: 'short' }).replace('.', ''); }
  catch { return ''; }
}

function card(title, cap) {
  const c = el('section', 'ax-card');
  const h = el('div', 'ax-card-head');
  h.append(el('h2', 'ax-h', title));
  if (cap) h.append(typeof cap === 'string' ? el('span', 'ax-cap', cap) : cap);
  c.append(h);
  return c;
}

function locked(title, text, navigate) {
  const c = el('section', 'ax-card ax-locked');
  c.append(el('span', 'ax-kicker', 'AXIOM+'), el('h2', 'ax-h', title), el('p', 'ax-body', text),
    btn('ax-link', 'AXIOM+ ile aç', () => openPaywall(navigate, 'ilerleme')));
  c.lastChild.append(icon('arrow', 16));
  return c;
}

export function progressView({ app, navigate }) {
  const { scene, body } = makeScene({ nav: true, activePath: '/ilerleme' });
  const { bar } = buildTopbar();
  scene.prepend(bar);
  app.append(scene);
  const cleanups = [];

  const stack = el('div', 'stack');
  body.append(stack);
  const head = el('header');
  head.append(el('h1', 'ax-hero', 'İlerleme'),
    el('p', 'ax-body', 'Küçük adımların zamanla nasıl birikiyor, burada görürsün.'));
  stack.append(head);

  const s = store.state;
  const a = s.axiom;
  const rise = (node) => { node.classList.add('ax-rise'); node.style.setProperty('--i', stack.children.length); return node; };

  if (!a.assessment || !a.start) {
    const c = el('section', 'ax-status');
    const hx = helix({ height: 140, intensity: 0.3 });
    cleanups.push(hx.destroy);
    const tx = el('div', 'ax-status-row');
    const inner = el('div');
    inner.append(el('div', 'ax-kicker', 'HENÜZ VERİ YOK'),
      el('h2', '', 'İlk göstergelerin ilk gününden sonra belirir.'),
      el('p', '', 'Kısa değerlendirmeyi tamamla; programın başlasın.'));
    tx.append(inner);
    c.append(hx.el, tx);
    const go = btn('btn btn-primary btn-block', 'Değerlendirmeye başla', () => navigate('/kesif'));
    stack.append(rise(c), rise(go));
    return () => cleanups.forEach((f) => f());
  }

  const today = localDay();
  const logs = a.logs || {};
  const start = a.start;
  const L = planLength(a.assessment);
  const pos = journeyPosition(start, L, today);
  const prem = isPremium();

  /* ---------- özet: tamamlanma halkası + kimlik endeksi ---------- */
  const lad = ladder(logs, start, today);
  const doneDays = lad.filter((x) => x === 'done').length;
  const completion = Math.round((doneDays / 90) * 100);
  const shift = identityShift(logs, today, start);
  const hero = el('section', 'ax-status');
  const hx = helix({ height: 120, intensity: Math.min(1, 0.3 + doneDays / 90) });
  cleanups.push(hx.destroy);
  const row = el('div', 'ax-status-row');
  const tx = el('div');
  tx.append(el('div', 'ax-kicker', pos.finished ? 'RESET 90 · TAMAMLANDI' : `GÜN ${pos.day} · ${phaseName(pos.phase)}`),
    el('h2', '', `${doneDays} gün tamamlandı`),
    el('p', '', `Toplam pratik: ${countPracticeDays(logs, start)} gün. Kimlik değişim göstergesi: ${shift}/100.`));
  row.append(ring(completion, { size: 104, stroke: 9, sub: '90 GÜN' }), tx);
  hero.append(hx.el, row);
  stack.append(rise(hero));

  /* ---------- 7 günlük momentum ---------- */
  const m = momentum(logs, today, start);
  const days7 = Array.from({ length: 7 }, (_, i) => axDate(today, i - 6));
  const mc = card('Momentum', el('span', 'ax-chip ' + m.trend, m.label));
  const big = el('div', 'ax-prog-big');
  big.append(el('b', 'ax-num', String(m.score)), el('span', 'ax-cap', '/ 100 · son 7 gün'));
  mc.append(big, lineChart(m.series, {
    labels: days7.map(weekdayShort),
    ariaLabel: `Son 7 günün momentum çizgisi. Güncel değer ${m.score}.`
  }));
  stack.append(rise(mc));

  /* ---------- 30 günlük istikrar ---------- */
  const c30 = consistency(logs, today, start, 30);
  const cc = card('İstikrar', `son ${c30.days} gün`);
  const crow = el('div', 'ax-prog-row');
  const legend = el('div', 'ax-legend');
  for (const [cls, t] of [['done', 'Tamam'], ['part', 'Kısmi'], ['zero', 'Boş']]) {
    const li = el('span');
    li.append(el('i', cls), document.createTextNode(t));
    legend.append(li);
  }
  const ctx = el('div');
  ctx.append(el('b', 'ax-num', '%' + c30.rate), el('p', 'ax-cap', `${c30.done} gün tamam`), legend);
  crow.append(ctx);
  cc.append(crow, bars(scoreSeries(logs, today, 30, start), { ariaLabel: `Son 30 gün: ${c30.done} gün tamamlandı.` }));
  stack.append(rise(cc));

  /* ---------- 6 boyut radar ---------- */
  const dims = dimensions(a.assessment.derived?.axes, logs, today, start);
  const rc = card('Altı boyut', 'başlangıç · şimdi');
  const rl = el('div', 'ax-legend');
  for (const [cls, t] of [['base', 'Başlangıç (değerlendirme)'], ['now', 'Şimdi (tahmini)']]) {
    const li = el('span');
    li.append(el('i', cls), document.createTextNode(t));
    rl.append(li);
  }
  rc.append(radar(dims, { size: 280 }), rl);
  stack.append(rise(rc));

  /* ---------- DNA ilerleme merdiveni ---------- */
  const dc = card('İlerleme sarmalı', `${doneDays}/90`);
  dc.append(el('p', 'ax-body', 'Her tamamlanan gün sarmala parlak bir basamak ekler.'), dnaLadder(lad));
  stack.append(rise(dc));

  /* ---------- başlangıç → şimdi → hedef ---------- */
  if (prem) {
    const baseAvg = Math.round(dims.reduce((t, d) => t + d.base, 0) / dims.length);
    const nowAvg = Math.round(dims.reduce((t, d) => t + d.now, 0) / dims.length);
    const target = Math.round(Math.min(100, baseAvg + (100 - baseAvg) * 0.5));
    const tc = card('Nereden nereye', '6 boyut ortalaması');
    const track = el('div', 'ax-track');
    track.setAttribute('role', 'img');
    track.setAttribute('aria-label', `Başlangıç ${baseAvg}, şimdi ${nowAvg}, 90. gün hedefi ${target}.`);
    const fill = el('div', 'ax-track-fill');
    fill.style.left = baseAvg + '%';
    fill.style.width = Math.max(0, nowAvg - baseAvg) + '%';
    track.append(fill);
    const keys = el('div', 'ax-track-keys');
    for (const [cls, v, t] of [['base', baseAvg, 'Başlangıç'], ['now', nowAvg, 'Şimdi'], ['goal', target, '90. gün hedefi']]) {
      const mk = el('div', 'ax-track-mark ' + cls);
      mk.style.left = v + '%';
      track.append(mk);
      const k = el('div', 'ax-track-key ' + cls);
      k.append(el('i'), el('b', 'ax-num', String(v)), el('small', 'ax-cap', t));
      keys.append(k);
    }
    tc.append(track, keys, el('p', 'ax-muted-note', 'Hedef, 90. gündeki yeniden ölçüm için yön gösterir; garanti değildir.'));
    stack.append(rise(tc));
  } else {
    stack.append(rise(locked('Başlangıç → şimdi → hedef', 'Altı boyuttaki ortalamanın nereden başladığını, şu an nerede olduğunu ve 90. gün hedefini tek çizgide gör.', navigate)));
  }

  /* ---------- haftalık rapor ---------- */
  if (prem) {
    const w = weeklyInsight(logs, today, start);
    const wc = card('Haftalık rapor', 'rehber mod');
    const grid = el('div', 'ax-stats');
    for (const [k, v] of [['Çekirdek adım', w.focus], ['Enerji ve öz bakım', w.energy], ['Akşam gözlemi', w.evening], ['Sabah sinyali', flagRate(logs, today, start, 'morning', 7)]]) {
      const st = el('div', 'ax-stat');
      st.append(el('span', 'ax-cap', k), el('b', 'ax-num', '%' + v), el('small', 'ax-cap', 'son 7 gün'));
      grid.append(st);
    }
    const ul = el('ul', 'ax-report');
    for (const line of w.lines) ul.append(el('li', '', line));
    wc.append(ul, grid,
      btn('ax-link', 'AXI ile bu haftayı konuş', () => navigate('/axi')));
    wc.lastChild.append(icon('arrow', 16));
    stack.append(rise(wc));
  } else {
    stack.append(rise(locked('Haftalık rapor', 'Haftanın ritmini, güçlü ve zayıf kalan adımlarını kısa cümlelerle özetler.', navigate)));
  }

  stack.append(el('p', 'ax-muted-note', NOTE));
  return () => cleanups.forEach((f) => f());
}
