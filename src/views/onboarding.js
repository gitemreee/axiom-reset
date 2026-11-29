/**
 * Karşılama akışı: AXI → tek anlamlı seçim → görsel tepki → başarı tohumu →
 * ilk 2 dakikalık eylem → kutlama → iki açık yol.
 * Değerlendirme giriş kapısı DEĞİL (docs/URUN-KARARLARI.md).
 */
import { el, btn, append, icon, toast } from '../ui/dom.js';
import { createAxi, axiSpeech } from '../ui/axi.js';
import { WELCOME, NEEDS, AFTER_ACTION, PATHS, DISCLAIMERS, AXI_TAG } from '../content/strings.js';
import { makeScene } from '../app/app.js';
import { store } from '../app/store.js';
import { localDay } from '../logic/journey.js';

export function onboardingView({ app, navigate, threads }) {
  const { scene, body } = makeScene({ light: false, mode: 'breath', nav: false });
  body.classList.add('scene-center');
  app.append(scene);

  const axi = createAxi({ size: 104 });
  let step = 0;
  let need = null;
  let successLine = '';
  let breathTimer = 0;

  const stepsTotal = 5;
  const rail = el('div', 'progress-rail');
  rail.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < stepsTotal; i++) rail.append(el('i'));
  function setProgress(n) {
    [...rail.children].forEach((seg, i) => seg.style.setProperty('--p', i < n ? 1 : 0));
  }

  const stage = el('div', 'stack');
  stage.style.width = '100%';
  stage.style.maxWidth = '520px';
  stage.style.justifyItems = 'center';
  body.append(rail, axi.root, stage);

  function swap(...nodes) {
    stage.replaceChildren(...nodes);
    stage.animate?.([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }],
      { duration: 300, easing: 'cubic-bezier(.22,.9,.3,1)' });
  }

  /* 1 — Karşılama */
  function stepGreet() {
    setProgress(1);
    axi.set('greet', { revertMs: 900 });
    const start = btn('btn', 'Başlayalım', stepNeed);
    start.style.marginTop = '8px';
    const disclaimer = el('p', 'small muted', DISCLAIMERS.general);
    disclaimer.style.maxWidth = '440px';
    const dataNote = el('p', 'small muted', DISCLAIMERS.data);
    swap(axiSpeech(WELCOME.greet), el('p', 'muted', WELCOME.notExam), start, disclaimer, dataNote);
  }

  /* 2 — Tek anlamlı seçim */
  function stepNeed() {
    setProgress(2);
    axi.set('listen');
    const h = el('h1', '', WELCOME.ask);
    h.style.fontSize = 'clamp(26px,6vw,34px)';
    const list = el('div', 'choice-list');
    for (const n of NEEDS) {
      const c = btn('choice', '', () => {
        c.classList.add('picked');
        c.setAttribute('aria-pressed', 'true');
        need = n;
        threads?.setMode(n.scene);
        setTimeout(stepReact, 260); // mikro onay → otomatik ilerleme
      });
      const g = el('span', 'glyph'); g.append(icon(n.glyph));
      const t = el('span', '', n.title);
      t.append(el('small', '', n.small));
      c.append(g, t);
      list.append(c);
    }
    swap(h, list);
  }

  /* 3 — Görsel tepki + başarı tohumu */
  function stepReact() {
    setProgress(3);
    axi.set('point', { revertMs: 600 });
    setTimeout(() => threads?.setMode(need.sceneAfter), 900);
    const speech = axiSpeech(need.axi, { tag: AXI_TAG });
    const q = el('h2', '', 'Senin için başarı ne olurdu?');
    q.style.marginTop = '10px';
    const hint = el('p', 'small muted', 'Tek cümle yeter. Boş da bırakabilirsin — sonra her zaman yazabilirsin.');
    const input = el('textarea');
    input.maxLength = 500;
    input.rows = 2;
    input.placeholder = 'Benim için başarı…';
    input.addEventListener('focus', () => axi.set('listen'));
    const next = btn('btn block', 'Devam', () => {
      successLine = input.value.trim();
      stepAction();
    });
    const skip = btn('btn quiet', 'Şimdilik geç', () => { successLine = ''; stepAction(); });
    swap(speech, q, hint, input, next, skip);
  }

  /* 4 — İlk küçük eylem */
  function stepAction() {
    setProgress(4);
    axi.set('space');
    const a = need.action;
    const h = el('h2', '', a.title);
    const p = el('p', 'muted', a.desc);
    p.style.maxWidth = '440px';

    if (need.key === 'nefes') {
      // 1 dakikalık gerçek nefes mini seansı
      const space = el('div', 'breath-space');
      const ring = el('div', 'breath-ring animate');
      const txt = el('div', 'breath-text');
      const word = el('strong', '', 'Hazır olunca');
      const count = el('span', 'mono', '60 sn');
      txt.append(word, count);
      space.append(ring, txt);
      let remaining = 60; let phaseIn = true; let running = false;
      const startB = btn('btn', 'Başlat', () => {
        if (running) return;
        running = true; startB.hidden = true;
        axi.set('breathe'); axi.breathCycle(8);
        const cycle = () => {
          if (!running) return;
          phaseIn = !phaseIn;
          word.textContent = phaseIn ? 'Nefes al' : 'Nefes ver';
          ring.style.transform = phaseIn ? 'scale(1.12)' : 'scale(.8)';
          ring.style.transitionDuration = '4s';
        };
        phaseIn = false; cycle();
        breathTimer = setInterval(() => {
          remaining -= 1;
          count.textContent = remaining + ' sn';
          if (remaining % 4 === 0) cycle();
          if (remaining <= 0) { clearInterval(breathTimer); running = false; stepDone(); }
        }, 1000);
      });
      const escape = btn('btn quiet', 'Kendi nefesime dönüyorum — bu da sayılır', () => {
        clearInterval(breathTimer); running = false; stepDone();
      });
      swap(h, p, space, startB, escape);
    } else {
      const doneB = btn('btn sage block', 'Yaptım (2 dakika yeter)', stepDone);
      const laterB = btn('btn quiet', 'Şimdi değil, kartıma ekle', () => stepDone(false));
      swap(h, p, doneB, laterB);
    }
  }

  /* 5 — Kutlama + yollar */
  function stepDone(completed = true) {
    setProgress(5);
    clearInterval(breathTimer);
    const today = localDay();
    store.update((s) => {
      if (successLine) s.axiom.goal = successLine;
      const log = s.axiom.logs[today] || (s.axiom.logs[today] = {});
      if (completed) { log.core = true; }
      if (!completed) {
        // karta ekle: ilk görev olarak öner (kullanıcının açık seçimiyle geldi)
        if (!s.fields.daily) s.fields.daily = need.action.title;
      }
    });
    store.setUi({ onboarded: true, need: need.key });
    store.markSeen();

    if (completed) {
      axi.set('celebrate', { revertMs: 1100 });
      threads?.setMode(need.key === 'baslangic' ? 'path' : 'rhythm');
    }
    const big = el('h1', '', completed ? AFTER_ACTION.done : 'Kartına eklendi.');
    big.style.fontSize = 'clamp(28px,7vw,40px)';
    const sub = el('p', 'muted', completed ? AFTER_ACTION.framing : 'İstediğin an 2 dakikalık hâliyle başlayabilirsin.');
    const ask = el('p', '', AFTER_ACTION.next);
    ask.style.marginTop = '6px';

    const list = el('div', 'choice-list');
    const p0 = btn('choice', '', () => { navigate('/kesif'); });
    p0.append(el('span', 'glyph'), el('span', '', '90 günlük planını oluştur'));
    p0.firstChild.append(icon('map'));
    p0.lastChild.append(el('small', '', 'Kısa tanışma + 31 soru (~8 dk). AXI cevaplarından sana özel 90 günlük eylem planını çıkarır; PDF olarak da alırsın.'));
    const p1 = btn('choice', '', () => { navigate('/protokol'); });
    p1.append(el('span', 'glyph'), el('span', '', PATHS.protocol.title));
    p1.firstChild.append(icon('spark'));
    p1.lastChild.append(el('small', '', PATHS.protocol.desc));
    list.append(p0, p1);
    const justToday = btn('btn quiet', 'Bugünlük bu kadar — kartıma git', () => navigate('/bugun'));
    swap(big, sub, ask, list, justToday);
  }

  stepGreet();
  return () => clearInterval(breathTimer);
}
