/**
 * 90 günlük yolculuk — Alan aç (1–L) · Yeni rutin (L+1–63) · Sürdür (64–90).
 * Gün kaçırmak ilerlemeyi silmez; kırmızı yok, sıfırlanan seri yok.
 */
import { el, btn, toast, setInputValue } from '../ui/dom.js';
import { makeScene, buildTopbar } from '../app/app.js';
import { store } from '../app/store.js';
import { localDay, axDay, axDate, phaseFor, dayState, countPracticeDays } from '../logic/journey.js';
import { PHASE, PHASE_TRIO } from '../content/terms.js';

export function journeyView({ app, navigate, threads }) {
  const { scene, body } = makeScene({ light: true, nav: true, activePath: '/yolculuk', wide: true });
  const { bar } = buildTopbar({ light: true });
  scene.prepend(bar);
  app.append(scene);

  const stack = el('div', 'stack');
  body.append(stack);

  function render() {
    stack.replaceChildren();
    const s = store.state;
    const a = s.axiom;
    const L = a.assessment?.L || 21;

    const head = el('div');
    head.append(el('div', 'eyebrow', '90 GÜNLÜK YOLCULUK'));
    const h = el('h1', '', PHASE_TRIO);
    h.style.cssText = 'font-size:clamp(26px,6vw,34px);margin-top:6px';
    head.append(h, el('p', 'small muted', 'Süreler bir çalışma çerçevesi; değişimin son tarihi değil. Bir gün kaçırınca ilerlemen silinmez.'));
    stack.append(head);

    if (!a.start) {
      const c = el('article', 'card');
      c.append(el('h3', '', 'Yolculuk henüz başlamadı'),
        el('p', 'small muted', 'Başlatmak sana bağlı — kendiliğinden başlamaz. Önce tek cümlelik bir yönün olsun yeter.'));
      const b = btn('btn', 'Yolculuğumu başlat', () => {
        if (!(store.state.axiom.goal || '').trim()) { toast('Önce bir yön cümlesi: Keşif ya da karşılamadaki "başarı" sorusu.'); return; }
        store.update((st) => { st.axiom.start = localDay(); }, 'journey');
        render();
      });
      b.style.marginTop = '12px';
      c.append(b);
      stack.append(c);
      return;
    }

    const day = axDay(a.start, localDay());
    const phase = phaseFor(Math.min(day, 91), L);
    const total = countPracticeDays(a.logs, a.start);

    const card = el('article', 'card');
    const ch = el('div', 'card-head');
    ch.append(el('h3', '', `Gün ${Math.min(day, 90)} / 90`), el('span', 'pill', `Toplam pratik: ${total} gün`));
    card.append(ch);

    const track = el('div', 'phase-track');
    const phases = [
      [PHASE.bosalt.name, `1–${L}. gün`, 'bosalt'],
      [PHASE.kodla.name, `${L + 1}–63. gün`, 'kodla'],
      [PHASE.sabitle.name, '64–90. gün', 'sabitle']
    ];
    for (const [name, range, key] of phases) {
      const d = el('div', phase === key ? 'active' : '');
      d.append(el('strong', '', name), document.createTextNode(range));
      track.append(d);
    }
    card.append(track);

    const grid = el('div', 'day-grid');
    for (let i = 0; i < 90; i++) {
      const date = axDate(a.start, i);
      const log = a.logs[date];
      const status = dayState(log);
      const cell = el('span', 'day-cell' +
        (status === 'done' ? ' done' : status === 'partial' ? ' partial' : '') +
        (i + 1 === day ? ' today' : ''), String(i + 1));
      cell.title = `${date} · ` + (status === 'done' ? 'çekirdek + gözlem ✓' : status === 'partial' ? 'kısmi kayıt' : i + 1 > day ? 'gelecek' : 'kayıt yok');
      grid.append(cell);
    }
    card.append(grid,
      el('p', 'small muted', 'Dolu: çekirdek eylem + akşam gözlemi · Noktalı: kısmi kayıt (kanıt satırı da sayılır) · Boş günler suç değil, boşluk.'));
    card.lastChild.style.marginTop = '12px';
    stack.append(card);

    /* haftalık rota düzeltmesi + bekleme listesi */
    const grid2 = el('div', 'grid2');
    const wCard = el('article', 'card');
    wCard.append(el('h3', '', 'Haftalık rota düzeltmesi'),
      el('p', 'small muted', 'Ne işe yaradı? Neyi küçülteceğim? Hangi yükü kalıcı bırakacağım?'));
    const wTa = el('textarea');
    wTa.rows = 4; wTa.maxLength = 4000;
    setInputValue(wTa, a.weekly || '');
    wTa.addEventListener('input', () => store.update((st) => { st.axiom.weekly = wTa.value.slice(0, 4000); }, 'journey-notes'));
    wCard.append(wTa);
    const waitCard = el('article', 'card');
    waitCard.append(el('h3', '', 'Bekleme listem'),
      el('p', 'small muted', 'Şimdilik seçmediğin fikirler silinmez; burada bekler.'));
    const waitTa = el('textarea');
    waitTa.rows = 4; waitTa.maxLength = 4000;
    setInputValue(waitTa, a.waiting || '');
    waitTa.addEventListener('input', () => store.update((st) => { st.axiom.waiting = waitTa.value.slice(0, 4000); }, 'journey-notes'));
    waitCard.append(waitTa);
    grid2.append(wCard, waitCard);
    stack.append(grid2);

    const exportB = btn('btn ghost', 'Planımı yazdır / PDF', () => window.print());
    stack.append(exportB);
  }

  render();
  const unsub = store.subscribe((scope) => { if (scope === 'sync' || scope === 'day') render(); });
  return () => unsub();
}
