/**
 * Yaşam kodu keşfi — 31 soru, ekran başına tek soru, bölümlü ilerleme.
 * FIX #3: yanıtlar draftAnswers'ta tutulur; sonuç yalnız "bitir"de yazılır.
 * Sonuç bir tanı değil; başlangıç fotoğrafı. Kimlik cümlesi asla dayatılmaz.
 */
import { el, btn, toast } from '../ui/dom.js';
import { createAxi, axiSpeech } from '../ui/axi.js';
import { makeScene, buildTopbar } from '../app/app.js';
import { store } from '../app/store.js';
import { AXI_QUESTIONS, AXI_SECTIONS, AXI_PROFILES, assessmentComplete } from '../logic/questions.js';
import { assess } from '../logic/derive.js';
import { crisisMatch } from '../logic/crisis.js';
import { DISCLAIMERS, AXI_TAG } from '../content/strings.js';
import { createBrainScene } from '../ui/neuro.js';

export function assessView({ app, navigate, threads }) {
  const { scene, body } = makeScene({ light: false, mode: 'loosen', nav: true, activePath: '/kesif' });
  const { bar } = buildTopbar({});
  scene.prepend(bar);
  app.append(scene);

  const stack = el('div', 'stack');
  stack.style.justifyItems = 'stretch';
  body.append(stack);

  const s0 = store.state;
  const hasResult = !!s0.axiom.assessment;
  let draft = { ...(s0.axiom.draftAnswers || {}) };
  let idx = clampIdx(s0.axiom.quizIndex || 0);
  let mode = hasResult && !Object.keys(draft).length ? 'result' : 'intro';
  if (Object.keys(draft).length > 0 && !hasResult) mode = 'quiz';

  function clampIdx(i) { return Math.max(0, Math.min(AXI_QUESTIONS.length - 1, i)); }

  const axi = createAxi({ size: 64 });

  function saveDraft() {
    store.update((s) => {
      s.axiom.draftAnswers = { ...draft };
      s.axiom.quizIndex = idx;
    }, 'assess');
  }

  function render() {
    stack.replaceChildren();
    if (mode === 'intro') renderIntro();
    else if (mode === 'quiz') renderQuestion();
    else renderResult();
  }

  function renderIntro() {
    threads?.setMode('loosen');
    axi.set('greet', { revertMs: 800 });
    const wrap = el('div', 'stack');
    wrap.style.cssText = 'justify-items:center;text-align:center';
    const h = el('h1', '', 'Yaşam kodunu keşfet');
    h.style.fontSize = 'clamp(26px,6vw,36px)';
    const p = el('p', 'muted', '31 kısa soru, yaklaşık 6 dakika. Sonunda günündeki yükü ve alışkanlıklarını altı boyutta görürsün.');
    p.style.maxWidth = '440px';
    const note = el('p', 'small muted', 'Bu bir tanı, kişilik testi veya başarı puanı değil. Yanıtların bir başlangıç fotoğrafı — ve her zaman değiştirilebilir.');
    note.style.maxWidth = '440px';
    const disc = el('p', 'small muted', DISCLAIMERS.general);
    disc.style.maxWidth = '440px';

    const consentRow = el('label', 'row');
    consentRow.style.cssText = 'gap:10px;align-items:flex-start;text-align:left;max-width:440px';
    const cb = el('input');
    cb.type = 'checkbox';
    cb.checked = !!store.state.axiom.consent;
    cb.style.cssText = 'width:20px;height:20px;accent-color:var(--violet);margin-top:3px';
    consentRow.append(cb, el('span', 'small', '18 yaşından büyüğüm; verilerimin yalnızca bu cihazda saklandığını anladım.'));

    const start = btn('btn block', hasResult ? 'Yeniden değerlendir' : (Object.keys(draft).length ? 'Kaldığım yerden devam' : 'Başla (6 dk)'), () => {
      if (!cb.checked) { toast('Devam etmek için kutucuğu işaretle.'); return; }
      store.update((s) => { s.axiom.consent = true; }, 'assess');
      mode = 'quiz';
      render();
    });
    start.style.maxWidth = '380px';
    const resultLink = hasResult ? btn('btn quiet', 'Mevcut sonucumu gör', () => { mode = 'result'; render(); }) : null;
    wrap.append(axi.root, h, p, note, consentRow, start);
    if (resultLink) wrap.append(resultLink);
    wrap.append(disc);
    stack.append(wrap);
  }

  function renderQuestion() {
    const q = AXI_QUESTIONS[idx];
    const sectionTitle = AXI_SECTIONS[q.section] || q.section;
    threads?.setMode(idx < 10 ? 'knot' : idx < 20 ? 'loosen' : 'line');

    const head = el('div');
    head.append(el('div', 'eyebrow', `${sectionTitle} · ${idx + 1} / ${AXI_QUESTIONS.length}`));
    stack.append(head);

    const rail = el('div', 'progress-rail');
    const sections = ['A', 'B', 'C', 'D', 'E'];
    for (const sec of sections) {
      const seg = el('i');
      const qsIn = AXI_QUESTIONS.filter(x => x.section === sec);
      const answered = qsIn.filter(x => draft[x.id] !== undefined).length;
      seg.style.setProperty('--p', qsIn.length ? answered / qsIn.length : 0);
      rail.append(seg);
    }
    stack.append(rail);

    const qWrap = el('div', 'stack');
    qWrap.style.cssText = 'justify-items:center;text-align:center';
    axi.set('space');
    const qEl = el('h2', '', q.text);
    qEl.style.cssText = 'font-size:clamp(20px,5vw,26px);max-width:520px';
    qEl.tabIndex = -1;
    qWrap.append(axi.root, qEl);
    if (q.sub || q.story) qWrap.append(el('p', 'small muted', q.sub || q.story));
    stack.append(qWrap);

    const area = el('div', 'stack');
    stack.append(area);

    const goNext = () => {
      if (idx >= AXI_QUESTIONS.length - 1) { finish(); return; }
      idx = idx + 1; saveDraft(); render();
      setTimeout(() => stack.querySelector('h2')?.focus(), 80);
    };

    if (q.kind === 'single') {
      const list = el('div', 'choice-list');
      for (const opt of q.options) {
        const c = btn('choice', '', () => {
          draft[q.id] = opt.value;
          c.classList.add('picked'); c.setAttribute('aria-pressed', 'true');
          setTimeout(goNext, 230);
        }, { 'aria-pressed': String(draft[q.id] === opt.value) });
        c.append(el('span', '', opt.label), el('span', 'tick', '✓'));
        list.append(c);
      }
      area.append(list);
    } else if (q.kind === 'scale') {
      const row = el('div', 'scale-row');
      for (let v = 1; v <= 5; v++) {
        const c = btn('choice', String(v), () => {
          draft[q.id] = v;
          c.setAttribute('aria-pressed', 'true');
          setTimeout(goNext, 230);
        }, { 'aria-pressed': String(draft[q.id] === v), 'aria-label': `${v} / 5` });
        row.append(c);
      }
      const labels = el('div', 'scale-labels');
      const [lo, hi] = Array.isArray(q.anchors) ? q.anchors : ['Hiç', 'Tamamen'];
      labels.append(el('span', '', lo), el('span', '', hi));
      area.append(row, labels);
    } else if (q.kind === 'grid') {
      const sel = new Set(Array.isArray(draft[q.id]) ? draft[q.id] : []);
      const list = el('div', 'choice-list');
      for (const opt of q.options) {
        const c = btn('choice', '', () => {
          if (sel.has(opt.value)) sel.delete(opt.value); else sel.add(opt.value);
          draft[q.id] = [...sel];
          c.setAttribute('aria-pressed', String(sel.has(opt.value)));
        }, { 'aria-pressed': String(sel.has(opt.value)) });
        c.append(el('span', '', opt.label), el('span', 'tick', '✓'));
        list.append(c);
      }
      const none = btn('btn ghost block', 'Hiçbiri', () => { draft[q.id] = []; goNext(); });
      const next = btn('btn block', 'Devam', () => {
        if (!Array.isArray(draft[q.id])) draft[q.id] = [...sel];
        goNext();
      });
      area.append(list, none, next);
    } else { // text
      const ta = el('textarea');
      ta.rows = 3; ta.maxLength = q.maxLength || 140;
      ta.placeholder = q.placeholder || '';
      ta.value = typeof draft[q.id] === 'string' ? draft[q.id] : '';
      ta.addEventListener('focus', () => axi.set('listen'));
      ta.addEventListener('input', () => { draft[q.id] = ta.value; });
      const next = btn('btn block', 'Devam', () => {
        if (q.required && !(ta.value || '').trim()) { toast('Bu soru küçük bir cümle istiyor — tek cümle yeter.'); ta.focus(); return; }
        draft[q.id] = ta.value;
        goNext();
      });
      const skip = !q.required ? btn('btn quiet', 'Geç', () => { draft[q.id] = ''; goNext(); }) : null;
      area.append(ta, next);
      if (skip) area.append(skip);
    }

    const navRow = el('div', 'row between');
    const back = btn('btn quiet', '← Geri', () => { idx = Math.max(0, idx - 1); saveDraft(); render(); });
    back.disabled = idx === 0;
    const pause = btn('btn quiet', 'Ara ver', () => { saveDraft(); toast('Kaldığın yerden devam edebilirsin.'); navigate('/bugun'); });
    navRow.append(back, pause);
    stack.append(navRow, el('p', 'small muted', AXI_TAG));
  }

  function finish() {
    if (!assessmentComplete(draft)) {
      toast('Birkaç soru boş kalmış görünüyor — eksik olana dönelim.');
      const firstMissing = AXI_QUESTIONS.findIndex(q => draft[q.id] === undefined ||
        (q.kind === 'text' && q.required && !(String(draft[q.id] || '').trim())));
      idx = firstMissing >= 0 ? firstMissing : 0;
      saveDraft(); render();
      return;
    }
    const result = assess(draft);
    store.update((s) => {
      s.axiom.answers = { ...draft };
      s.axiom.assessment = result;
      s.axiom.draftAnswers = {};
      s.axiom.quizIndex = 0;
      if (!s.axiom.goal && typeof draft.c2 === 'string' && draft.c2.trim() && !crisisMatch(draft.c2)) {
        s.axiom.goal = draft.c2.trim();
      }
    }, 'assess');
    draft = {};
    mode = 'result';
    render();
  }

  function renderResult() {
    threads?.setMode('rhythm');
    const s = store.state;
    const a = s.axiom.assessment;
    if (!a) { mode = 'intro'; render(); return; }
    axi.set('celebrate', { revertMs: 1100 });

    const wrap = el('div', 'stack');
    wrap.style.cssText = 'justify-items:center;text-align:center';
    wrap.append(axi.root);
    const profile = AXI_PROFILES[a.derived.profile] || {};
    wrap.append(el('div', 'eyebrow', 'BAŞLANGIÇ FOTOĞRAFIN'));
    const h = el('h1', '', profile.name || 'Haritan hazır');
    h.style.fontSize = 'clamp(28px,7vw,38px)';
    wrap.append(h);
    if (profile.runningCode) {
      const contrast = el('div', 'card dim');
      contrast.style.cssText = 'color:var(--ink);text-align:left;max-width:460px';
      contrast.append(
        el('p', 'small muted', 'Şu an çalışan kod:'),
        el('p', '', '“' + profile.runningCode + '”'),
        el('p', 'small muted', 'Denenebilecek yeni kod:'),
        el('p', '', '“' + profile.newCode + '”'));
      contrast.children[2].style.marginTop = '10px';
      wrap.append(contrast);
    }
    wrap.append(el('p', 'small muted', 'Bu bir çalışma adı ve yanıt deseni — kişilik tanısı değil. Değişebilir; sen değiştirirsin.'));
    stack.append(wrap);

    /* neon beyin — sembolik düzen ↔ gürültü görseli */
    const brainWrap = el('div', 'canvas-wrap');
    brainWrap.style.height = 'clamp(200px,36vw,280px)';
    const brainCv = el('canvas');
    brainCv.setAttribute('role', 'img');
    const orderVal = Math.round(a.derived.ritimEtkin ?? 50);
    const chaosVal = Math.round(a.scores.yuk ?? 50);
    brainCv.setAttribute('aria-label', `Sembolik zihin görseli: düzen tarafı ritim-eşleme öz değerlendirmeni (${orderVal}/100), gürültü tarafı yük öz değerlendirmeni (${chaosVal}/100) yansıtır. Ölçüm değildir.`);
    brainWrap.append(brainCv);
    stack.append(brainWrap);
    createBrainScene(brainCv, () => ({ order: orderVal / 100, chaos: chaosVal / 100 }));
    stack.append(el('p', 'small muted',
      `Soldaki düzen, yanıtlarındaki ritim ve eşlemeden (${orderVal}/100); sağdaki gürültü, yük puanından (${chaosVal}/100) besleniyor. Ortadaki kristal, senin yazacağın kimlik cümlesinin yeri. Bu bir beyin ölçümü değil — öz değerlendirmenin sembolik hâli.`));

    /* radar */
    const cw = el('div', 'canvas-wrap');
    cw.style.height = '280px';
    const cv = el('canvas');
    cv.setAttribute('role', 'img');
    const axes = a.derived.axes;
    cv.setAttribute('aria-label', `Altı boyut: Hafiflik ${axes.hafiflik}, Kapasite ${axes.kapasite}, Sinyal ${axes.sinyal}, Ritim ${axes.ritim}, Eşleme ${axes.esleme}, Gözlem ${axes.gozlem}. 100 üzerinden öz değerlendirme.`);
    cw.append(cv);
    stack.append(cw);
    drawRadar(cv, axes);
    stack.append(el('p', 'small muted', DISCLAIMERS.symbolic));

    /* kimlik cümlesi önerisi — dayatma değil */
    const idCard = el('div', 'card dim');
    idCard.style.color = 'var(--ink)';
    idCard.append(el('div', 'eyebrow', 'KİMLİK CÜMLESİ — SENİN SEÇİMİN'));
    const suggested = profile.newCode || '';
    if (suggested) idCard.append(el('p', 'small muted', 'AXI önerisi (istersen):'), el('p', '', '“' + suggested + '”'));
    const idInput = el('textarea');
    idInput.rows = 2; idInput.maxLength = 300;
    idInput.placeholder = 'Kendi cümleni yaz: "… biri olmayı deniyorum."';
    idInput.value = s.fields.vision?.startsWith('[Kimlik] ') ? s.fields.vision.slice(9) : '';
    const idRow = el('div', 'row');
    const acceptB = suggested ? btn('btn ghost small-btn', 'Öneriyi al', () => { idInput.value = suggested; }) : null;
    const saveB = btn('btn small-btn', 'Cümlemi kaydet', () => {
      const v = idInput.value.trim();
      if (!v) { toast('Önce bir cümle yaz — ya da önerilerden birini al.'); return; }
      store.update((st) => {
        const lines = (st.fields.vision || '').split('\n').filter(l => !l.startsWith('[Kimlik] '));
        lines.unshift('[Kimlik] ' + v);
        st.fields.vision = lines.join('\n').slice(0, 4000);
      }, 'fields');
      toast('Kaydedildi — senin cümlen, senin seçimin.');
    });
    if (acceptB) idRow.append(acceptB);
    idRow.append(saveB);
    idCard.append(idInput, idRow);
    stack.append(idCard);

    /* plan önerisi */
    const L = a.L || 21;
    const planCard = el('div', 'card dim');
    planCard.style.color = 'var(--ink)';
    planCard.append(el('div', 'eyebrow', 'ÖNERİLEN BAŞLANGIÇ'),
      el('p', '', `Boşalt fazı için önerilen süre: ${L} gün.` + (L === 21 ? ' 21 günlük protokolle birebir örtüşüyor.' : ' İstersen 21 günlük protokolü kendi temposunda kullanabilirsin.')),
      el('p', 'small muted', 'Bu bir çalışma planı; biyolojik bir zorunluluk veya garanti değil.'));
    const goP = btn('btn small-btn', 'Protokole başla', () => navigate('/protokol'));
    goP.style.marginTop = '10px';
    planCard.append(goP);
    stack.append(planCard);

    const redo = btn('btn quiet', 'Yanıtlarımı gözden geçir / yeniden başla', () => {
      draft = { ...store.state.axiom.answers };
      idx = 0; mode = 'quiz'; saveDraft(); render();
    });
    stack.append(redo);

    if (a.derived.flags?.c2Filtered || a.derived.flags?.e6Filtered) {
      const c = el('div', 'card');
      c.style.cssText = 'color:var(--ink);border-color:#d9a05f';
      c.append(el('p', 'small', DISCLAIMERS.crisis));
      stack.append(c);
    }
  }

  function drawRadar(canvas, axes) {
    const labels = [['Hafiflik', axes.hafiflik], ['Kapasite', axes.kapasite], ['Sinyal', axes.sinyal], ['Ritim', axes.ritim], ['Eşleme', axes.esleme], ['Gözlem', axes.gozlem]];
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width * dpr; canvas.height = rect.height * dpr;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const W = rect.width, H = rect.height, cx = W / 2, cy = H / 2, R = Math.min(W, H) / 2 - 36;
    ctx.strokeStyle = '#ffffff22';
    for (let ring = 1; ring <= 4; ring++) {
      ctx.beginPath();
      for (let i = 0; i <= 6; i++) {
        const ang = -Math.PI / 2 + i * Math.PI / 3;
        const r = R * ring / 4;
        const x = cx + Math.cos(ang) * r, y = cy + Math.sin(ang) * r;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.beginPath();
    labels.forEach(([_, v], i) => {
      const ang = -Math.PI / 2 + i * Math.PI / 3;
      const r = R * (v / 100);
      const x = cx + Math.cos(ang) * r, y = cy + Math.sin(ang) * r;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fillStyle = 'rgba(124,108,240,.28)';
    ctx.strokeStyle = '#a89af5';
    ctx.lineWidth = 2;
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#cfc5ff';
    ctx.font = '12px Inter, sans-serif';
    ctx.textAlign = 'center';
    labels.forEach(([name, v], i) => {
      const ang = -Math.PI / 2 + i * Math.PI / 3;
      const x = cx + Math.cos(ang) * (R + 20), y = cy + Math.sin(ang) * (R + 20);
      ctx.fillText(`${name} ${v}`, x, y + 4);
    });
  }

  render();
  return null;
}
