/**
 * Program — AXIOM 2.0 (brif §7.2, §10). 90 ve 21 gün tek sekmede.
 * Kullanıcı yalnız ne yapacağını değil, neden yaptığını da görür:
 * gün numarası · gün teması · ana görev · 2 dakikalık alternatif · neden önemli ·
 * Tamamlandı / Kısmen / Ertelendi · gelecek günler · haftalık tema.
 * Ayrıntılı sayfalar (plan belgesi, takvim, 21 gün günlüğü) buradan açılır.
 */
import { el, btn, icon, toast } from '../ui/dom.js';
import { makeScene, buildTopbar } from '../app/app.js';
import { store } from '../app/store.js';
import { localDay, axDate, axDay, journeyPosition } from '../logic/journey.js';
import { buildPlan90 } from '../logic/plan90.js';
import { relabelDeep, phaseName, PHASE } from '../content/terms.js';
import { day21, phase21, PHASES21 } from '../content/protocol21.js';
import { isPremium, openPaywall } from '../logic/premium.js';

const WEEK_THEMES = {
  bosalt: ['Fazlalığı fark et', 'Bir yükü bırak', 'Alanı koru'],
  kodla: ['Sabit bir an seç', 'Küçük tut', 'Tekrar et', 'Zinciri koru', 'Biraz büyüt', 'Kendi ritmin'],
  sabitle: ['Zor günler planı', 'Sürdürmek', 'Kimliğini yaz', 'Yeniden ölçmeye hazırlan']
};

function fmtShort(iso) {
  try { return new Date(iso + 'T12:00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }); }
  catch { return iso; }
}

function dayLog(s, iso) { return s.axiom.logs[iso] || (s.axiom.logs[iso] = {}); }

export function programView({ app, navigate }) {
  const { scene, body } = makeScene({ nav: true, activePath: '/program' });
  const { bar } = buildTopbar();
  scene.prepend(bar);
  app.append(scene);

  const stack = el('div', 'stack');
  body.append(stack);
  stack.append(el('h1', 'ax-hero', 'Program'));

  const tab = store.ui.programTab || (store.state.axiom.start ? '90' : store.state.protocol21?.startedAt ? '21' : '90');
  const seg = el('div', 'ax-seg');
  seg.setAttribute('role', 'tablist');
  const content = el('div', 'stack');
  for (const [k, label] of [['90', 'RESET 90'], ['21', 'RESET 21']]) {
    const b = btn('', label, () => { store.setUi({ programTab: k }); render(k); }, { role: 'tab', 'aria-pressed': String(tab === k) });
    b.dataset.k = k;
    seg.append(b);
  }
  stack.append(seg, content);

  function render(k) {
    for (const b of seg.children) b.setAttribute('aria-pressed', String(b.dataset.k === k));
    content.replaceChildren(...(k === '21' ? render21() : render90()));
    [...content.children].forEach((c, i) => { c.classList.add('ax-rise'); c.style.setProperty('--i', i); });
  }

  /* ---------------- RESET 90 ---------------- */
  function render90() {
    const a = store.state.axiom;
    if (!a.assessment) {
      const c = el('section', 'ax-card');
      c.append(el('div', 'ax-kicker', 'BAŞLANGIÇ'), el('h2', 'ax-sec', 'Önce bugünkü hâlini görelim'),
        el('p', 'ax-body', 'Kısa tanışma ve 31 soru, yaklaşık 8 dakika sürer. Cevaplarından sana özel, tarihli bir 90 günlük plan çıkarırız.'),
        el('p', 'ax-cap', 'Cevapların yalnızca bu cihazda saklanır.'));
      const b = btn('btn block', 'Değerlendirmeye başla', () => navigate('/kesif'));
      b.style.marginTop = '14px';
      c.append(b);
      return [c, phasesCard(null, 21)];
    }
    let plan = null;
    try {
      plan = relabelDeep(buildPlan90({
        name: a.name || '', answers: a.answers, assessment: a.assessment, profil: a.profil || {},
        degisim: a.degisim || [], motivasyon: a.motivasyon || {}, startDate: a.start || localDay()
      }));
    } catch { plan = null; }
    const L = a.assessment.L || 21;
    const pos = journeyPosition(a.start, L);
    const today = localDay();
    const day = Math.max(1, pos.day);
    const premium = isPremium();
    const out = [];

    if (pos.finished) {
      const fin = el('section', 'ax-card');
      fin.append(el('div', 'ax-kicker', 'YOLCULUK TAMAMLANDI'), el('h2', 'ax-sec', '90 günü bitirdin'),
        el('p', 'ax-body', 'Aynı 31 soruyu yeniden yanıtla ve başladığın noktayla karşılaştır.'));
      const b = btn('btn block', 'Yeniden ölç', () => navigate('/kesif'));
      b.style.marginTop = '12px';
      fin.append(b);
      out.push(fin);
    }

    /* gün kartı */
    const ph = pos.finished ? 'sabitle' : pos.phase === 'sifir' ? 'bosalt' : pos.phase;
    const weekInPhase = ph === 'bosalt' ? Math.floor((day - 1) / 7)
      : ph === 'kodla' ? Math.floor((day - L - 1) / 7) : Math.floor((day - 64) / 7);
    const themes = WEEK_THEMES[ph] || [];
    const theme = themes[Math.min(Math.max(0, weekInPhase), themes.length - 1)] || '';
    const sub = plan?.subtractions?.find((x) => x.day === day)?.text;
    const task = ph === 'bosalt' && sub ? sub : plan?.core?.actionFull || 'Sana ait küçük bir adım';
    const mini = ph === 'bosalt' && sub ? 'Yalnızca ilk adımını at; 2 dakika yeter.' : plan?.core?.actionMini || '2 dakikalık en küçük hâli';
    const why = ph === 'bosalt'
      ? 'Yeni bir rutin, dolu bir güne sığmaz. Bugün bıraktığın her küçük yük, ileride kuracağın rutine yer açar.'
      : ph === 'kodla'
        ? 'Yeni davranış, günündeki sabit bir âna bağlandığında iradeye daha az ihtiyaç duyar. Küçük tutmak, tekrarı mümkün kılar.'
        : 'Zor haftalarda da sürdürmek, rutini kimliğinin bir parçası yapar. Bir günü kaçırmak süreci bozmaz.';

    const card = el('section', 'ax-card ax-day');
    const top = el('div', 'ax-card-head');
    const num = el('div', 'ax-day-num');
    num.append(el('span', 'ax-num', String(day)), el('span', 'ax-cap', '/ 90 · ' + fmtShort(today)));
    top.append(num, el('span', 'ax-chip', `${phaseName(ph)} · ${theme}`));
    card.append(top, el('div', 'ax-kicker', ph === 'bosalt' ? 'BUGÜNÜN EKSİLTMESİ' : 'BUGÜNÜN ANA GÖREVİ'), el('h2', 'ax-h', task));
    const miniBox = el('div', 'ax-mini2');
    miniBox.append(icon('clock', 18), el('p', 'ax-cap', '2 dakikalık alternatif: ' + mini));
    const whyBox = el('div', 'ax-why');
    whyBox.append(el('div', 'ax-kicker', 'NEDEN ÖNEMLİ?'), el('p', 'ax-body', why));
    card.append(miniBox, whyBox);

    const states = el('div', 'ax-states');
    states.setAttribute('role', 'group');
    states.setAttribute('aria-label', 'Bugünün durumu');
    const key = ph === 'bosalt' && sub ? 'subtract' : 'core';
    const current = () => {
      const l = store.state.axiom.logs[today] || {};
      return l.postponed ? 'later' : l[key] && !l.mini ? 'done' : l[key] && l.mini ? 'partial' : '';
    };
    const setState = (st) => {
      store.update((s) => {
        const l = dayLog(s, today);
        l.postponed = st === 'later';
        l[key] = st === 'done' || st === 'partial';
        l.mini = st === 'partial';
      }, 'today');
      toast(st === 'later' ? 'Ertelendi. İlerlemen silinmez.' : st === 'partial' ? 'Kısmen tamamlandı. Bu da sayılır.' : 'Tamamlandı. İlerlemen kaydedildi.');
      paint();
    };
    const opts = [['done', 'Tamamlandı'], ['partial', 'Kısmen'], ['later', 'Ertelendi']];
    const buttons = opts.map(([v, t]) => {
      const b = btn(v === 'later' ? 'later' : '', t, () => setState(current() === v ? '' : v));
      b.dataset.v = v;
      states.append(b);
      return b;
    });
    const paint = () => { const c = current(); buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === c))); };
    paint();
    card.append(states);
    out.push(card);

    /* gelecek günler */
    const up = el('section', 'ax-card');
    const uh = el('div', 'ax-card-head');
    uh.append(el('h2', 'ax-h', 'Gelecek günler'), btn('ax-link', 'Takvim', () => navigate('/yolculuk')));
    up.append(uh);
    const list = el('div', 'ax-upcoming');
    const next = [];
    for (let d = day + 1; d <= Math.min(90, day + 5); d++) {
      const s2 = plan?.subtractions?.find((x) => x.day === d)?.text;
      next.push([d, axDate(a.start || today, d - 1), s2 || (d > L ? (plan?.core?.actionFull || '') : '')]);
    }
    next.forEach(([d, iso, txt], i) => {
      const row = el('div', 'ax-up');
      const left = el('div');
      left.append(el('b', '', 'Gün ' + d), el('small', '', fmtShort(iso)));
      const locked = !premium && d > 7;
      const p = el('p', locked ? 'pw-blur' : '', txt || phaseName(d <= L ? 'bosalt' : d <= 63 ? 'kodla' : 'sabitle'));
      row.append(left, p);
      list.append(row);
      if (locked && i === next.length - 1) {
        const unlock = btn('ax-link', '', () => openPaywall(navigate, '90g'));
        unlock.append('Planının tamamını aç', icon('arrow', 16));
        list.append(unlock);
      }
    });
    if (!next.length) list.append(el('p', 'ax-body', 'Plan günlerinin sonuna geldin.'));
    up.append(list);
    out.push(up);

    /* bağlantılar */
    const links = el('section', 'ax-card tight');
    const lr = el('div', 'tiles');
    for (const [t, s2, ic, fn] of [
      ['Plan belgesi', 'Kişisel 90 günlük plan + PDF', 'map', () => navigate('/plan')],
      ['Yaşam kodum', 'Değerlendirme ve yeniden ölçüm', 'compass', () => navigate('/kesif')]
    ]) {
      const tile = btn('tile', '', fn);
      const ib = el('span', 'ic'); ib.style.setProperty('--t', 'var(--g-100)'); ib.append(icon(ic));
      const tx = el('span'); tx.append(el('strong', '', t), el('small', '', s2));
      tile.append(ib, tx);
      lr.append(tile);
    }
    links.append(lr);
    out.push(links, phasesCard(ph, L));
    return out;
  }

  function phasesCard(active, L) {
    const c = el('section', 'ax-card');
    c.append(el('h2', 'ax-h', 'Üç evre'));
    const ranges = { bosalt: `Gün 1–${L}`, kodla: `Gün ${L + 1}–63`, sabitle: 'Gün 64–90' };
    for (const k of ['bosalt', 'kodla', 'sabitle']) {
      const row = el('div', 'phase-row' + (active === k ? ' active' : ''));
      row.append(el('span', 'phase-dot'));
      const tx = el('div');
      tx.append(el('strong', '', `${PHASE[k].name} · ${ranges[k]}`), el('small', '', PHASE[k].desc));
      row.append(tx);
      c.append(row);
    }
    return c;
  }

  /* ---------------- RESET 21 ---------------- */
  function render21() {
    const p = store.state.protocol21;
    if (!p?.startedAt) {
      const c = el('section', 'ax-card');
      c.append(el('div', 'ax-kicker', 'RESET 21'), el('h2', 'ax-sec', '21 günlük başlangıç protokolü'),
        el('p', 'ax-body', 'Günde 10–15 dakika: bir sabah sorusu, küçük bir eylem ve kısa bir akşam gözlemi. 21 gün bir çalışma çerçevesidir; sihirli bir süre vaadi değildir.'));
      const b = btn('btn block', 'Protokolü aç', () => navigate('/protokol'));
      b.style.marginTop = '14px';
      c.append(b);
      return [c, phases21()];
    }
    const raw = axDay(p.startedAt, localDay());
    const n = Math.min(Math.max(raw, 1), 21);
    const d = day21(n);
    const ph = phase21(n);
    const card = el('section', 'ax-card ax-day');
    const top = el('div', 'ax-card-head');
    const num = el('div', 'ax-day-num');
    num.append(el('span', 'ax-num', String(n)), el('span', 'ax-cap', '/ 21'));
    top.append(num, el('span', 'ax-chip', `${ph?.name || ''} · ${ph?.sub || ''}`));
    card.append(top, el('div', 'ax-kicker', 'BUGÜNÜN SORUSU'), el('h2', 'ax-h', d?.q || ''),
      el('p', 'ax-body', d?.hint || ''));
    const act = el('div', 'ax-mini2');
    act.append(icon('check', 18), el('p', 'ax-cap', 'Günün eylemi: ' + (d?.action || '')));
    const why = el('div', 'ax-why');
    why.append(el('div', 'ax-kicker', 'NEDEN ÖNEMLİ?'), el('p', 'ax-body', ph?.tone || ''));
    const go = btn('btn block', raw > 21 ? 'Protokol özetini aç' : 'Bugünün sayfasını aç', () => navigate('/protokol'));
    card.append(act, why, go);
    return [card, phases21(ph?.key)];
  }

  function phases21(active) {
    const c = el('section', 'ax-card');
    c.append(el('h2', 'ax-h', 'Üç hafta'));
    for (const p of PHASES21) {
      const row = el('div', 'phase-row' + (active === p.key ? ' active' : ''));
      row.append(el('span', 'phase-dot'));
      const tx = el('div');
      tx.append(el('strong', '', `Gün ${p.days[0]}–${p.days[1]} · ${p.name}`), el('small', '', `${p.sub} — ${p.tone}`));
      row.append(tx);
      c.append(row);
    }
    return c;
  }

  render(tab);
  return null;
}
