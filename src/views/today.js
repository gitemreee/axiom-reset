/**
 * Bugün — AXIOM 2.0 panosu (brif §7.1).
 * Hiyerarşi: karşılama → durum (halka + gün + momentum) → dönüşüm yolculuğu →
 * günün ana odağı → AXI içgörüsü → mini istatistikler → günün tam check-in'i.
 * Program başlamadıysa: karşılama + iki program + 21 gün köprüsü.
 * Kayıt mantığı (bayraklar, akşam gözlemi, toplam pratik) önceki sürümle aynıdır.
 */
import { el, btn, icon, toast, setInputValue } from '../ui/dom.js';
import { makeScene, buildTopbar } from '../app/app.js';
import { store } from '../app/store.js';
import { localDay, axDay, countPracticeDays, journeyPosition } from '../logic/journey.js';
import { momentum, consistency, flagRate, weeklyInsight } from '../logic/metrics.js';
import { relabelDeep, phaseName, PHASE, CARE_NAME } from '../content/terms.js';
import { RETURN_COPY } from '../content/strings.js';
import { day21 } from '../content/protocol21.js';
import { buildPlan90 } from '../logic/plan90.js';
import { programCard } from './onboarding.js';
import { IMG, avatarEl } from '../ui/character.js';
import { ring, journeyPath } from '../ui/charts.js';
import { helix, neural } from '../ui/visuals.js';

function todayLog(s) {
  const d = localDay();
  return s.axiom.logs[d] || (s.axiom.logs[d] = {});
}

const FLAGS = ['morning', 'subtract', 'core', 'care', 'evening', 'evidence'];

export function journeyMilestones(L) {
  return [
    { day: 1, label: 'Başlangıç' },
    { day: L, label: 'Alan açıldı' },
    { day: 63, label: 'Rutin kuruldu' },
    { day: 90, label: 'Yeni versiyonun', final: true }
  ];
}

export function todayView({ app, navigate }) {
  const { scene, body } = makeScene({ nav: true, activePath: '/bugun' });
  const { bar, actions } = buildTopbar();
  scene.prepend(bar);
  app.append(scene);
  actions.append(btn('btn quiet', 'Veriler', () => navigate('/veri')));

  const s0 = store.state;
  let plan = null;
  try {
    if (s0.axiom.assessment) {
      plan = relabelDeep(buildPlan90({
        name: s0.axiom.name || '', answers: s0.axiom.answers, assessment: s0.axiom.assessment,
        profil: s0.axiom.profil || {}, degisim: s0.axiom.degisim || [], motivasyon: s0.axiom.motivasyon || {},
        startDate: s0.axiom.start || localDay()
      }));
    }
  } catch { plan = null; }
  const L = s0.axiom.assessment?.L || 21;
  const pos = journeyPosition(s0.axiom.start, L);
  const planDay = pos.day;
  const today = localDay();

  const away = store.daysAway();
  store.markSeen();

  const stack = el('div', 'stack');
  body.append(stack);
  const cleanups = [];
  let seq = 0;
  const rise = (node) => { node.classList.add('ax-rise'); node.style.setProperty('--i', seq++); return node; };

  /* ---------- karşılama ---------- */
  const name = s0.axiom.name;
  const greet = el('header', 'ax-greet');
  const gl = el('div');
  gl.append(el('h1', 'ax-hero', name ? `Merhaba, ${name}.` : 'Merhaba.'),
    el('p', 'ax-body', pos.finished
      ? 'Doksan günü tamamladın. Şimdi nereye geldiğini görme zamanı.'
      : planDay ? 'Bugün, yeni versiyonuna bir adım daha yaklaşıyorsun.' : 'Kendini yeniden kurmaya hazır olduğunda buradayız.'));
  const avBtn = btn('avatar-btn', '', () => navigate('/daha'), { 'aria-label': 'Profil ve ayarlar' });
  avBtn.append(avatarEl(48));
  greet.append(gl, avBtn);
  stack.append(rise(greet));

  if (away >= 1) {
    const line = el('div', 'ax-card tight');
    line.append(el('p', 'ax-body', away === 1 ? RETURN_COPY.oneDay : away <= 7 ? RETURN_COPY.fewDays(away) : RETURN_COPY.long));
    stack.append(rise(line));
  }

  /* ---------- program başlamadıysa: sade karşılama ---------- */
  if (!plan) {
    const intro = el('section', 'ax-status');
    const hx = helix({ height: 150, intensity: 0.35 });
    cleanups.push(hx.destroy);
    const tx = el('div', 'ax-status-row');
    const inner = el('div');
    inner.append(el('div', 'ax-kicker', 'AXIOM RESET'),
      el('h2', '', 'Kendini yeniden kodlamaya başla'),
      el('p', '', 'Önce 31 soruyla bugünkü hâlini görürüz, sonra sana özel 90 günlük planı birlikte kurarız.'));
    tx.append(inner);
    intro.append(hx.el, tx);
    const go = btn('btn block', 'Değerlendirmeye başla', () => navigate('/kesif'));
    go.style.marginTop = '16px';
    go.style.position = 'relative';
    intro.append(go);
    stack.append(rise(intro));
    const progs = el('div', 'prog-list');
    progs.append(
      programCard(IMG.cover90, '90 GÜN', '90 Günde Kendini Değiştir', 'Yaşam kodun ve sana özel 90 günlük eylem planı', () => navigate('/program90')),
      programCard(IMG.cover21, '21 GÜN', '21 Günde Kendini Değiştir', 'Günde 10–15 dakika: soru, eylem, akşam gözlemi', () => navigate('/protokol')));
    stack.append(rise(progs));
    stack.append(rise(protoBridge()));
    return () => cleanups.forEach((f) => f());
  }

  /* ---------- durum kartı ---------- */
  const status = el('section', 'ax-status');
  status.setAttribute('aria-label', 'Bugünün durumu');
  const hx = helix({ height: 120, intensity: Math.min(1, 0.3 + planDay / 90) });
  cleanups.push(hx.destroy);
  const statusRow = el('div', 'ax-status-row');
  const statusText = el('div');
  status.append(hx.el, statusRow);
  stack.append(rise(status));

  /* ---------- dönüşüm yolculuğu ---------- */
  const journey = el('section', 'ax-card');
  const jh = el('div', 'ax-card-head');
  jh.append(el('h2', 'ax-h', 'Dönüşüm yolculuğun'),
    el('span', 'ax-cap', pos.finished ? 'Tamamlandı' : `${pos.daysLeft} gün kaldı`));
  journey.append(jh, journeyPath(Math.min(1, pos.raw / 90), journeyMilestones(L)));
  stack.append(rise(journey));

  /* ---------- günün ana odağı ---------- */
  const focus = el('section', 'ax-card ax-focus');
  stack.append(rise(focus));

  /* ---------- AXI içgörüsü ---------- */
  const insight = el('section', 'ax-card ax-insight');
  const net = neural({ size: 84 });
  const insTx = el('div');
  insight.append(net.el, insTx);
  stack.append(rise(insight));

  /* ---------- mini istatistikler ---------- */
  const stats = el('section', 'ax-stats');
  stats.setAttribute('aria-label', 'Gelişim göstergeleri');
  stack.append(rise(stats));
  const statsNote = el('p', 'ax-muted-note', 'Göstergeler kendi işaretlerinden hesaplanır; bilimsel bir ölçüm değildir.');
  stack.append(statsNote);

  /* ---------- tam check-in ---------- */
  const prog = el('article', 'ax-card');
  const progHead = el('div', 'ax-card-head');
  progHead.append(el('h2', 'ax-h', 'Bugünün check-in’i'), el('span', 'ax-chip', '2 madde yeterli'));
  prog.append(progHead);
  const tl = el('div', 'timeline');
  prog.append(tl);
  stack.append(rise(prog));
  stack.append(rise(protoBridge()));

  const todaySub = plan?.subtractions?.find((x) => x.day === planDay)?.text || plan?.subtractions?.[0]?.text || s0.axiom.release || '';
  const coreFull = plan?.core?.actionFull || 'Sana ait küçük bir eylem';
  const coreMini = plan?.core?.actionMini || '2 dakikalık en küçük hâli';
  const donanim = plan?.core?.donanim?.options || [];

  /* ---------- çizimler ---------- */
  function renderStatus() {
    const log = todayLog(store.state);
    const done = FLAGS.filter((k) => log[k]).length;
    const m = momentum(store.state.axiom.logs, today, store.state.axiom.start);
    statusRow.replaceChildren();
    statusText.replaceChildren();
    statusText.append(
      el('div', 'ax-kicker', pos.finished ? 'RESET 90 · TAMAMLANDI' : `RESET 90 · GÜN ${planDay}`),
      el('h2', '', pos.finished ? 'Yeniden ölçme zamanı' : `${phaseName(pos.phase)} evresi`),
      el('p', '', pos.finished ? PHASE.tamam.desc : PHASE[pos.phase]?.desc || ''));
    const chip = el('span', 'ax-chip ' + m.trend, `Momentum: ${m.label}`);
    chip.style.marginTop = '10px';
    statusText.append(chip);
    statusRow.append(ring((done / FLAGS.length) * 100, { size: 108, stroke: 10, sub: 'BUGÜN' }), statusText);
  }

  function renderFocus() {
    const log = todayLog(store.state);
    focus.replaceChildren();
    focus.classList.toggle('done', !!log.core);
    const head = el('div', 'ax-card-head');
    head.append(el('span', 'ax-kicker', 'GÜNÜN ANA ODAĞI'),
      el('span', 'ax-cap', log.core ? (log.mini ? 'Kısa sürümle tamamlandı' : 'Tamamlandı') : log.postponed ? 'Ertelendi' : `${plan?.core?.coreMinutes || 2} dk`));
    focus.append(head, el('h3', 'ax-h', coreFull));
    const mini = el('div', 'ax-mini2');
    mini.append(icon('clock', 18), el('p', 'ax-cap', `Zor bir günse 2 dakikalık sürüm de sayılır: ${coreMini}`));
    focus.append(mini);
    const row = el('div', 'ax-focus-actions');
    if (!log.core) {
      row.append(
        btn('btn', 'Tamamladım', () => setCore(false)),
        btn('btn ghost', '2 dk sürümünü yaptım', () => setCore(true)));
      const later = btn('btn quiet', log.postponed ? 'Ertelemeyi geri al' : 'Bugün ertele', () => {
        store.update((st) => { const l = todayLog(st); l.postponed = !l.postponed; }, 'today');
        toast(todayLog(store.state).postponed ? 'Ertelendi. İlerlemen silinmez; yarın kaldığın yerden devam edersin.' : 'Erteleme geri alındı.');
        refresh();
      });
      row.append(later);
    } else {
      row.append(btn('btn quiet', 'Geri al', () => {
        store.update((st) => { const l = todayLog(st); l.core = false; l.mini = false; }, 'today');
        refresh();
      }));
    }
    focus.append(row);
  }

  function setCore(isMini) {
    store.update((st) => { const l = todayLog(st); l.core = true; l.mini = !!isMini; l.postponed = false; }, 'today');
    toast('Tamamlandı. İlerlemen kaydedildi.');
    net.glow();
    refresh();
  }

  function renderInsight() {
    const w = weeklyInsight(store.state.axiom.logs, today, store.state.axiom.start);
    insTx.replaceChildren();
    insTx.append(el('div', 'ax-kicker', 'AXI İÇGÖRÜSÜ'), el('p', 'ax-body', w.lines[0]));
    if (w.lines[1]) insTx.append(el('p', 'ax-cap', w.lines[1]));
    const go = btn('ax-link', '', () => navigate('/axi'));
    go.append('AXI ile konuş', icon('arrow', 16));
    insTx.append(go);
  }

  function renderStats() {
    const { logs, start } = store.state.axiom;
    const m = momentum(logs, today, start);
    const c = consistency(logs, today, start, 30);
    const items = [
      ['Momentum', String(m.score), 'son 7 gün'],
      ['Odak', '%' + flagRate(logs, today, start, 'core', 7), 'çekirdek adım'],
      ['İstikrar', '%' + c.rate, `son ${c.days || 0} gün`],
      ['Toplam pratik', String(countPracticeDays(logs, start)), 'gün · hiç azalmaz']
    ];
    stats.replaceChildren();
    for (const [k, v, sub] of items) {
      const c2 = el('div', 'ax-stat');
      c2.append(el('span', 'ax-cap', k), el('b', 'ax-num', v), el('small', 'ax-cap', sub));
      stats.append(c2);
    }
  }

  /* ---------- check-in zaman çizelgesi (önceki sürümle aynı mantık) ---------- */
  function cardRow(parent, key, tag, req, title, desc, minutes, extra) {
    const log = todayLog(store.state);
    const row = el('div', 'tl-card');
    row.dataset.done = !!log[key];
    const check = btn('daily-check', '✓', () => toggle(key), { 'aria-pressed': String(!!log[key]), 'aria-label': title, 'data-key': key });
    const grow = el('div', 'grow');
    const tags = el('div', 'tags');
    tags.append(el('span', 'tl-tag', tag));
    if (minutes) tags.append(el('span', 'tl-tag', minutes + ' dk'));
    if (req) tags.append(el('span', 'tl-tag req', 'Gerekli'));
    grow.append(tags, el('strong', '', title), el('small', '', desc));
    if (extra) grow.append(extra);
    row.append(check, grow);
    parent.append(row);
  }

  const note = el('textarea');
  note.rows = 2; note.maxLength = 2000;
  note.setAttribute('aria-label', 'Akşam gözlemi');
  note.placeholder = 'Tek satır: bugün neyi fark ettin?';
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
    const sec = (t) => { const s = el('div', 'tl-section'); s.append(el('div', 'eyebrow', t)); tl.append(s); };
    sec('SABAH');
    cardRow(tl, 'morning', 'Niyet', false, 'Sabah niyeti',
      `Üç satır: yönün, seni durdurabilecek şey ve B planın. Yönün: ${store.state.axiom.goal || plan.cover?.name || ''}`, 2);
    cardRow(tl, 'subtract', 'Alan aç', false, 'Günün eksiltmesi', todaySub || 'Bugün hangi yükü biraz azaltacaksın?', 3);
    sec('GÜN İÇİ');
    cardRow(tl, 'core', 'Ana odak', true, 'Çekirdek adım', coreFull, plan?.core?.coreMinutes || 2);
    cardRow(tl, 'care', 'Öz bakım', false, CARE_NAME,
      donanim.length ? 'Birini seç: ' + donanim.join(' / ') : 'Küçük bir iyilik: su, yürüyüş, mola.', 10);
    sec('AKŞAM');
    cardRow(tl, 'evening', 'Gözlem', true, 'Akşam gözlemi', 'Tek satır yaz; kutu notla birlikte işaretlenir.', 2, note);
    cardRow(tl, 'evidence', 'Kimlik', false, 'Kanıt satırı', 'İsteğe bağlı, geçmiş zamanla: "Bugün … yapan biri oldum."', 1);
    const foot = el('div', 'row between');
    foot.style.marginTop = '14px';
    foot.append(el('span', 'ax-cap', 'Toplam pratik günün hiç azalmaz.'), btn('btn sage small-btn', 'Günü kaydet', completeDay));
    tl.append(foot);
  }

  function toggle(key) {
    const log = todayLog(store.state);
    if (key === 'evening' && !log.evening && !(log.note || '').trim()) {
      toast('Önce tek cümlelik bir gözlem yaz; sonra işaretlenebilir.');
      note.focus();
      return;
    }
    store.update((st) => { const l = todayLog(st); l[key] = !l[key]; if (key === 'core' && !l.core) l.mini = false; }, 'today');
    refresh();
    tl.querySelector(`[data-key="${key}"]`)?.focus();
  }

  function completeDay() {
    const log = todayLog(store.state);
    if (!log.core) { toast('Önce çekirdek adımı işaretle; 2 dakikalık sürümü de sayılır.'); return; }
    if (!(log.note || '').trim()) { toast('Tek cümlelik bir akşam gözlemi yeterli.'); note.focus(); return; }
    store.update((st) => { todayLog(st).evening = true; }, 'today');
    toast('Bugünkü hedeflerini tamamladın. İlerlemen kaydedildi.');
    net.glow();
    refresh();
  }

  function refresh() {
    setInputValue(note, todayLog(store.state).note || '');
    renderStatus(); renderFocus(); renderInsight(); renderStats(); renderTimeline();
  }

  /* 21 gün köprüsü */
  function protoBridge() {
    const wrap = el('div');
    const p = store.state.protocol21;
    if (!p?.startedAt) return wrap;
    const d21 = axDay(p.startedAt, today);
    const d = d21 >= 1 && d21 <= 21 ? day21(d21) : null;
    if (!d) return wrap;
    const c = btn('tile', '', () => navigate('/protokol'));
    c.style.width = '100%';
    const icBox = el('span', 'ic'); icBox.style.setProperty('--t', 'var(--g-100)'); icBox.append(icon('spark'));
    const tx = el('span'); tx.append(el('strong', '', `RESET 21 · Gün ${d21}/21`), el('small', '', d.q));
    c.append(icBox, tx);
    wrap.append(c);
    return wrap;
  }

  refresh();
  const unsub = store.subscribe((scope) => { if (scope === 'sync' || scope === 'day') refresh(); });
  return () => { unsub(); cleanups.forEach((f) => f()); };
}
