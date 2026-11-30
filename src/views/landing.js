/**
 * Açılış sayfası (uygulama öncesi tanıtım) — Scrolltide kalıbı:
 * tek rAF döngüsü + pin'li "kendini çizen rota" sahnesi (drawn path).
 * Scroll anı: Gün 1 → Gün 90 rotası üç faz hâlinde mürekkeplenir,
 * sürücü nokta çizgiye biner, gün sayacı 90'a tırmanır.
 * reduced-motion / no-fx: rota tamam hâliyle durur, reveal'lar anında görünür.
 */
import { el, btn, icon } from '../ui/dom.js';
import { makeScene } from '../app/app.js';
import { store } from '../app/store.js';
import { IMG, characterSrc } from '../ui/character.js';
import { programCard } from './onboarding.js';
import { DISCLAIMERS } from '../content/strings.js';

/* ---- scroll matematiği (patterns/engine.md) ---- */
const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const range = (v, a, b) => clamp((v - a) / (b - a));
const easeOutCubic = (t) => 1 - (1 - t) ** 3;

function pinProgress(elm) {
  const rect = elm.getBoundingClientRect();
  const vh = window.innerHeight;
  return { p: clamp(-rect.top / Math.max(1, rect.height - vh)), rect, vh };
}

/* Rota fazları — gün aralıkları anlatı içindir (L kişiye göre 14/21/28 olabilir) */
const LEGS = [
  { name: 'Boşalt', days: [1, 21], text: 'Yer aç: her gün tek bir fazlalığı çıkar.' },
  { name: 'Kodla', days: [22, 63], text: 'Tek yeni alışkanlık — her gün aynı anda, küçük hâliyle.' },
  { name: 'Sabitle', days: [64, 90], text: 'Zor haftalarda da sürdür; 90. gün yeniden ölç.' }
];
// 0.00–0.08  sahne yerleşir · 0.08–0.92  üç faz sırayla çizilir · 0.92–1.00  çıkış payı
const WINDOW = [0.08, 0.92];

export function landingView({ app, navigate }) {
  const { scene, body } = makeScene({ nav: false, fab: false });
  scene.style.animation = 'none'; // sahne girişindeki transform sticky pin'i bozmasın
  body.classList.add('lp');
  app.append(scene);

  const go = () => navigate('/hosgeldin');

  /* ---------- üst bant ---------- */
  const top = el('header', 'lp-top');
  const brand = el('div', 'brand');
  brand.append(el('span', 'mark'), document.createTextNode('AXIOM'));
  top.append(brand, btn('btn quiet', 'Giriş', go));
  body.append(top);

  /* ---------- kahraman ---------- */
  const hero = el('section', 'lp-hero');
  const duo = el('div', 'char-duo');
  for (const kind of ['kadin', 'erkek']) {
    const ph = el('div', 'ph');
    const im = document.createElement('img');
    im.src = characterSrc(kind); im.alt = '';
    ph.setAttribute('aria-hidden', 'true');
    ph.append(im);
    duo.append(ph);
  }
  const h1 = el('h1', 'lp-title');
  h1.append('Olduğun yerden, ', el('em', 'serif-i', 'olmak istediğin'), ' yere.');
  hero.append(duo,
    el('div', 'eyebrow lp-center', 'KİŞİSEL DEĞİŞİM PROGRAMI'),
    h1,
    el('p', 'lp-sub', 'Ne istediğini biliyorsun ama günler aynı şekilde akıp gidiyor. Sorun irade değil — elinde bir yapı yok. AXIOM o yapıyı kurar: önce seni anlar, sonra sana özel bir plan çıkarır, her gün yanında yürür.'),
    btn('btn block lp-cta', 'Başlayalım', go),
    el('p', 'small muted lp-center', 'Bir program, garanti değil. Küçük adımlar — senin hızında.'));
  body.append(hero);

  /* ---------- dert ---------- */
  const pain = el('section', 'lp-sec lp-reveal');
  pain.append(el('div', 'eyebrow', 'TANIDIK GELDİ Mİ?'));
  const painCard = el('article', 'card');
  for (const [ic, t, d] of [
    ['layers', 'Sıkışmış hissediyorsun', 'Değişmek istiyorsun ama nereden başlayacağın belirsiz.'],
    ['spark', 'Başlayıp bırakıyorsun', 'Heves geliyor; iki hafta sonra eski düzen geri dönüyor.'],
    ['wind', 'Günler akıp gidiyor', 'Akşam olunca "bugün ne yaptım ki?" diyorsun.']
  ]) {
    const row = el('div', 'gain-row');
    const ib = el('span', 'ic'); ib.append(icon(ic));
    const tx = el('div'); tx.append(el('strong', '', t), el('small', '', d));
    row.append(ib, tx);
    painCard.append(row);
  }
  pain.append(painCard,
    el('p', 'small muted', 'Üçü de aynı şeyin belirtisi: gün, senin yerine karar veriyor. Aşağıdaki çizgi, kararı geri almanın yolu.'));
  body.append(pain);

  /* ---------- ÇİZİLEN ROTA (pin'li sahne) ---------- */
  const stage = el('section', 'lp-stage');
  stage.setAttribute('aria-labelledby', 'lp-route-title');
  const pin = el('div', 'lp-pin');
  const routeHead = el('div', 'lp-route-head');
  routeHead.append(
    el('h2', '', '90 gün, tek çizgi'),
    el('p', 'lp-readout mono', ''));
  routeHead.id = 'lp-route-title';
  const dayB = el('b', '', '1');
  const readout = routeHead.querySelector('.lp-readout');
  readout.setAttribute('aria-live', 'off');
  readout.append('GÜN ', dayB, ' / 90');

  const svgWrap = el('div', 'lp-svg');
  svgWrap.innerHTML =
    '<svg viewBox="0 0 360 520" role="img" aria-label="90 günlük yol: Boşalt, Kodla ve Sabitle fazları tek çizgide.">' +
    '<g class="ghost" fill="none" stroke="#141c17" stroke-opacity=".10" stroke-width="1.5" stroke-dasharray="3 7">' +
    '<path d="M44 46 C 170 86, 304 96, 302 176"/>' +
    '<path d="M302 176 C 300 268, 62 252, 60 342"/>' +
    '<path d="M60 342 C 58 436, 248 424, 314 478"/></g>' +
    '<g class="legs" fill="none" stroke-width="3" stroke-linecap="round">' +
    '<path pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1" stroke="#9ad6bd" d="M44 46 C 170 86, 304 96, 302 176"/>' +
    '<path pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1" stroke="#3fae8c" d="M302 176 C 300 268, 62 252, 60 342"/>' +
    '<path pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1" stroke="#1f7a5c" d="M60 342 C 58 436, 248 424, 314 478"/></g>' +
    '<g fill="#fff" stroke="#1f7a5c" stroke-width="2">' +
    '<circle cx="44" cy="46" r="5"/><circle cx="302" cy="176" r="5"/><circle cx="60" cy="342" r="5"/><circle cx="314" cy="478" r="5"/></g>' +
    '<g class="lp-mile" fill="#5a6b63" font-size="11">' +
    '<text x="44" y="30">GÜN 1</text><text x="258" y="166">BOŞALT ✓</text>' +
    '<text x="76" y="334">KODLA ✓</text><text x="238" y="500">GÜN 90 — YENİDEN ÖLÇ</text></g>' +
    '<g class="rider"><circle r="12" fill="#1f7a5c" opacity=".22"/><circle r="5" fill="#1f7a5c"/><circle r="2" fill="#fff"/></g>' +
    '</svg>';

  const bars = el('div', 'lp-bars');
  for (let i = 0; i < 3; i++) { const b = el('i'); bars.append(b); }
  const step = el('div', 'lp-step');
  step.setAttribute('aria-live', 'polite');
  const stepT = el('h3', '', LEGS[0].name);
  const stepB = el('p', 'small', LEGS[0].text);
  step.append(stepT, stepB);

  pin.append(routeHead, svgWrap, bars, step,
    el('p', 'small muted lp-center', 'Gün kaçırmak hiçbir şeyi sıfırlamaz — çizgi kaldığı yerden devam eder.'));
  stage.append(pin);
  body.append(stage);

  /* ---------- iki program ---------- */
  const progs = el('section', 'lp-sec lp-reveal');
  progs.append(el('div', 'eyebrow', 'İKİ PROGRAM'),
    el('h2', 'lp-h2', 'Sana hangisi uygun?'));
  const list = el('div', 'stack');
  list.append(
    programCard(IMG.cover90, '90 GÜN', '90 Günde Kendini Değiştir',
      'Köklü değişim isteyenler için: yaşam kodunu çıkar, sana özel tarihli eylem planınla gün gün ilerle.', go),
    programCard(IMG.cover21, '21 GÜN', '21 Günde Kendini Değiştir',
      'Hızlı bir başlangıç isteyenler için: günde 10–15 dakika — bir soru, küçük bir eylem, akşam gözlemi.', go));
  progs.append(list,
    el('p', 'small muted', 'Kararsızsan: nedenlere inmek istiyorsan 90 Gün, önce küçük bir zafer istiyorsan 21 Gün. İstediğin an diğerine geçebilirsin.'));
  body.append(progs);

  /* ---------- AXI + dürüst çerçeve ---------- */
  const honest = el('section', 'lp-sec lp-reveal');
  const hCard = el('article', 'card lp-axi');
  const axiIm = document.createElement('img');
  axiIm.src = IMG.axiGreen; axiIm.alt = ''; axiIm.loading = 'lazy';
  const hTx = el('div');
  hTx.append(el('strong', '', 'Yanında AXI var'),
    el('p', 'small muted', 'Takıldığında köşedeki balondan yaz: erteleme, uyku, sosyal medya, zor günler. Senaryolu bir rehber — yazdıkların cihazından çıkmaz.'));
  hCard.append(axiIm, hTx);
  honest.append(hCard, el('p', 'small muted', DISCLAIMERS.general));
  body.append(honest);

  /* ---------- kapanış bandı ---------- */
  const close = el('section', 'lp-close lp-reveal');
  close.append(
    el('div', 'lp-word', 'AXIOM'),
    el('p', 'lp-sub lp-center', 'Karar bir cümle: bugün küçük bir adım.'),
    btn('btn block lp-cta', 'Başlayalım', go),
    el('p', 'small muted lp-center', DISCLAIMERS.data));
  body.append(close);

  /* ---------- hareket ---------- */
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || store.ui.reducedFx;
  const legs = [...svgWrap.querySelectorAll('.legs path')];
  const rider = svgWrap.querySelector('.rider');

  if (still) {
    // Hareketsiz mod: rota tamam hâliyle durur; sayaç 90'ı gösterir.
    legs.forEach((p) => { p.style.strokeDashoffset = '0'; });
    const endPt = legs[2].getPointAtLength(legs[2].getTotalLength());
    rider.setAttribute('transform', `translate(${endPt.x} ${endPt.y})`);
    dayB.textContent = '90';
    stepT.textContent = LEGS[2].name; stepB.textContent = LEGS[2].text;
    bars.querySelectorAll('i').forEach((b) => b.classList.add('full'));
    body.querySelectorAll('.lp-reveal').forEach((s) => s.classList.add('in'));
    return null;
  }

  // Reveal'lar: görünür olunca bir kez
  const io = new IntersectionObserver((es) => {
    for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }, { threshold: 0.08, rootMargin: '0px 0px -4%' });
  body.querySelectorAll('.lp-reveal').forEach((s) => io.observe(s));

  // Tek döngü: yalnız sahne ekrandayken ve ilerleme değiştiyse çiz
  let raf = 0, last = -1, current = 0;
  const barEls = [...bars.querySelectorAll('i')];
  const loop = () => {
    raf = requestAnimationFrame(loop);
    const { p, rect, vh } = pinProgress(stage);
    if (rect.bottom < 0 || rect.top > vh) return;
    if (Math.abs(p - last) < 0.0005) return;
    last = p;

    const u = range(p, ...WINDOW) * LEGS.length; // 0 → 3
    const active = clamp(Math.floor(u), 0, 2);

    legs.forEach((path, i) => {
      const k = easeOutCubic(clamp(u - i));
      path.style.strokeDashoffset = String(1 - k);
      if (i === active) {
        const pt = path.getPointAtLength(path.getTotalLength() * clamp(u - i));
        rider.setAttribute('transform', `translate(${pt.x} ${pt.y})`);
      }
      barEls[i].style.setProperty('--f', String(clamp(u - i)));
    });

    // Gün sayacı faz sınırlarını izler: 1–21 · 22–63 · 64–90
    const [a, b] = LEGS[active].days;
    const day = Math.round(a + clamp(u - active) * (b - a));
    dayB.textContent = String(clamp(day, 1, 90));

    if (active !== current) {
      current = active;
      stepT.textContent = LEGS[active].name;
      stepB.textContent = LEGS[active].text;
    }
  };
  raf = requestAnimationFrame(loop);

  return () => { cancelAnimationFrame(raf); io.disconnect(); };
}
