/**
 * Nefes & Odak — üç rehberli seans. Gerçek zamanlayıcı: başlat/duraklat/devam/
 * yeniden başlat/bitir. Sayfa veya sekme değişince duraklar. Ritim zorlayıcı
 * değil; doğal nefese dönmek her zaman mümkün ve sayılır.
 * Ses varsayılan kapalı; frekanslar yalnızca ses tasarımı seçimidir.
 */
import { el, btn, toast } from '../ui/dom.js';
import { createAxi } from '../ui/axi.js';
import { makeScene, buildTopbar } from '../app/app.js';
import { store } from '../app/store.js';

const SESSIONS = [
  { key: 0, name: 'Sakin nefes', sub: 'Kimlik tehdidini fark et', dur: 120,
    desc: 'Yavaş nefes al; savunma yükselirse sadece fark et. Tehdit hissi bedende bir sinyaldir, emir değil.' },
  { key: 1, name: 'Görsel odak', sub: 'Otopilot kırıcı', dur: 90,
    desc: 'Gözlerini tek noktada tut; dikkat kaçınca nazikçe geri getir. Kaçış sayısı başarısızlık değil, veridir.' },
  { key: 2, name: 'Yeni yönün', sub: 'Anti-vizyon → vizyon', dur: 180,
    desc: 'Önce eski döngüyü, sonra istediğin günü, sonra tek bir adımı gör.' }
];

export function breathView({ app, navigate, threads }) {
  const { scene, body } = makeScene({ light: false, mode: 'breath', nav: true, activePath: '/nefes' });
  const { bar, actions } = buildTopbar({});
  scene.prepend(bar);
  app.append(scene);

  let selected = 0, remaining = SESSIONS[0].dur, running = false, timer = 0, lastTick = 0;

  const soundB = btn('btn ghost small-btn', '', toggleSound, { 'aria-pressed': 'false' });
  actions.append(soundB);
  let audioCtx = null;
  function renderSound() {
    const on = !!store.state.prefs?.sound;
    soundB.textContent = on ? 'Ses: açık' : 'Ses: kapalı';
    soundB.setAttribute('aria-pressed', String(on));
  }
  function toggleSound() {
    store.update((s) => { s.prefs = s.prefs || {}; s.prefs.sound = !s.prefs.sound; }, 'prefs');
    renderSound();
    if (store.state.prefs.sound) chime(432);
  }
  function chime(freq) {
    if (!store.state.prefs?.sound) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.frequency.value = freq; o.type = 'sine';
      g.gain.setValueAtTime(0.0001, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.09, audioCtx.currentTime + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.9);
      o.connect(g).connect(audioCtx.destination);
      o.start(); o.stop(audioCtx.currentTime + 1);
    } catch { /* ses yoksa sessiz devam */ }
  }

  const stack = el('div', 'stack');
  stack.style.justifyItems = 'center';
  body.append(stack);

  const head = el('div');
  head.style.textAlign = 'center';
  head.append(el('div', 'eyebrow', 'NEFES & ODAK'));
  const h = el('h1', '', 'Kısa bir iç alan');
  h.style.cssText = 'font-size:clamp(26px,6vw,34px);margin-top:6px';
  head.append(h);
  stack.append(head);

  const opts = el('div', 'row');
  opts.style.justifyContent = 'center';
  SESSIONS.forEach((s, i) => {
    const b = btn('btn ghost small-btn', `${s.name} · ${s.dur / 60} dk`, () => selectSession(i), { 'aria-pressed': String(i === selected) });
    opts.append(b);
  });
  stack.append(opts);

  const axi = createAxi({ size: 56 });
  const space = el('div', 'breath-space');
  const ring = el('div', 'breath-ring animate');
  const txt = el('div', 'breath-text');
  const word = el('strong', '', 'Hazır olunca');
  const count = el('span', 'mono', '');
  txt.append(word, count);
  space.append(ring, txt);
  const desc = el('p', 'muted');
  desc.style.cssText = 'max-width:440px;text-align:center;min-height:52px';
  const status = el('p', 'small muted');
  status.setAttribute('role', 'status');

  const controls = el('div', 'row');
  controls.style.justifyContent = 'center';
  const mainB = btn('btn', 'Başlat', toggleRun);
  const resetB = btn('btn ghost', 'Yeniden başlat', resetSession);
  const escapeB = btn('btn quiet', 'Doğal nefesime dönüyorum — bırak', () => { finish(false); });
  controls.append(mainB, resetB);
  stack.append(axi.root, space, desc, controls, escapeB, status,
    el('p', 'small muted', 'Ritim zorlayıcı gelirse bırakmak her zaman mümkün — o da sayılır. Sesler yalnızca ses tasarımıdır; iyileştirme iddiası yok.'));

  function selectSession(i) {
    selected = i; stopTimer();
    remaining = SESSIONS[i].dur;
    [...opts.children].forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    render();
  }

  function fmt(sec) {
    const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  function render() {
    const s = SESSIONS[selected];
    desc.textContent = s.desc;
    count.textContent = fmt(remaining);
    mainB.textContent = running ? 'Duraklat' : (remaining < s.dur && remaining > 0 ? 'Devam' : 'Başlat');
    if (!running) { word.textContent = remaining === s.dur ? 'Hazır olunca' : 'Duraklatıldı'; }
  }

  let breathPhase = false;
  function tick() {
    const now = performance.now();
    const dt = (now - lastTick) / 1000;
    lastTick = now;
    remaining = Math.max(0, remaining - dt);
    count.textContent = fmt(remaining);
    const s = SESSIONS[selected];
    const elapsed = s.dur - remaining;
    if (selected === 0) {
      const p = elapsed % 10;
      const inPhase = p < 4;
      if (inPhase !== breathPhase) {
        breathPhase = inPhase;
        word.textContent = inPhase ? 'Nefes al' : 'Nefes ver';
        ring.style.transitionDuration = inPhase ? '4s' : '6s';
        ring.style.transform = inPhase ? 'scale(1.15)' : 'scale(.8)';
      }
    } else if (selected === 1) {
      word.textContent = ['Noktayı tut', 'Kaçarsa geri getir', 'Yumuşak bak'][Math.floor(elapsed / 15) % 3];
      ring.style.transform = 'scale(1)';
    } else {
      const t = elapsed / s.dur;
      word.textContent = t < 0.2 ? 'Eski döngüyü fark et' : t < 0.7 ? 'Yeni gününü hayal et' : 'Tek bir adım seç';
    }
    if (remaining <= 0) finish(true);
  }

  function toggleRun() {
    if (running) { pause(); return; }
    if (remaining <= 0) { remaining = SESSIONS[selected].dur; }
    running = true;
    lastTick = performance.now();
    timer = setInterval(tick, 100);
    axi.set('breathe'); axi.breathCycle(selected === 0 ? 10 : 6);
    chime(432);
    render();
  }
  function pause() { running = false; clearInterval(timer); render(); status.textContent = 'Duraklatıldı.'; }
  function stopTimer() { running = false; clearInterval(timer); }
  function resetSession() { stopTimer(); remaining = SESSIONS[selected].dur; axi.set('idle'); render(); status.textContent = ''; }

  function finish(completed) {
    stopTimer();
    const wasFull = completed;
    remaining = 0;
    render();
    axi.set(completed ? 'celebrate' : 'idle', { revertMs: 1100 });
    if (completed) chime(432);
    store.update((s) => {
      if (!Array.isArray(s.sessions)) s.sessions = [false, false, false];
      if (!s.sessions[selected]) s.sessions[selected] = true;
      else if (wasFull) toast('Bu seans bugün zaten işaretliydi — yine de iyi geldiyse ne güzel.');
    }, 'sessions');
    status.textContent = completed ? 'Seans tamamlandı. Bugüne dönebilirsin.' : 'Bıraktın — bu da sayılır.';
  }

  const onVis = () => { if (document.hidden && running) pause(); };
  document.addEventListener('visibilitychange', onVis);

  selectSession(0); renderSound();
  return () => { stopTimer(); document.removeEventListener('visibilitychange', onVis); };
}
