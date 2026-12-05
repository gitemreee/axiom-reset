/**
 * Azalt — "Şu an ne ağır geliyor?" duygu kartları ve kısa rehberli mini seanslar.
 * Terapi değildir; her seans bırakılabilir ve bu da sayılır. Kriz desteği değildir.
 */
import { el, btn, toast } from '../ui/dom.js';
import { createAxi } from '../ui/axi.js';
import { makeScene, buildTopbar } from '../app/app.js';
import { store } from '../app/store.js';
import { DISCLAIMERS } from '../content/strings.js';

const MOODS = [
  { key: 'stres', name: 'Stres', dur: 120, c: ['#e3f4ec', '#ffffff', '#8fd3b866'],
    cues: ['Omuzlarını bırak; nefesi karnına indir', 'Nefes al… 4 · tut… 2 · ver… 6', 'Stres bedende bir dalga; izle, geçiyor'] },
  { key: 'endise', name: 'Endişe', dur: 240, c: ['#e3f4ec', '#ffffff', '#A7C8B166'],
    cues: ['Şu an, bu odada ne var? 5 şey say', 'Endişe gelecekte yaşar; nefes şimdide', 'Kontrolünde olan tek küçük adım ne?'] },
  { key: 'ofke', name: 'Öfke', dur: 180, c: ['#fdeee4', '#ffffff', '#e0a97d66'],
    cues: ['Çeneni ve ellerini gevşet', 'Uzun ver: 4 al, 8 ver', 'Öfke bir sinyal; emir değil'] },
  { key: 'kalabalik', name: 'Zihin kalabalığı', dur: 180, c: ['#e3f4ec', '#ffffff', '#8fd3b866'],
    cues: ['Her düşünceyi bir rafa koy; rafta kalsın', 'Tek bir şeye dön: nefesin', 'Sonrası için tek not al, bırak'] },
  { key: 'yorgunluk', name: 'Yorgunluk', dur: 120, c: ['#e3f4ec', '#ffffff', '#8fc9ab66'],
    cues: ['Gözlerini yumuşat; ekrandan uzaklaş', 'Üç derin nefes; acele yok', 'Bugün 2 dakikalık hali yeter'] },
  { key: 'odaksizlik', name: 'Odaksızlık', dur: 180, c: ['#fdf6e4', '#ffffff', '#dcc07a66'],
    cues: ['Tek noktaya bak; kaçarsa nazikçe getir', 'Kaçış sayısı veridir, suç değil', 'Dönünce ilk 2 dakikaya başla'] }
];

export function reduceView({ app, navigate }) {
  const { scene, body } = makeScene({ nav: true, activePath: '/azalt' });
  const { bar } = buildTopbar();
  scene.prepend(bar);
  app.append(scene);

  const stack = el('div', 'stack');
  body.append(stack);

  let timer = 0, running = false, lastTick = 0, remaining = 0, active = null;

  const head = el('div');
  head.append(el('div', 'eyebrow', 'AZALT'));
  const h = el('h1', '', 'Şu an ne ağır geliyor?');
  h.style.cssText = 'font-size:clamp(24px,5.6vw,32px);margin-top:6px';
  head.append(h, el('p', 'small muted', 'Kısa bir alan aç: 2–4 dakikalık rehberli duraklar. Terapi değildir; istediğin an bırakabilirsin — o da sayılır.'));
  stack.append(head);

  const grid = el('div', 'mood-grid');
  stack.append(grid);

  const player = el('article', 'card dark-player');
  player.hidden = true;
  stack.append(player);
  stack.append(el('p', 'small muted', DISCLAIMERS.general));

  for (const m of MOODS) {
    const c = btn('mood-card', '', () => openSession(m));
    c.style.setProperty('--m1', m.c[0]);
    c.style.setProperty('--m2', m.c[1]);
    c.style.setProperty('--m3', m.c[2]);
    c.append(el('span', 'orb'), el('strong', '', m.name), el('small', '', Math.round(m.dur / 60) + ' dk'));
    grid.append(c);
  }

  function fmt(sec) {
    const mm = Math.floor(sec / 60), ss = Math.floor(sec % 60);
    return `${mm}:${String(ss).padStart(2, '0')}`;
  }

  function openSession(m) {
    stopTimer();
    active = m; remaining = m.dur;
    player.hidden = false;
    player.replaceChildren();
    const axi = createAxi({ size: 52 });
    const top = el('div', 'row between');
    top.append(el('div', 'eyebrow', m.name.toUpperCase() + ' · ' + Math.round(m.dur / 60) + ' DK'),
      btn('btn quiet', 'Kapat', () => { stopTimer(); player.hidden = true; }));
    const space = el('div', 'breath-space');
    const ring = el('div', 'breath-ring animate');
    const txt = el('div', 'breath-text');
    const cue = el('strong', '', 'Hazır olunca');
    cue.style.cssText = 'font-size:19px;max-width:220px';
    const count = el('span', 'mono', fmt(remaining));
    txt.append(cue, count);
    space.append(ring, txt);
    const controls = el('div', 'row');
    controls.style.justifyContent = 'center';
    const mainB = btn('btn', 'Başlat', () => {
      if (running) { pause(); mainB.textContent = 'Devam'; return; }
      running = true; lastTick = performance.now();
      mainB.textContent = 'Duraklat';
      axi.set('breathe'); axi.breathCycle(8);
      timer = setInterval(() => {
        const now = performance.now();
        remaining = Math.max(0, remaining - (now - lastTick) / 1000);
        lastTick = now;
        count.textContent = fmt(remaining);
        const elapsed = m.dur - remaining;
        cue.textContent = m.cues[Math.min(m.cues.length - 1, Math.floor(elapsed / (m.dur / m.cues.length)))];
        const ph = elapsed % 10;
        ring.style.transitionDuration = ph < 4 ? '4s' : '6s';
        ring.style.transform = ph < 4 ? 'scale(1.12)' : 'scale(.82)';
        if (remaining <= 0) finish();
      }, 1000);
    });
    const leave = btn('btn quiet', 'Bırak — bu da sayılır', () => { stopTimer(); done(false); });
    leave.style.color = 'var(--muted-on-dark)';
    controls.append(mainB);
    player.append(top, axi.root, space, controls, leave);
    player.scrollIntoView({ behavior: 'smooth', block: 'center' });

    function pause() { running = false; clearInterval(timer); }
    function finish() { stopTimer(); axi.set('celebrate', { revertMs: 1000 }); done(true); }
    function done(full) {
      cue.textContent = full ? 'Tamamlandı. İyi geldiyse ne güzel.' : 'Bıraktın — bu da sayılır.';
      count.textContent = '';
      mainB.textContent = 'Yeniden başlat';
      running = false;
      remaining = m.dur;
      store.update((st) => {
        const d = new Date().toISOString().slice(0, 10);
        const log = st.axiom.logs[d] || (st.axiom.logs[d] = {});
        if (full && !log.care) log.care = true; // donanım dozu sayılır
      }, 'today');
      if (full) toast('Enerji ve öz bakım adımın işaretlendi.');
    }
  }

  function stopTimer() { running = false; clearInterval(timer); }
  const onVis = () => { if (document.hidden) stopTimer(); };
  document.addEventListener('visibilitychange', onVis);
  return () => { stopTimer(); document.removeEventListener('visibilitychange', onVis); };
}
