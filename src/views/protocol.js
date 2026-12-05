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
import { IMG, characterSrc } from '../ui/character.js';
import { isPremium, openPaywall } from '../logic/premium.js';

export function protocolView({ app, navigate, threads }) {
  const s0 = store.state;
  const started = s0.protocol21?.startedAt;

  if (!started) return renderIntro({ app, navigate, threads });
  return renderDay({ app, navigate, threads });
}

function renderIntro({ app, navigate, threads }) {
  const { scene, body } = makeScene({ nav: true, activePath: '/protokol' });
  const { bar } = buildTopbar();
  scene.prepend(bar);
  app.append(scene);

  const hero = el('div', 'prog-hero');
  const im = document.createElement('img'); im.src = IMG.cover21; im.alt = '';
  const ch = document.createElement('img'); ch.src = characterSrc(); ch.alt = ''; ch.className = 'prog-hero-char';
  const ht = el('div', 'prog-hero-text');
  ht.append(el('span', 'prog-badge', '21 GÜN'), el('h1', '', '21 Günde Kendini Değiştir'));
  hero.append(im, ch, ht);

  const sub = el('p', 'lead', 'Günde 10–15 dakika: bir sabah sorusu, küçük bir eylem, kısa bir akşam gözlemi. Önce dürüst bakış, sonra deney, sonra yön.');

  const phases = el('article', 'card');
  phases.append(el('div', 'eyebrow', 'ÜÇ HAFTA'));
  PHASES21.forEach((p, i) => {
    const row = el('div', 'phase-row' + (i === 0 ? ' active' : ''));
    row.append(el('span', 'phase-dot'));
    const tx = el('div');
    tx.append(el('strong', '', `Gün ${p.days[0]}–${p.days[1]} · ${p.name}`), el('small', '', `${p.sub} — ${p.tone}`));
    row.append(tx);
    phases.append(row);
  });

  const honest = el('p', 'small muted center', '21 gün bir çalışma çerçevesi — "21 günde alışkanlık oluşur" iddiası değil. Gün kaçırmak süreci bozmaz.');

  const start = btn('btn block', 'Bugün 1. gün olsun', () => {
    store.update((s) => {
      s.protocol21.startedAt = localDay();
      // Protokol, 90 günlük yolculuğun Boşalt fazıyla hizalanır: yolculuk başlamadıysa birlikte başlat (açık onayla).
    }, 'protocol');
    toast('Protokol başladı. Gün 1 seni bekliyor.');
    renderAgain(app, navigate, threads);
  });
  const stack = el('div', 'stack');
  stack.append(hero, sub, phases, start, honest);
  body.append(stack);
  return null;
}

function renderAgain(app, navigate, threads) {
  for (const child of [...app.children]) if (child.tagName !== 'CANVAS') child.remove();
  renderDay({ app, navigate, threads });
}

function renderDay({ app, navigate, threads }) {
  const { scene, body } = makeScene({ nav: true, activePath: '/protokol' });
  const { bar } = buildTopbar({});
  scene.prepend(bar);
  app.append(scene);

  const s = store.state;
  const startDate = s.protocol21.startedAt;
  const rawDay = axDay(startDate, localDay());
  const premium = isPremium();
  const maxView = premium ? 21 : 3; // ilk 3 gün ücretsiz, tam deneyim (PAYWALL.md §4)
  let viewing = Math.min(Math.max(rawDay, 1), 21, maxView);
  const completedAll = rawDay > 21;

  const stack = el('div', 'stack');
  body.append(stack);

  function render() {
    stack.replaceChildren();
    const d = day21(viewing);
    const ph = phase21(viewing);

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
    const gateNext = !premium && viewing >= 3 && rawDay > 3; // Gün 4'ü açma dokunuşu = paywall
    const nxt = btn('btn quiet', gateNext ? 'Gün 4\u2019ü aç →' : 'Sonraki →', () => {
      if (gateNext) { openPaywall(navigate, '21g'); return; }
      viewing = Math.min(Math.min(rawDay, 21), viewing + 1, maxView); render();
    });
    nxt.disabled = !gateNext && viewing >= Math.min(rawDay, 21, maxView);
    navRow.append(prev, nxt);
    stack.append(navRow);

    /* Premium kapısı: bugünün günü 4+ ama kilitli */
    if (!premium && rawDay > 3) {
      const gate = el('article', 'card pw-gate');
      gate.append(el('div', 'eyebrow', 'GÜN ' + Math.min(rawDay, 21) + ' SENİ BEKLİYOR'),
        el('p', 'small', '3 günlük ücretsiz bölümü tamamladın. Gün 4\u201321 protokolü, AXI mesajları ve ilerleme takibi Premium ile devam ediyor. İlk üç gündeki yazıların cihazında güvende; kaldığın yerden sürersin.'),
        btn('btn block', 'Devam etmek için Premium', () => openPaywall(navigate, '21g')));
      stack.append(gate);
    } else if (!premium && viewing === 3 && store.state.protocol21.entries[3]?.actionDone && !store.ui.p21InfoSeen) {
      /* Gün 3 kutlaması + premium ön-bilgi (kapatılabilir, dayatmaz) */
      const cel = el('article', 'card pw-gate');
      const x = btn('pw-gate-x', '✕', () => { store.setUi({ p21InfoSeen: true }); cel.remove(); }, { 'aria-label': 'Kapat' });
      cel.append(x, el('div', 'eyebrow', '3 GÜNDÜR BURADASIN'),
        el('p', 'small', 'Üç gündür her gün geldin — çoğu başlangıçtan uzun sürdü. Yarın Gün 4: oradan itibaren protokol Premium ile devam ediyor.'),
        btn('btn sage small-btn', 'Premium\u2019u gör', () => openPaywall(navigate, '21g')));
      stack.append(cel);
    }

    /* Anti-vizyon ↔ vizyon günlerinde bağ sahnesi */
    if ([4, 5, 7, 8, 14].includes(viewing)) {
      const bondWrap = el('div', 'canvas-wrap');
      bondWrap.style.cssText = 'height:clamp(160px,30vw,220px);margin:4px 0;background:#10231c;border-radius:20px;overflow:hidden';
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
      toast('Tamamlandı. İlerlemen kaydedildi.');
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
