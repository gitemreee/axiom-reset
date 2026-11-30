/**
 * 90 Günde Kendini Değiştir — program ekranı.
 * Plan yoksa: kapaklı giriş ekranı (ne kazanırsın + fazlar + Başla → değerlendirme).
 * Plan varsa: ilerleme kahramanı, gün şeridi, faz yolu, kilometre taşları, kısayollar.
 */
import { el, btn, icon } from '../ui/dom.js';
import { makeScene, buildTopbar } from '../app/app.js';
import { store } from '../app/store.js';
import { IMG, avatarEl, characterSrc } from '../ui/character.js';
import { localDay, axDay, axDate, phaseFor, dayStatus, countPracticeDays } from '../logic/journey.js';
import { AXI_PROFILES } from '../logic/questions.js';

const PHASES = [
  ['bosalt', 'Boşalt', 'Yer aç: her gün tek bir fazlalığı çıkar.'],
  ['kodla', 'Kodla', 'Tek yeni alışkanlık, her gün aynı anda.'],
  ['sabitle', 'Sabitle', 'Zor haftalarda da sürdür; 90. gün yeniden ölç.']
];

export function program90View({ app, navigate }) {
  const { scene, body } = makeScene({ nav: true, activePath: '/program90' });
  const { bar } = buildTopbar();
  scene.prepend(bar);
  app.append(scene);
  const stack = el('div', 'stack');
  body.append(stack);

  const a = store.state.axiom;

  /* Kahraman kapak */
  const hero = el('div', 'prog-hero');
  const im = document.createElement('img'); im.src = IMG.cover90; im.alt = '';
  const ch = document.createElement('img'); ch.src = characterSrc(); ch.alt = ''; ch.className = 'prog-hero-char';
  hero.append(im, ch);
  const heroText = el('div', 'prog-hero-text');
  heroText.append(el('span', 'prog-badge', '90 GÜN'), el('h1', '', '90 Günde Kendini Değiştir'));
  hero.append(heroText);
  stack.append(hero);

  if (!a.assessment) {
    stack.append(el('p', 'lead', 'Önce yaşam kodunu çıkarıyoruz, sonra AXI cevaplarından sana özel 90 günlük eylem planını kuruyor. Her gün ne yapacağını burada görürsün.'));
    const gains = el('article', 'card');
    gains.append(el('div', 'eyebrow', 'BU PROGRAMDA'));
    for (const [ic, t, d] of [
      ['compass', 'Yaşam kodun', 'Kısa tanışma + 31 soru · ~8 dk'],
      ['map', 'Kişisel 90 günlük plan', 'Tarihli eksiltme listesi, çekirdek eylem, B planı'],
      ['sun', 'Gün gün program', 'Sabah · gün içi · akşam; 2 madde yeter'],
      ['data', 'PDF belgesi', 'Planını indir, yazdır, sakla']
    ]) {
      const row = el('div', 'gain-row');
      const ib = el('span', 'ic'); ib.append(icon(ic));
      const tx = el('div'); tx.append(el('strong', '', t), el('small', '', d));
      row.append(ib, tx);
      gains.append(row);
    }
    stack.append(gains, phaseCard(null, 21));
    const cta = btn('btn block', 'Programı başlat', () => navigate('/kesif'));
    stack.append(cta, el('p', 'small muted center', 'Bir program, garanti değil. Gün kaçırmak hiçbir şeyi sıfırlamaz.'));
    return null;
  }

  /* Aktif program */
  const L = a.assessment.L || 21;
  const day = a.start ? Math.min(axDay(a.start, localDay()), 90) : 1;
  const ph = phaseFor(day, L);
  const total = countPracticeDays(a.logs, a.start);
  const prof = AXI_PROFILES[a.assessment.derived.profile];

  const prog = el('article', 'card prog-status');
  const left = el('div');
  left.append(el('div', 'eyebrow', 'İLERLEMEN'), el('h2', '', `Gün ${day} / 90`),
    el('p', 'small muted', `${({ bosalt: 'Boşalt', kodla: 'Kodla', sabitle: 'Sabitle', tamam: 'Tamamlandı', sifir: 'Sıfır noktası' })[ph]} fazı · Toplam pratik ${total} gün`));
  const barEl = el('div', 'prog-bar big');
  const fill = el('i'); fill.style.width = Math.max(3, Math.round(day / 90 * 100)) + '%';
  barEl.append(fill);
  left.append(barEl);
  prog.append(avatarEl(56), left);
  stack.append(prog);

  /* Gün şeridi */
  const strip = el('div', 'day-strip');
  strip.tabIndex = 0;
  strip.setAttribute('role', 'region');
  strip.setAttribute('aria-label', '90 günlük takvim şeridi');
  let cur = null;
  for (let i = 1; i <= 90; i++) {
    const date = axDate(a.start || localDay(), i - 1);
    const log = a.logs[date];
    const st = log ? dayStatus(log) : 'none';
    const chip = el('div', 'day-chip' + (st === 'done' ? ' done' : st === 'partial' ? ' partial' : '') +
      (i === day ? ' current' : i > day ? ' future' : ''));
    chip.append(el('span', '', 'Gün'), el('b', '', String(i)), el('span', 'dot', '✓'));
    strip.append(chip);
    if (i === day) cur = chip;
  }
  stack.append(strip);
  if (cur) setTimeout(() => {
    strip.scrollLeft = cur.offsetLeft - strip.clientWidth / 2 + cur.clientWidth / 2;
  }, 60);

  /* Kısayollar */
  const tiles = el('div', 'tiles');
  for (const [t, s, ic, bg, fn] of [
    ['Bugünün programı', 'Sabah · gün · akşam', 'sun', 'var(--g-100)', () => navigate('/bugun')],
    ['Planım + PDF', 'Belge, indir, yazdır', 'map', 'var(--o-100)', () => navigate('/plan')],
    ['Takvim & notlar', '90 gün, haftalık rota', 'data', 'var(--g-100)', () => navigate('/yolculuk')],
    ['Yaşam kodum', prof?.name || 'Sonuç ve harita', 'compass', 'var(--o-100)', () => navigate('/kesif')]
  ]) {
    const tile = btn('tile', '', fn);
    const ib = el('span', 'ic'); ib.style.setProperty('--t', bg); ib.append(icon(ic));
    const tx = el('span'); tx.append(el('strong', '', t), el('small', '', s));
    tile.append(ib, tx);
    tiles.append(tile);
  }
  stack.append(tiles, phaseCard(ph, L));
  return null;
}

function phaseCard(active, L) {
  const c = el('article', 'card');
  c.append(el('div', 'eyebrow', 'ÜÇ FAZ'));
  const ranges = { bosalt: `Gün 1–${L}`, kodla: `Gün ${L + 1}–63`, sabitle: 'Gün 64–90' };
  for (const [k, name, d] of PHASES) {
    const row = el('div', 'phase-row' + (active === k ? ' active' : ''));
    row.append(el('span', 'phase-dot'));
    const tx = el('div');
    tx.append(el('strong', '', `${name} · ${ranges[k]}`), el('small', '', d));
    row.append(tx);
    c.append(row);
  }
  return c;
}
