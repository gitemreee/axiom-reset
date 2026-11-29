/**
 * Kendini 21 Günde Değiştir — başlangıç protokolü görünümü.
 * Üç faz: Uyumsuzluk (1–7) · Belirsizlik (8–14) · Keşif (15–21).
 * 21 gün bir çalışma çerçevesidir; gün kaçırmak süreci bozmaz.
 */
import { el, btn, icon, toast, setInputValue } from '../ui/dom.js';
import { createAxi, axiSpeech } from '../ui/axi.js';
import { makeScene, buildTopbar } from '../app/app.js';
import { store } from '../app/store.js';
import { localDay, axDay } from '../logic/journey.js';
import { DAYS21, PHASES21, INTERRUPTS21, day21, phase21 } from '../content/protocol21.js';
import { AXI_TAG } from '../content/strings.js';
import { createBondScene } from '../ui/neuro.js';

export function protocolView({ app, navigate, threads }) {
  const s0 = store.state;
  const started = s0.protocol21?.startedAt;

  if (!started) return renderIntro({ app, navigate, threads });
  return renderDay({ app, navigate, threads });
}

function renderIntro({ app, navigate, threads }) {
  const { scene, body } = makeScene({ light: false, mode: 'line', nav: true, activePath: '/protokol' });
  body.classList.add('scene-center');
  app.append(scene);

  const axi = createAxi({ size: 84 });
  axi.set('greet', { revertMs: 900 });
  const h = el('h1', '', 'Kendini 21 Günde Değiştir');
  h.style.fontSize = 'clamp(28px,7vw,38px)';
  const sub = el('p', 'muted', 'Günde 10–15 dakika: bir sabah sorusu, küçük bir eylem, kısa bir akşam gözlemi. Üç kavis: önce dürüst bakış, sonra deney, sonra yön.');
  sub.style.maxWidth = '460px';

  const phases = el('div', 'choice-list');
  for (const p of PHASES21) {
    const c = el('div', 'choice');
    c.style.cursor = 'default';
    const g = el('span', 'glyph'); g.append(icon('map'));
    const t = el('span', '', `Gün ${p.days[0]}–${p.days[1]} · ${p.name} (${p.sub})`);
    t.append(el('small', '', p.tone));
    c.append(g, t);
    phases.append(c);
  }

  const honest = el('p', 'small muted', '21 gün bir çalışma çerçevesi — "21 günde alışkanlık oluşur" iddiası değil. Araştırmalarda bu süre kişiye göre 18 günden 8+ aya kadar değişiyor. Gün kaçırmak süreci bozmaz.');
  honest.style.maxWidth = '460px';

  const start = btn('btn block', 'Bugün 1. gün olsun', () => {
    store.update((s) => {
      s.protocol21.startedAt = localDay();
      // Protokol, 90 günlük yolculuğun Boşalt fazıyla hizalanır: yolculuk başlamadıysa birlikte başlat (açık onayla).
    }, 'protocol');
    toast('Protokol başladı. Gün 1 seni bekliyor.');
    renderAgain(app, navigate, threads);
  });
  start.style.maxWidth = '380px';

  const withJourney = el('p', 'small muted', 'Protokol, 90 günlük yolculuğun "Boşalt" fazının varsayılan hâlidir. Yolculuğu ayrıca "Bugün" ekranından başlatabilirsin.');

  body.append(axi.root, h, sub, phases, honest, start, withJourney);
  return null;
}

function renderAgain(app, navigate, threads) {
  for (const child of [...app.children]) if (child.tagName !== 'CANVAS') child.remove();
  renderDay({ app, navigate, threads });
}

function renderDay({ app, navigate, threads }) {
  const { scene, body } = makeScene({ light: false, mode: 'line', nav: true, activePath: '/protokol' });
  const { bar } = buildTopbar({});
  scene.prepend(bar);
  app.append(scene);

  const s = store.state;
  const startDate = s.protocol21.startedAt;
  const rawDay = axDay(startDate, localDay());
  let viewing = Math.min(Math.max(rawDay, 1), 21);
  const completedAll = rawDay > 21;

  const stack = el('div', 'stack');
  body.append(stack);

  function render() {
    stack.replaceChildren();
    const d = day21(viewing);
    const ph = phase21(viewing);
    threads?.setMode(viewing <= 7 ? 'knot' : viewing <= 14 ? 'loosen' : 'line');

    /* başlık + faz rayı */
    const head = el('div');
    head.append(el('div', 'eyebrow', `${ph.name} · ${ph.sub}`));
    const h = el('h1', '', completedAll && viewing === 21 ? 'Protokol tamamlandı' : `Gün ${viewing} / 21`);
    h.style.cssText = 'font-size:clamp(26px,6vw,34px);margin-top:6px';
    head.append(h);
    stack.append(head);

    const rail = el('div', 'progress-rail');
    for (let i = 0; i < 21; i++) {
      const seg = el('i');
      const done = !!store.state.protocol21.entries[i + 1]?.answer;
      seg.style.setProperty('--p', (i + 1 < viewing || done) ? 1 : 0);
      rail.append(seg);
    }
    stack.append(rail);

    /* gezinme */
    const navRow = el('div', 'row between');
    const prev = btn('btn quiet', '← Önceki', () => { viewing = Math.max(1, viewing - 1); render(); });
    prev.disabled = viewing <= 1;
    const nxt = btn('btn quiet', 'Sonraki →', () => { viewing = Math.min(Math.min(rawDay, 21), viewing + 1); render(); });
    nxt.disabled = viewing >= Math.min(rawDay, 21);
    navRow.append(prev, nxt);
    stack.append(navRow);

    /* Anti-vizyon ↔ vizyon günlerinde bağ sahnesi */
    if ([4, 5, 7, 8, 14].includes(viewing)) {
      const bondWrap = el('div', 'canvas-wrap');
      bondWrap.style.cssText = 'height:clamp(160px,30vw,220px);margin:4px 0';
      const bondCv = el('canvas');
      bondCv.setAttribute('role', 'img');
      bondCv.setAttribute('aria-label', 'İki silüet arasında ışıklı bir bağ: bugünkü sen ve olmayı denediğin sen. Sembolik görsel.');
      bondWrap.append(bondCv);
      stack.append(bondWrap);
      createBondScene(bondCv);
    }

    /* AXI + soru */
    const axi = createAxi({ size: 56 });
    axi.set('space');
    const qWrap = el('div', 'stack');
    qWrap.style.justifyItems = 'center';
    qWrap.style.textAlign = 'center';
    const q = el('h2', '', d.q);
    q.style.fontSize = 'clamp(20px,5vw,26px)';
    const hint = el('p', 'small muted', d.hint);
    hint.style.maxWidth = '440px';
    qWrap.append(axi.root, q, hint);
    stack.append(qWrap);

    /* cevap alanı */
    const field = el('div', 'field');
    const ta = el('textarea');
    ta.rows = 4; ta.maxLength = 4000;
    ta.placeholder = 'Buraya yaz… Boş bırakmak da bir cevap; yarın dönebilirsin.';
    const entry = store.state.protocol21.entries[viewing];
    setInputValue(ta, entry?.answer || '');
    ta.addEventListener('focus', () => axi.set('listen'));
    ta.addEventListener('blur', () => axi.set('space'));
    ta.addEventListener('input', () => {
      store.update((st) => {
        const e = st.protocol21.entries[viewing] || (st.protocol21.entries[viewing] = {});
        e.answer = ta.value.slice(0, 4000);
        e.at = localDay();
        // Günün cevabı ilgili kazı alanını besler (ortak veri)
        if (d.writes) {
          // Kullanıcının elle düzenlemesini ezme: yalnız bu güne ait [Gn] satırı güncellenir.
          const tag = `[G${viewing}] `;
          const lines = (st.fields[d.writes] || '').split('\n').filter(l => !l.startsWith(tag));
          if (e.answer) lines.push(tag + e.answer.replace(/\n/g, ' '));
          st.fields[d.writes] = lines.join('\n').slice(0, 4000).trim();
        }
      }, 'protocol');
      meta.textContent = ta.value.length ? `${ta.value.length} / 4000 · kaydedildi` : '';
    });
    const meta = el('div', 'field-meta');
    field.append(ta, meta);
    stack.append(field);

    /* günün eylemi */
    const actCard = el('div', 'card dim');
    actCard.style.color = 'var(--ink)';
    actCard.append(el('div', 'eyebrow', 'GÜNÜN EYLEMİ'), el('p', '', d.action));
    const actRow = el('div', 'row');
    actRow.style.marginTop = '10px';
    const didIt = btn('btn sage small-btn', 'Yaptım', () => {
      store.update((st) => {
        const e = st.protocol21.entries[viewing] || (st.protocol21.entries[viewing] = {});
        e.actionDone = true;
        if (viewing === rawDay) {
          const log = st.axiom.logs[localDay()] || (st.axiom.logs[localDay()] = {});
          log.core = true;
        }
      }, 'protocol');
      axi.set('celebrate', { revertMs: 1000 });
      toast('Yaptın. Bu sayılır.');
      render();
    });
    if (store.state.protocol21.entries[viewing]?.actionDone) {
      didIt.disabled = true; didIt.textContent = 'Yapıldı ✓';
    }
    actRow.append(didIt, btn('btn quiet', 'Bugüne git', () => navigate('/bugun')));
    actCard.append(actRow);
    stack.append(actCard);

    /* otopilot kesmesi */
    const int = el('details', 'fold card dim');
    int.style.color = 'var(--ink)';
    const sum = el('summary', '', 'Gün içi otopilot kesmesi');
    const iq = INTERRUPTS21[(viewing - 1) % INTERRUPTS21.length];
    int.append(sum, el('p', 'small', iq),
      el('p', 'small muted', 'Saatler öneridir; bildirim kurulmaz. İstersen telefonuna kendin bir hatırlatma koy (ör. 15:15).'));
    stack.append(int);

    if (viewing === 21) {
      const fin = btn('btn block', 'Hayat oyunu haritamı gör', () => navigate('/oyun'));
      stack.append(fin);
    }
    stack.append(el('p', 'small muted', AXI_TAG));
  }

  render();
  return null;
}
