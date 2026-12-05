/**
 * AXI — AXIOM 2.0 koç ekranı (brif §7.4).
 * Bağlam özeti · içgörü kartları · konuşma akışı · hızlı konular · serbest yazım.
 * Rehber mod: yanıtlar kurala dayalıdır (logic/axiGuide.js), yapay zekâ modeli değildir;
 * yazılanlar cihazdan çıkmaz ve konuşma kaydedilmez. Kriz ifadeleri 182 / 112'ye yönlendirilir.
 * Gerçek AI eklenirse sunucu tarafında /api/axi kalıbıyla yapılır; anahtar istemciye konmaz.
 */
import { el, btn, icon, toast } from '../ui/dom.js';
import { makeScene, buildTopbar } from '../app/app.js';
import { store } from '../app/store.js';
import { localDay, journeyPosition, planLength } from '../logic/journey.js';
import { MENTOR_TOPICS, RETURN_COPY, DISCLAIMERS } from '../content/strings.js';
import { buildPlan90 } from '../logic/plan90.js';
import { relabelDeep, phaseName } from '../content/terms.js';
import { isPremium, openPaywall } from '../logic/premium.js';
import { weeklyInsight, flagRate } from '../logic/metrics.js';
import { axiIntent, axiReply, QUICK } from '../logic/axiGuide.js';
import { neural } from '../ui/visuals.js';

const reducedFx = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches || !!document.body.dataset.noFx;

const FLAG_LABEL = { morning: 'Sabah sinyali', subtract: 'Alan açma', core: 'Ana odak', care: 'Enerji ve öz bakım', evening: 'Akşam gözlemi' };

function buildContext(a) {
  const today = localDay();
  let plan = null;
  try {
    if (a.assessment) {
      plan = relabelDeep(buildPlan90({
        name: a.name || '', answers: a.answers, assessment: a.assessment,
        profil: a.profil || {}, degisim: a.degisim || [], motivasyon: a.motivasyon || {},
        startDate: a.start || today
      }));
    }
  } catch { plan = null; }
  const pos = a.start && a.assessment ? journeyPosition(a.start, planLength(a.assessment), today) : null;
  const logs = a.logs || {};
  const insight = a.start ? weeklyInsight(logs, today, a.start) : null;
  const m = a.motivasyon || {};
  return {
    today, plan, pos, logs, insight,
    ctx: {
      name: a.name || '',
      goal: a.goal || '',
      day: pos?.day || 0,
      finished: !!pos?.finished,
      core: { full: plan?.core?.actionFull, mini: plan?.core?.actionMini },
      subtraction: pos?.phase === 'bosalt' ? plan?.subtractions?.find((x) => x.day === pos.day)?.text : '',
      insight: insight || undefined,
      motivations: [m.m1, m.m2, m.m3]
    }
  };
}

/* Haftalık örüntü: en güçlü ve en zayıf adım. */
function pattern(logs, today, start) {
  const rates = Object.keys(FLAG_LABEL).map((k) => [k, flagRate(logs, today, start, k, 7)]);
  rates.sort((x, y) => y[1] - x[1]);
  return { top: rates[0], low: rates[rates.length - 1] };
}

function insightCard(kicker, title, text, cls = '') {
  const c = el('article', 'ax-ins-card ' + cls);
  c.append(el('span', 'ax-kicker', kicker), el('h3', 'ax-h', title), el('p', 'ax-body', text));
  return c;
}

export function axiCoachView({ app, navigate }) {
  const { scene, body } = makeScene({ nav: true, activePath: '/axi' });
  const { bar } = buildTopbar({});
  scene.prepend(bar);
  app.append(scene);

  const a = store.state.axiom;
  const { today, pos, logs, insight, ctx } = buildContext(a);
  const timers = [];
  const stack = el('div', 'stack ax-axi');
  body.append(stack);

  /* ---------- başlık + bağlam ---------- */
  const head = el('section', 'ax-axi-head');
  const net = neural({ size: 96, label: 'AXI — sembolik nöral ağ' });
  const ht = el('div');
  const tag = el('span', 'ax-chip', 'Rehber mod');
  ht.append(el('h1', 'ax-hero', 'AXI'), tag);
  const ctxLine = pos
    ? `${pos.finished ? '90 gün tamamlandı' : `Gün ${pos.day} · ${phaseName(pos.phase)}`}${insight ? ` · Momentum ${insight.momentum.label.toLocaleLowerCase('tr-TR')}` : ''}`
    : 'Henüz planın yok';
  ht.append(el('p', 'ax-cap ax-ctx', ctxLine));
  head.append(net.el, ht);
  stack.append(head);

  /* ---------- içgörü kartları ---------- */
  if (insight) {
    const p = pattern(logs, today, a.start);
    const row = el('div', 'ax-ins-row');
    row.setAttribute('aria-label', 'İçgörüler');
    row.append(
      insightCard('İÇGÖRÜ', 'Bu hafta', insight.lines[0], 'lead'),
      insightCard('HAFTALIK ÖRÜNTÜ', FLAG_LABEL[p.top[0]],
        p.top[1] > 0
          ? `En düzenli adımın (%${p.top[1]}). En seyrek olan: ${FLAG_LABEL[p.low[0]].toLocaleLowerCase('tr-TR')} (%${p.low[1]}).`
          : 'Bu hafta henüz işaret yok. İlk işaret örüntüyü başlatır.'),
      insightCard('ÖNERİLEN RESET', '2 dakikalık sürüm', ctx.core.mini || 'Bugün tek küçük adım yeter.')
    );
    stack.append(row);
  }

  if (!isPremium()) {
    const c = el('section', 'ax-card ax-locked');
    c.append(el('span', 'ax-kicker', 'AXIOM+'),
      el('h2', 'ax-h', 'AXI ile konuş'),
      el('p', 'ax-body', 'Gününü planlamak, motivasyonunu toparlamak ve haftanı birlikte okumak için AXI konuşmaları AXIOM+ ile açılır.'));
    c.append(btn('btn btn-primary btn-block', 'AXIOM+ ile aç', () => openPaywall(navigate, 'axi')));
    stack.append(c, el('p', 'ax-muted-note', DISCLAIMERS.general));
    return () => timers.forEach(clearTimeout);
  }

  /* ---------- konuşma ---------- */
  const thread = el('section', 'ax-thread');
  thread.setAttribute('aria-live', 'polite');
  thread.setAttribute('aria-label', 'AXI ile konuşma');
  stack.append(thread);

  const chips = el('div', 'ax-qchips');
  chips.setAttribute('aria-label', 'Hızlı konular');
  for (const q of QUICK) chips.append(btn('ax-qchip', q.label, () => ask(q.label, q.key)));
  stack.append(chips);

  const form = el('form', 'ax-composer');
  const input = document.createElement('input');
  input.type = 'text';
  input.maxLength = 280;
  input.placeholder = 'AXI’ye yaz…';
  input.setAttribute('aria-label', 'AXI’ye mesaj yaz');
  const send = btn('ax-send', '', null, { type: 'submit', 'aria-label': 'Gönder' });
  send.append(icon('arrow', 18));
  form.append(input, send);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = input.value.trim();
    if (!v) return;
    input.value = '';
    ask(v, axiIntent(v));
  });
  stack.append(form,
    el('p', 'ax-muted-note', 'Rehber mod: yanıtlar senin verinden kurala dayalı hazırlanır, yapay zekâ modeli kullanılmaz. Yazdıkların cihazından çıkmaz ve kaydedilmez.'));

  const motiv = (a.motivasyon || {});
  if (motiv.m1 || motiv.m2 || motiv.m3) {
    const mc = el('details', 'fold ax-card tight');
    mc.append(el('summary', '', 'Zor gün mü? Kendi cümlelerini oku'));
    for (const v of [motiv.m1, motiv.m2, motiv.m3]) if (v) mc.append(el('p', 'small', '“' + v + '”'));
    mc.append(el('p', 'small muted', 'Bunları sen yazdın. AXI yalnızca geri okur.'));
    stack.append(mc);
  }
  stack.append(el('p', 'ax-muted-note', DISCLAIMERS.general));

  function bubble(who, ...children) {
    const b = el('div', 'ax-msg ' + who);
    b.append(...children);
    thread.append(b);
    if (started && !reducedFx()) b.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    return b;
  }

  function renderReply(r) {
    const parts = [el('p', '', r.text)];
    if (r.lines?.length) {
      const ul = el('ul', 'ax-report');
      for (const l of r.lines) ul.append(el('li', '', l));
      parts.push(ul);
    }
    if (r.suggest) {
      const sg = el('div', 'ax-mini2');
      sg.append(icon('clock', 16), el('span', '', 'Küçük adım: ' + r.suggest));
      parts.push(sg);
    }
    const acts = el('div', 'ax-msg-acts');
    if (r.suggest) {
      acts.append(btn('ax-link', 'Bu adımı kartıma ekle', () => addToCard(r.suggest)));
    }
    if (r.link) {
      const l = btn('ax-link', r.link.label, () => navigate(r.link.path));
      l.append(icon('arrow', 16));
      acts.append(l);
    }
    if (acts.childElementCount) parts.push(acts);
    if (r.showTopics) {
      const t = el('div', 'ax-qchips sub');
      for (const tp of MENTOR_TOPICS) t.append(btn('ax-qchip', tp.label, () => ask(tp.label, tp.key)));
      parts.push(t);
    }
    const b = bubble('bot' + (r.crisis ? ' crisis' : ''), ...parts);
    net.glow();
    return b;
  }

  function ask(label, intent) {
    bubble('me', el('p', '', label));
    const typing = bubble('bot typing', el('span', 'ax-dots'), el('span', 'ax-cap', 'AXI düşünüyor'));
    typing.firstChild.append(el('i'), el('i'), el('i'));
    for (const b of chips.querySelectorAll('button')) b.disabled = true;
    const delay = reducedFx() ? 150 : 700 + Math.min(900, label.length * 12);
    timers.push(setTimeout(() => {
      typing.remove();
      renderReply(axiReply(intent, ctx));
      for (const b of chips.querySelectorAll('button')) b.disabled = false;
    }, delay));
  }

  function addToCard(suggest) {
    store.update((st) => {
      const lines = (st.fields.daily || '').split('\n').filter(Boolean);
      if (lines.includes(suggest)) { toast('Bu adım zaten kartında.'); return; }
      if (lines.length >= 3) { toast('Kartında 3 adım var. Önce birini bırak.'); return; }
      lines.push(suggest);
      st.fields.daily = lines.join('\n');
      toast('Eklendi.');
    }, 'fields');
  }

  let started = false;
  /* açılış mesajı */
  const away = store.daysAway();
  const name = a.name ? a.name + ', ' : '';
  const todayLog = logs[today] || {};
  let opening;
  if (!a.assessment) opening = `${name}henüz planın yok. Kısa değerlendirmeyle planını çıkaralım; sonra burada birlikte ilerleriz.`;
  else if (away >= 2) opening = `${name}${RETURN_COPY.fewDays(away)}`;
  else if (todayLog.core && todayLog.evening) opening = `${name}bugünün iki temel adımı tamam. Dilersen haftana birlikte bakalım.`;
  else opening = `${name}bugün neye odaklanmak istersin? Aşağıdan bir konu seçebilir ya da yazabilirsin.`;
  const first = bubble('bot', el('p', '', opening.charAt(0).toLocaleUpperCase('tr-TR') + opening.slice(1)));
  if (!a.assessment) {
    first.append(btn('ax-link', 'Değerlendirmeye başla', () => navigate('/kesif')));
  }
  started = true;

  return () => timers.forEach(clearTimeout);
}
