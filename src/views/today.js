/**
 * Bugün — günlük kart. Çekirdek eylem + akşam gözlemi = günün temeli.
 * Dönüşte yargısız karşılama; birincil metrik toplam pratik günü (azalmaz).
 */
import { el, btn, icon, toast, setInputValue } from '../ui/dom.js';
import { createAxi } from '../ui/axi.js';
import { makeScene, buildTopbar } from '../app/app.js';
import { store } from '../app/store.js';
import { localDay, axDay, phaseFor, countPracticeDays } from '../logic/journey.js';
import { AXI_DAILY, RETURN_COPY, MENTOR_TOPICS, AXI_TAG, DISCLAIMERS } from '../content/strings.js';
import { day21 } from '../content/protocol21.js';
import { buildPlan90 } from '../logic/plan90.js';

function rowDefs(plan, planDay) {
  const todaySub = plan?.subtractions?.find(x => x.day === planDay)?.text;
  return [
    { key: 'morning', title: 'Sabah sinyali', descOf: (s) => s.axiom.goal ? `Yönün: ${s.axiom.goal}` : 'Güne tek bir niyetle bak.' },
    { key: 'subtract', title: 'Günün eksiltmesi', descOf: (s) => todaySub || s.axiom.release || 'Bugün hangi yükü biraz azaltacaksın?' },
    { key: 'core', title: 'Çekirdek eylem', core: true, descOf: (s) => coreText(s, plan) },
    { key: 'care', title: plan ? 'Donanım dozu' : 'Kendine bakım', descOf: () => plan?.core?.donanim?.options?.length ? 'Birini seç: ' + plan.core.donanim.options.join(' / ') : 'Küçük bir iyilik: su, yürüyüş, mola.' },
    { key: 'evening', title: 'Akşam gözlemi', core: true, descOf: () => 'Tek cümlelik gözleminle birlikte işaretlenir.' },
    { key: 'evidence', title: 'Kanıt satırı', descOf: () => 'İsteğe bağlı, geçmiş zamanla: "Bugün … yapan biri oldum."' }
  ];
}

function coreText(s, plan) {
  if (plan?.core?.actionFull) return plan.core.actionFull;
  const first = (s.fields.daily || '').split('\n').map(x => x.trim()).filter(Boolean)[0];
  return first || 'Sana ait küçük bir eylem seç — 2 dakikalık hâli her zaman sayılır.';
}

function todayLog(s) {
  const d = localDay();
  return s.axiom.logs[d] || (s.axiom.logs[d] = {});
}

export function todayView({ app, navigate, threads }) {
  const { scene, body } = makeScene({ light: true, nav: true, activePath: '/bugun' });
  const { bar, actions } = buildTopbar({ light: true });
  scene.prepend(bar);
  app.append(scene);

  const away = store.daysAway();
  store.markSeen();

  const mentorBtn = btn('btn ghost small-btn', 'AXI', openMentor);
  const dataBtn = btn('btn quiet', 'Veri', () => navigate('/veri'));
  actions.append(mentorBtn, dataBtn);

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
  const planDay = s0.axiom.start ? axDay(s0.axiom.start, localDay()) : 1;
  const ROWS = rowDefs(plan, planDay);
  const stack = el('div', 'stack');
  body.append(stack);

  /* Dönüş karşılaması */
  if (away >= 1 && s0.ui !== undefined || away >= 1) {
    const axi = createAxi({ size: 44 });
    axi.set('welcome-back', { revertMs: 1200 });
    const line = el('div', 'axi-line');
    const msg = away === 1 ? RETURN_COPY.oneDay : away <= 7 ? RETURN_COPY.fewDays(away) : RETURN_COPY.long;
    const pwrap = el('div');
    pwrap.append(el('p', '', msg), el('div', 'axi-tag', RETURN_COPY.curious));
    line.append(axi.root, pwrap);
    stack.append(line);
  }

  /* Başlık + durum */
  const head = el('div');
  const date = new Date();
  const dateStr = date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });
  head.append(el('div', 'eyebrow', dateStr));
  const h = el('h1', '', 'Bugün, küçük olan yeter.');
  h.style.cssText = 'font-size:clamp(26px,6vw,34px);margin-top:8px';
  head.append(h);
  stack.append(head);

  /* AXI günlük rehber satırı */
  const axiG = createAxi({ size: 40 });
  const guide = el('div', 'axi-line');
  const guideP = el('p');
  const gw = el('div'); gw.append(guideP, el('div', 'axi-tag', AXI_TAG));
  guide.append(axiG.root, gw);
  stack.append(guide);

  /* Protokol günü köprüsü */
  const protoCard = el('div');
  stack.append(protoCard);

  /* Günlük kart */
  const card = el('article', 'card');
  const cardHead = el('div', 'card-head');
  cardHead.append(el('h2', '', 'Günlük kartın'), el('span', 'pill', 'Günün temeli: çekirdek + gözlem'));
  card.append(cardHead);
  const rowsWrap = el('div');
  card.append(rowsWrap);

  const noteField = el('div', 'field');
  noteField.style.marginTop = '14px';
  const noteLabel = el('label', '', 'Akşam gözlemi — bugün neyi fark ettin?');
  noteLabel.setAttribute('for', 'dailyNote');
  const note = el('textarea');
  note.id = 'dailyNote'; note.rows = 2; note.maxLength = 2000;
  note.placeholder = 'Bugün küçük de olsa yaptığım / fark ettiğim şey…';
  noteField.append(noteLabel, note);
  card.append(noteField);

  const cardFoot = el('div', 'row between');
  cardFoot.style.marginTop = '16px';
  const totalLabel = el('span', 'small muted');
  const completeB = btn('btn sage', 'Bugünü kaydet', completeDay);
  cardFoot.append(totalLabel, completeB);
  card.append(cardFoot);
  stack.append(card);

  /* Yolculuk özeti */
  const journeyCard = el('article', 'card dim');
  stack.append(journeyCard);

  note.addEventListener('input', () => {
    store.update((s) => {
      const log = todayLog(s);
      log.note = note.value.slice(0, 2000);
      if (!log.note) log.evening = false;
    }, 'today-note');
  });

  function renderRows() {
    const s = store.state;
    const log = todayLog(s);
    rowsWrap.replaceChildren();
    for (const row of ROWS) {
      const r = el('div', 'daily-row');
      r.dataset.done = !!log[row.key];
      const check = btn('daily-check', '✓', () => toggle(row.key), {
        'aria-pressed': String(!!log[row.key]),
        'aria-label': row.title + (log[row.key] ? ' — yapıldı' : '')
      });
      const grow = el('div', 'grow');
      const title = el('strong', '', row.title);
      grow.append(title, el('small', '', row.descOf(s)));
      if (row.key === 'core' && !log.core) {
        const miniLabel = plan?.core?.actionMini
          ? `2 dk hali yeter: ${plan.core.actionMini} — yaptım`
          : '2 dakikalık sürümü yaptım';
        const mini = btn('btn quiet', miniLabel, () => {
          store.update((st) => { const l = todayLog(st); l.core = true; l.mini = true; }, 'today');
          toast('Yaptın. Bu sayılır — küçük olan standart.');
          refresh();
        });
        mini.style.cssText = 'padding:4px 0;min-height:0;font-size:13px;color:var(--violet-deep)';
        grow.append(mini);
      }
      r.append(check, grow);
      if (row.core) r.append(el('span', 'pill sage', 'temel'));
      rowsWrap.append(r);
    }
  }

  function toggle(key) {
    const s = store.state;
    const log = todayLog(s);
    if (key === 'evening' && !log.evening && !(log.note || '').trim()) {
      toast('Akşam gözlemi için bir cümle yaz — sonra işaretlenebilir.');
      note.focus();
      return;
    }
    store.update((st) => {
      const l = todayLog(st);
      l[key] = !l[key];
      if (key === 'evening' && !l[key]) { /* geri alma: not durur */ }
    }, 'today');
    refresh();
  }

  function completeDay() {
    const s = store.state;
    const log = todayLog(s);
    if (!log.core) { toast('Önce çekirdek eylemi işaretle — 2 dakikalık sürümü de sayılır.'); return; }
    if (!(log.note || '').trim()) { toast('Tek cümlelik bir akşam gözlemi yeter.'); note.focus(); return; }
    store.update((st) => { todayLog(st).evening = true; }, 'today');
    axiG.set('celebrate', { revertMs: 1100 });
    threads?.setMode('rhythm');
    toast('Bugünün kaydedildi. Yarın görüşürüz.');
    refresh();
  }

  function renderGuide() {
    const s = store.state;
    const log = todayLog(s);
    guideP.textContent = log.core && log.evening ? AXI_DAILY.done
      : log.core ? AXI_DAILY.evening
      : s.axiom.goal ? AXI_DAILY.hasGoal(s.axiom.goal)
      : AXI_DAILY.fresh;
  }

  function renderProto() {
    const s = store.state;
    protoCard.replaceChildren();
    if (!s.axiom.assessment) {
      const c = btn('choice', '', () => navigate('/kesif'));
      const g = el('span', 'glyph'); g.append(icon('map'));
      const t = el('span', '', '90 günlük planını oluştur');
      t.append(el('small', '', 'Kısa tanışma + 31 soru (~8 dk) — AXI sana özel eylem planını çıkarır.'));
      c.append(g, t);
      protoCard.append(c);
    }
    const p = s.protocol21;
    if (p?.startedAt) {
      const started = axDay(p.startedAt, localDay());
      if (started >= 1 && started <= 21) {
        const d = day21(started);
        if (d) {
          const c = btn('choice', '', () => (location.hash = '/protokol'));
          const g = el('span', 'glyph'); g.append(icon('map'));
          const t = el('span', '', `Protokol · Gün ${started}/21`);
          t.append(el('small', '', d.q));
          c.append(g, t);
          protoCard.append(c);
        }
      }
    }
  }

  function renderJourney() {
    const s = store.state;
    journeyCard.replaceChildren();
    const a = s.axiom;
    const L = a.assessment?.L || 21;
    const head = el('div', 'card-head');
    head.append(el('h3', '', '90 günlük yolculuk'));
    const total = countPracticeDays(a.logs, a.start);
    if (a.start) {
      const day = axDay(a.start, localDay());
      const ph = phaseFor(Math.min(day, 91), L);
      const phName = { sifir: 'Sıfır noktası', bosalt: 'Boşalt', kodla: 'Kodla', sabitle: 'Sabitle', tamam: 'Tamamlandı' }[ph] || '';
      head.append(el('span', 'pill', `Gün ${Math.min(day, 90)} / 90 · ${phName}`));
      journeyCard.append(head,
        el('p', 'small muted', `Toplam pratik günü: ${total} — bu sayı hiç azalmaz. Gün kaçırmak ilerlemeni silmez.`));
      const go = btn('btn ghost small-btn', 'Takvimi gör', () => (location.hash = '/yolculuk'));
      go.style.marginTop = '12px';
      journeyCard.append(go);
    } else {
      head.append(el('span', 'pill', 'Henüz başlamadı'));
      journeyCard.append(head,
        el('p', 'small muted', 'Yolculuk sen istediğinde başlar; kendiliğinden başlamaz. Önce bir yönün olsun yeter.'));
      const start = btn('btn small-btn', 'Yolculuğumu başlat', () => {
        const st = store.state;
        if (!(st.axiom.goal || '').trim()) {
          toast('Önce "Senin için başarı ne?" sorusuna tek cümle yaz — Keşif ya da Protokol üzerinden.');
          return;
        }
        store.update((x) => { x.axiom.start = localDay(); }, 'journey');
        toast('Yolculuğun bugün başladı. Boşalt fazındasın.');
        refresh();
      });
      start.style.marginTop = '12px';
      journeyCard.append(start);
    }
  }

  function refresh() {
    const s = store.state;
    renderRows(); renderGuide(); renderProto(); renderJourney();
    const log = todayLog(s);
    setInputValue(note, log.note || '');
    const total = countPracticeDays(s.axiom.logs, s.axiom.start);
    totalLabel.textContent = `Toplam pratik günü: ${total}`;
  }

  function openMentor() {
    const dlg = el('dialog');
    dlg.append(el('h2', '', 'AXI ile küçük bir adım'));
    dlg.append(el('p', 'small muted', AXI_TAG));
    const opts = el('div', 'row');
    const resp = el('div', 'card dim');
    resp.hidden = true;
    resp.setAttribute('role', 'status');
    let current = null;
    for (const t of MENTOR_TOPICS) {
      const b = btn('btn ghost small-btn', t.label, () => {
        current = t;
        resp.hidden = false;
        resp.replaceChildren(el('p', '', t.reply),
          el('p', 'small', ''), el('strong', 'small', 'Küçük adım önerisi: '), el('span', 'small', t.suggest));
        addB.hidden = false;
      });
      opts.append(b);
    }
    const addB = btn('btn small-btn', 'Bu adımı kartıma ekle', () => {
      if (!current) return;
      store.update((s) => {
        const lines = (s.fields.daily || '').split('\n').filter(Boolean);
        if (lines.includes(current.suggest)) { toast('Bu adım zaten kartında.'); return; }
        if (lines.length >= 3) { toast('Kartında zaten 3 görev var — önce birini bırak.'); return; }
        lines.push(current.suggest);
        s.fields.daily = lines.join('\n');
        toast('Eklendi. Senin seçiminle — AXI kendi başına yazmaz.');
      }, 'fields');
      refresh();
    });
    addB.hidden = true;
    addB.style.marginTop = '12px';
    const close = btn('btn quiet', 'Kapat', () => dlg.close());
    dlg.append(opts, resp, addB, close);
    document.body.append(dlg);
    dlg.showModal();
    dlg.addEventListener('close', () => dlg.remove());
  }

  refresh();
  const unsub = store.subscribe((scope) => {
    if (scope === 'sync' || scope === 'day') refresh();
  });
  return () => unsub();
}
