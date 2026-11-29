/**
 * Bugün — premium pano: selamlama, ilerleme halkası, gün şeridi (1–90),
 * hızlı eylemler, haftalık aktivite ve Sabah/Gün/Akşam program zaman çizelgesi.
 * Tüm içerik kişisel 90 günlük plandan beslenir.
 */
import { el, btn, icon, toast, setInputValue } from '../ui/dom.js';
import { makeScene, buildTopbar } from '../app/app.js';
import { store } from '../app/store.js';
import { localDay, axDay, axDate, phaseFor, dayStatus, countPracticeDays } from '../logic/journey.js';
import { RETURN_COPY } from '../content/strings.js';
import { day21 } from '../content/protocol21.js';
import { buildPlan90 } from '../logic/plan90.js';

function todayLog(s) {
  const d = localDay();
  return s.axiom.logs[d] || (s.axiom.logs[d] = {});
}

const FLAGS = ['morning', 'subtract', 'core', 'care', 'evening', 'evidence'];

export function todayView({ app, navigate }) {
  const { scene, body } = makeScene({ nav: true, activePath: '/bugun' });
  const { bar, actions } = buildTopbar();
  scene.prepend(bar);
  app.append(scene);
  actions.append(btn('btn quiet', 'Veri', () => navigate('/veri')));

  const s0 = store.state;
  let plan = null;
  try {
    if (s0.axiom.assessment) {
      plan = buildPlan90({
        name: s0.axiom.name || '', answers: s0.axiom.answers, assessment: s0.axiom.assessment,
        profil: s0.axiom.profil || {}, degisim: s0.axiom.degisim || [], motivasyon: s0.axiom.motivasyon || {},
        startDate: s0.axiom.start || localDay()
      });
    }
  } catch { plan = null; }
  const L = s0.axiom.assessment?.L || 21;
  const planDay = s0.axiom.start ? Math.min(axDay(s0.axiom.start, localDay()), 90) : 0;

  const away = store.daysAway();
  store.markSeen();

  const stack = el('div', 'stack');
  body.append(stack);

  /* Selamlama */
  const greet = el('div', 'greet-row');
  const gl = el('div');
  const name = s0.axiom.name;
  const hour = new Date().getHours();
  const hello = hour < 6 ? 'İyi geceler' : hour < 12 ? 'Günaydın' : hour < 18 ? 'Merhaba' : 'İyi akşamlar';
  gl.append(el('h1', '', `${hello}${name ? ', ' + name : ''} 👋`));
  const phName = planDay
    ? ({ bosalt: 'Boşalt', kodla: 'Kodla', sabitle: 'Sabitle', tamam: 'Tamamlandı', sifir: 'Sıfır noktası' }[phaseFor(planDay, L)] || '')
    : '';
  gl.append(el('div', 'sub', new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' }) +
    (planDay ? ` · Gün ${planDay}/90 · ${phName}` : '')));
  greet.append(gl);
  stack.append(greet);

  /* Dönüş karşılaması */
  if (away >= 1) {
    const line = el('div', 'card dim');
    line.append(el('p', 'small', away === 1 ? RETURN_COPY.oneDay : away <= 7 ? RETURN_COPY.fewDays(away) : RETURN_COPY.long));
    stack.append(line);
  }

  /* Plan yoksa CTA */
  if (!plan) {
    const c = el('article', 'card');
    c.append(el('h3', '', '90 günlük planını oluştur'),
      el('p', 'small muted', 'Kısa tanışma + 31 soru (~8 dk). AXI cevaplarından sana özel eylem planını çıkarır; gün gün burada takip edersin.'));
    const b = btn('btn', 'Başla', () => navigate('/kesif'));
    b.style.marginTop = '12px';
    c.append(b);
    stack.append(c);
  }

  /* İlerleme halkası */
  const ringCard = el('article', 'card ring-card');
  stack.append(ringCard);

  /* Gün şeridi */
  const strip = el('div', 'day-strip');
  stack.append(strip);

  /* Hızlı eylemler */
  const tiles = el('div', 'tiles');
  const tileDefs = [
    ['Azalt', 'Stres, endişe, dağınıklık…', 'wind', '#e8f3ee', () => navigate('/azalt')],
    ['21 Gün', 'Kendini değiştirme protokolü', 'spark', '#efeafc', () => navigate('/protokol')],
    ['Planım', 'Belge + PDF çıktısı', 'map', '#fdf0e4', () => navigate('/plan')],
    ['Yolculuk', '90 gün takvimi ve notlar', 'data', '#e9f0fb', () => navigate('/yolculuk')]
  ];
  for (const [t, sub, ic, bg, fn] of tileDefs) {
    const tile = btn('tile', '', fn);
    const icBox = el('span', 'ic'); icBox.style.setProperty('--t', bg); icBox.append(icon(ic));
    const tx = el('span'); tx.append(el('strong', '', t), el('small', '', sub));
    tile.append(icBox, tx);
    tiles.append(tile);
  }
  stack.append(tiles);

  /* Haftalık aktivite */
  const weekCard = el('article', 'card');
  weekCard.append(el('div', 'eyebrow', 'BU HAFTA'));
  const weekWrap = el('div', 'week-bars');
  weekCard.append(weekWrap);
  stack.append(weekCard);

  /* Program zaman çizelgesi */
  const prog = el('article', 'card');
  const progHead = el('div', 'card-head');
  progHead.append(el('h2', '', 'Günün programı'), el('span', 'pill', '2 madde yeter'));
  prog.append(progHead);
  const tl = el('div', 'timeline');
  prog.append(tl);
  stack.append(prog);

  /* Protokol köprüsü */
  const protoCard = el('div');
  stack.append(protoCard);

  const todaySub = plan?.subtractions?.find(x => x.day === planDay)?.text
    || plan?.subtractions?.[0]?.text || s0.axiom.release || '';
  const coreFull = plan?.core?.actionFull || (s0.fields.daily || '').split('\n').filter(Boolean)[0] || 'Sana ait küçük bir eylem';
  const coreMini = plan?.core?.actionMini || '2 dakikalık en küçük hali';
  const donanim = plan?.core?.donanim?.options || [];

  function cardRow(parent, key, tag, req, title, desc, minutes, extra) {
    const log = todayLog(store.state);
    const row = el('div', 'tl-card');
    row.dataset.done = !!log[key];
    const check = btn('daily-check', '✓', () => toggle(key), {
      'aria-pressed': String(!!log[key]),
      'aria-label': title + (log[key] ? ' — yapıldı' : '')
    });
    const grow = el('div', 'grow');
    const tags = el('div', 'tags');
    tags.append(el('span', 'tl-tag', tag));
    if (minutes) tags.append(el('span', 'tl-tag', minutes + ' dk'));
    if (req) tags.append(el('span', 'tl-tag req', 'Zorunlu'));
    grow.append(tags, el('strong', '', title), el('small', '', desc));
    if (extra) grow.append(extra);
    row.append(check, grow);
    parent.append(row);
  }

  const note = el('textarea');
  note.rows = 2; note.maxLength = 2000;
  note.placeholder = 'Tek satır: bugün seni en çok yoran şey…';
  note.style.marginTop = '8px';
  note.addEventListener('input', () => {
    store.update((st) => {
      const log = todayLog(st);
      log.note = note.value.slice(0, 2000);
      if (!log.note) log.evening = false;
    }, 'today-note');
  });

  function renderTimeline() {
    tl.replaceChildren();
    const secM = el('div', 'tl-section'); secM.append(el('div', 'eyebrow', 'SABAH'));
    tl.append(secM);
    cardRow(tl, 'morning', 'Sinyal', false, 'Sabah Sinyali',
      plan ? `Üç satır: yönün, seni durdurabilecek şey, B planın. Yönün: ${store.state.axiom.goal || plan.cover?.name || ''}` : 'Güne tek bir niyetle bak.', 2);
    cardRow(tl, 'subtract', 'Eksilt', false, 'Günün Eksiltmesi',
      todaySub || 'Bugün hangi yükü biraz azaltacaksın?', 3);

    const secG = el('div', 'tl-section'); secG.append(el('div', 'eyebrow', 'GÜN İÇİ'));
    tl.append(secG);
    const miniBtn = !todayLog(store.state).core ? btn('btn quiet', `2 dk hali yeter: ${coreMini} — yaptım`, () => {
      store.update((st) => { const l = todayLog(st); l.core = true; l.mini = true; }, 'today');
      toast('Yaptın. Bu sayılır.');
      refresh();
    }) : null;
    if (miniBtn) miniBtn.style.cssText = 'padding:6px 0 0;min-height:0;font-size:12.5px;color:var(--violet-deep)';
    cardRow(tl, 'core', 'Çekirdek', true, 'Çekirdek Eylem', coreFull, plan?.core?.coreMinutes || 2, miniBtn);
    cardRow(tl, 'care', 'Donanım', false, 'Donanım Dozu',
      donanim.length ? 'Birini seç: ' + donanim.join(' / ') : 'Küçük bir iyilik: su, yürüyüş, mola.', 10);

    const secA = el('div', 'tl-section'); secA.append(el('div', 'eyebrow', 'AKŞAM'));
    tl.append(secA);
    cardRow(tl, 'evening', 'Gözlem', true, 'Akşam Gözlemi', 'Tek satır yaz; kutu notla birlikte işaretlenir.', 2, note);
    cardRow(tl, 'evidence', 'Kanıt', false, 'Kanıt Satırı',
      'İsteğe bağlı, geçmiş zamanla: "Bugün … yapan biri oldum."', 1);

    const foot = el('div', 'row between');
    foot.style.marginTop = '14px';
    const total = countPracticeDays(store.state.axiom.logs, store.state.axiom.start);
    foot.append(el('span', 'small muted', `Toplam pratik günü: ${total} — hiç azalmaz`),
      btn('btn sage small-btn', 'Bugünü kaydet', completeDay));
    tl.append(foot);
  }

  function toggle(key) {
    const log = todayLog(store.state);
    if (key === 'evening' && !log.evening && !(log.note || '').trim()) {
      toast('Akşam gözlemi için bir cümle yaz — sonra işaretlenebilir.');
      note.focus();
      return;
    }
    store.update((st) => { const l = todayLog(st); l[key] = !l[key]; }, 'today');
    refresh();
  }

  function completeDay() {
    const log = todayLog(store.state);
    if (!log.core) { toast('Önce çekirdek eylemi işaretle — 2 dakikalık hali de sayılır.'); return; }
    if (!(log.note || '').trim()) { toast('Tek cümlelik bir akşam gözlemi yeter.'); note.focus(); return; }
    store.update((st) => { todayLog(st).evening = true; }, 'today');
    toast('Bugünün kaydedildi. Yarın görüşürüz. 🌱');
    refresh();
  }

  function renderRing() {
    const log = todayLog(store.state);
    const done = FLAGS.filter(k => log[k]).length;
    const pct = Math.round((done / FLAGS.length) * 100);
    ringCard.replaceChildren();
    const box = el('div', 'ringbox');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 104 104');
    svg.setAttribute('width', '104'); svg.setAttribute('height', '104');
    const mk = (cls, dash) => {
      const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      c.setAttribute('cx', '52'); c.setAttribute('cy', '52'); c.setAttribute('r', '44');
      c.setAttribute('fill', 'none'); c.setAttribute('stroke-width', '10');
      c.setAttribute('stroke-linecap', 'round');
      if (cls === 'track') c.setAttribute('stroke', '#e9e4f5');
      else {
        c.setAttribute('stroke', 'url(#rg)');
        const C = 2 * Math.PI * 44;
        c.setAttribute('stroke-dasharray', String(C));
        c.setAttribute('stroke-dashoffset', String(C * (1 - pct / 100)));
        c.style.transition = 'stroke-dashoffset .6s cubic-bezier(.22,.9,.3,1)';
      }
      return c;
    };
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    defs.innerHTML = '<linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8b7cf4"/><stop offset="1" stop-color="#6fae8f"/></linearGradient>';
    svg.append(defs, mk('track'), mk('fill'));
    box.append(svg, el('div', 'val', '%' + pct));
    const stats = el('div', 'ring-stats');
    const total = countPracticeDays(store.state.axiom.logs, store.state.axiom.start);
    const items = [
      [`Bugün ${done} / ${FLAGS.length} madde`, '#8b7cf4'],
      [`Toplam pratik: ${total} gün`, '#6fae8f'],
      [planDay ? `Gün ${planDay} / 90 · ${phName}` : 'Yolculuk başlamadı', '#d9a05f']
    ];
    for (const [txt, col] of items) {
      const r = el('div', 'rs');
      const dot = el('i'); dot.style.background = col;
      r.append(dot, el('b', '', txt));
      stats.append(r);
    }
    ringCard.append(box, stats);
  }

  function renderStrip() {
    strip.replaceChildren();
    if (!store.state.axiom.start) { strip.hidden = true; return; }
    strip.hidden = false;
    const start = store.state.axiom.start;
    let currentChip = null;
    for (let i = 1; i <= 90; i++) {
      const date = axDate(start, i - 1);
      const log = store.state.axiom.logs[date];
      const st = log ? dayStatus(log) : 'none';
      const chip = el('div', 'day-chip' +
        (st === 'done' ? ' done' : st === 'partial' ? ' partial' : '') +
        (i === planDay ? ' current' : i > planDay ? ' future' : ''));
      chip.append(el('span', '', 'Gün'), el('b', '', String(i)), el('span', 'dot', '✓'));
      chip.title = date;
      strip.append(chip);
      if (i === planDay) currentChip = chip;
    }
    if (currentChip) setTimeout(() => currentChip.scrollIntoView({ inline: 'center', block: 'nearest' }), 50);
  }

  function renderWeek() {
    weekWrap.replaceChildren();
    const names = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
    const now = new Date();
    const dow = (now.getDay() + 6) % 7; // Pzt=0
    for (let i = 0; i < 7; i++) {
      const d = new Date(now); d.setDate(now.getDate() - dow + i);
      const iso = localDay(d);
      const log = store.state.axiom.logs[iso];
      const st = log ? dayStatus(log) : 'none';
      const wb = el('div', 'wb');
      const bar = el('div', 'bar' + (st === 'done' ? ' done' : st === 'partial' ? ' partial' : ''));
      bar.style.height = st === 'done' ? '52px' : st === 'partial' ? '32px' : '10px';
      wb.append(bar, el('span', '', names[i]));
      weekWrap.append(wb);
    }
  }

  function renderProto() {
    protoCard.replaceChildren();
    const p = store.state.protocol21;
    if (p?.startedAt) {
      const d21 = axDay(p.startedAt, localDay());
      if (d21 >= 1 && d21 <= 21) {
        const d = day21(d21);
        if (d) {
          const c = btn('tile', '', () => navigate('/protokol'));
          c.style.width = '100%';
          const icBox = el('span', 'ic'); icBox.style.setProperty('--t', '#efeafc'); icBox.append(icon('spark'));
          const tx = el('span'); tx.append(el('strong', '', `Protokol · Gün ${d21}/21`), el('small', '', d.q));
          c.append(icBox, tx);
          protoCard.append(c);
        }
      }
    }
  }

  function refresh() {
    const log = todayLog(store.state);
    setInputValue(note, log.note || '');
    renderRing(); renderStrip(); renderWeek(); renderTimeline(); renderProto();
  }

  refresh();
  const unsub = store.subscribe((scope) => { if (scope === 'sync' || scope === 'day') refresh(); });
  return () => unsub();
}
