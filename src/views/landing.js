/**
 * Açılış sayfası (uygulama öncesi tanıtım) — Scrolltide kalıbı:
 * tek rAF döngüsü + pin'li "kendini çizen yükseliş haritası" sahnesi (drawn path).
 * Akış: kahraman → dert → AXIOM nedir → RESET kuramı → harita → programlar → AXI → kapanış.
 * Scroll anı: sıkışmışlıktan zirveye yükselen rota üç faz hâlinde mürekkeplenir,
 * yürüyen nokta çizgiye biner, gün sayacı 90'a tırmanır.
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
  {
    name: 'Boşalt', days: [1, 21],
    text: 'İlk haftalarda yeni hiçbir şey eklemezsin. Her gün hayatından tek bir fazlalığı çıkarır, kendine yer açarsın.'
  },
  {
    name: 'Kodla', days: [22, 63],
    text: 'Açılan alana tek bir yeni alışkanlık yerleştirirsin. Onu günündeki sabit bir âna bağlar, küçük hâliyle tekrar edersin.'
  },
  {
    name: 'Sabitle', days: [64, 90],
    text: 'Alışkanlığını zor haftalarda da sürdürürsün. Doksanıncı günde başladığın noktayı yeniden ölçer, farkı kendin görürsün.'
  }
];
// 0.00–0.08  sahne yerleşir · 0.08–0.92  üç faz sırayla çizilir · 0.92–1.00  çıkış payı
const WINDOW = [0.08, 0.92];

/* RESET kuramı — beş harf, beş adım (prototipteki çerçevenin tanıtımı) */
const RESET = [
  ['R', 'Röntgen', 'Önce fotoğraf çekilir. Otuz bir soruluk değerlendirme, günündeki yükü ve alışkanlıklarını altı boyutta önüne serer.'],
  ['E', 'Eksilt', 'Yeni bir şey eklemeden önce yük azaltılır. Her gün tek bir fazlalığı bırakır, kendine alan açarsın.'],
  ['S', 'Seç', 'Başkalarının ölçüsü bir kenara konur. Kendine ait, tek cümlelik bir yön seçersin.'],
  ['E', 'Eşle', 'Yeni alışkanlığın, günündeki sabit bir âna bağlanır. Böylece iradene değil, düzenine yaslanırsın.'],
  ['T', 'Tekrarla', 'Seçtiğin adımı küçük hâliyle her gün tekrar edersin. Doksanıncı günde yeniden ölçer, farkı kendin görürsün.']
];

function section(eyebrow, title) {
  const s = el('section', 'lp-sec lp-reveal');
  s.append(el('div', 'eyebrow', eyebrow));
  if (title) s.append(el('h2', 'lp-h2', title));
  return s;
}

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
    el('p', 'lp-sub', 'Ne istediğini biliyorsun ama günler aynı şekilde akıp gidiyor. Sorun iraden değil — elinde bir yapı yok. AXIOM o yapıyı kurar: önce seni tanır, sonra sana özel bir plan çıkarır ve her gün yanında yürür.'),
    btn('btn block lp-cta', 'AXIOM’u tanı', () => {
      body.querySelector('.lp-what')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }),
    el('p', 'small muted lp-center', 'Bu bir program; bir garanti değil. Küçük adımlarla, senin hızında ilerler.'));
  body.append(hero);

  /* ---------- dert ---------- */
  const pain = section('TANIDIK GELDİ Mİ?');
  const painCard = el('article', 'card');
  for (const [ic, t, d] of [
    ['layers', 'Sıkışmış hissediyorsun', 'Değişmek istiyorsun ama nereden başlayacağını bilmiyorsun.'],
    ['spark', 'Başlayıp bırakıyorsun', 'Heves geliyor; iki hafta sonra eski düzen sessizce geri dönüyor.'],
    ['wind', 'Günler akıp gidiyor', 'Akşam olduğunda kendine "bugün ne yaptım ki?" diye soruyorsun.']
  ]) {
    const row = el('div', 'gain-row');
    const ib = el('span', 'ic'); ib.append(icon(ic));
    const tx = el('div'); tx.append(el('strong', '', t), el('small', '', d));
    row.append(ib, tx);
    painCard.append(row);
  }
  pain.append(painCard,
    el('p', 'small muted', 'Üçü de aynı şeyin belirtisidir: günün, senin yerine karar veriyor. AXIOM tam bu noktada devreye girer.'));
  body.append(pain);

  /* ---------- AXIOM nedir? ---------- */
  const what = section('AXIOM NEDİR?', 'Tek bir doğrudan yola çıkan bir yöntem.');
  what.classList.add('lp-what');
  what.append(
    el('p', 'lp-body', 'Aksiyom, kanıt gerektirmeyen başlangıç doğrusu demektir. AXIOM’un bütün yöntemi tek cümlelik bir aksiyomun üzerine kuruludur:'),
    el('div', 'lp-formula', 'ALAN = KAPASİTE − YÜK'),
    el('p', 'lp-body', 'Değişemiyorsan tembel olduğun için değil, günün dolu olduğu için değişemiyorsun. Yeni bir hayat, dolu bir güne sığmaz. Bu yüzden AXIOM işe bir şey ekleyerek değil, önce yer açarak başlar.'),
    el('p', 'small muted', 'Bu bir düşünme metaforudur; bilimsel bir ölçüm iddiası taşımaz.'));
  body.append(what);

  /* ---------- RESET kuramı ---------- */
  const reset = section('RESET KURAMI NEDİR?', 'Beş harf, beş adım.');
  reset.append(el('p', 'lp-body', 'RESET, bu aksiyomu günlük hayata çeviren çerçevedir. Adını, sırayla attığın beş adımın baş harflerinden alır:'));
  const letters = el('article', 'card lp-letters');
  for (const [letter, name, desc] of RESET) {
    const row = el('div', 'lp-letter');
    const tx = el('div');
    tx.append(el('strong', '', name), el('p', '', desc));
    row.append(el('b', '', letter), tx);
    letters.append(row);
  }
  reset.append(letters,
    el('p', 'small muted', 'RESET bir terapi ya da tanı aracı değildir; kendi hayatın üzerinde çalışan yapılandırılmış bir düşünme ve uygulama çerçevesidir.'));
  body.append(reset);

  /* ---------- YÜKSELİŞ HARİTASI (pin'li sahne) ---------- */
  const stage = el('section', 'lp-stage');
  stage.setAttribute('aria-labelledby', 'lp-route-title');
  const pin = el('div', 'lp-pin');
  const routeHead = el('div', 'lp-route-head');
  routeHead.append(
    el('h2', '', 'Sıkışmışlıktan kendi başarına'),
    el('p', 'lp-readout mono', ''));
  routeHead.id = 'lp-route-title';
  const dayB = el('b', '', '1');
  const readout = routeHead.querySelector('.lp-readout');
  readout.setAttribute('aria-live', 'off');
  readout.append('GÜN ', dayB, ' / 90');

  const svgWrap = el('div', 'lp-svg');
  svgWrap.innerHTML =
    '<svg viewBox="0 0 360 440" role="img" aria-label="Doksan günlük yükseliş haritası: Boşalt, Kodla ve Sabitle fazları, aşağıdan zirveye tırmanan tek bir çizgide.">' +
    // kontur hissi: arkadaki iki yumuşak sırt + zemin çizgileri
    '<g aria-hidden="true">' +
    '<path d="M0 440 L0 408 C 90 396, 170 330, 232 262 C 286 203, 318 136, 344 92 L360 72 L360 440 Z" fill="#eef6f1"/>' +
    '<path d="M0 440 L0 426 C 110 416, 196 364, 258 304 C 308 256, 334 198, 352 160 L360 150 L360 440 Z" fill="#e2efe8"/>' +
    '<g stroke="#141c17" stroke-opacity=".05"><line x1="0" y1="350" x2="360" y2="350"/><line x1="0" y1="260" x2="360" y2="260"/><line x1="0" y1="170" x2="360" y2="170"/><line x1="0" y1="80" x2="360" y2="80"/></g>' +
    '</g>' +
    // hayalet rota (tamamının izi)
    '<g class="ghost" fill="none" stroke="#141c17" stroke-opacity=".12" stroke-width="1.5" stroke-dasharray="3 7">' +
    '<path d="M30 388 C 62 384, 74 356, 98 348 C 112 343, 122 316, 132 300"/>' +
    '<path d="M132 300 C 150 272, 158 282, 180 258 C 202 234, 214 208, 236 186"/>' +
    '<path d="M236 186 C 256 168, 260 148, 284 128 C 302 113, 314 96, 326 80"/></g>' +
    // çizilen üç faz
    '<g class="legs" fill="none" stroke-width="3.5" stroke-linecap="round">' +
    '<path pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1" stroke="#9ad6bd" d="M30 388 C 62 384, 74 356, 98 348 C 112 343, 122 316, 132 300"/>' +
    '<path pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1" stroke="#3fae8c" d="M132 300 C 150 272, 158 282, 180 258 C 202 234, 214 208, 236 186"/>' +
    '<path pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1" stroke="#1f7a5c" d="M236 186 C 256 168, 260 148, 284 128 C 302 113, 314 96, 326 80"/></g>' +
    // zirve bayrağı
    '<g aria-hidden="true"><line x1="326" y1="80" x2="326" y2="50" stroke="#1f7a5c" stroke-width="2"/>' +
    '<path d="M326 50 L348 57 L326 64 Z" fill="#1f7a5c"/></g>' +
    // kilometre taşları
    '<g fill="#fff" stroke="#1f7a5c" stroke-width="2">' +
    '<circle cx="30" cy="388" r="5"/><circle cx="132" cy="300" r="5"/><circle cx="236" cy="186" r="5"/><circle cx="326" cy="80" r="5"/></g>' +
    // etiketler
    '<g class="lp-mile" fill="#5a6b63" font-size="11">' +
    '<text x="24" y="372">GÜN 1 — BUGÜN</text>' +
    '<text x="24" y="412" font-size="10" fill="#8a978f">Yük fazla, alan dar.</text>' +
    '<text x="140" y="318">BOŞALT ✓</text>' +
    '<text x="244" y="206">KODLA ✓</text>' +
    '<text x="334" y="42" text-anchor="end">GÜN 90 — KENDİ TANIMINLA BAŞARI</text></g>' +
    // yürüyen nokta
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
    el('p', 'small muted lp-center', 'Bu temsilî bir haritadır; gerçek ilerleme düz bir çizgi değildir. Gün kaçırmak hiçbir şeyi sıfırlamaz — yol, kaldığı yerden devam eder.'));
  stage.append(pin);
  body.append(stage);

  /* ---------- iki program ---------- */
  const progs = section('İKİ PROGRAM', 'Sana hangisi uygun?');
  const list = el('div', 'stack');
  list.append(
    programCard(IMG.cover90, '90 GÜN', '90 Günde Kendini Değiştir',
      'Köklü bir değişim isteyenler için hazırlandı: yaşam kodunu çıkarırsın, sana özel tarihli eylem planınla gün gün ilerlersin.', go),
    programCard(IMG.cover21, '21 GÜN', '21 Günde Kendini Değiştir',
      'Hızlı bir başlangıç isteyenler için hazırlandı: günde 10–15 dakikada bir soru, küçük bir eylem ve kısa bir akşam gözlemi.', go));
  progs.append(list,
    el('p', 'small muted', 'Kararsızsan şöyle düşün: nedenlere inip hayatını yeniden kurmak istiyorsan 90 Gün, önce küçük bir zafer istiyorsan 21 Gün sana göredir. İstediğin an diğerine geçebilirsin.'));
  body.append(progs);

  /* ---------- AXI + dürüst çerçeve ---------- */
  const honest = el('section', 'lp-sec lp-reveal');
  const hCard = el('article', 'card lp-axi');
  const axiIm = document.createElement('img');
  axiIm.src = IMG.axiGreen; axiIm.alt = ''; axiIm.loading = 'lazy';
  const hTx = el('div');
  hTx.append(el('strong', '', 'Yanında AXI var'),
    el('p', 'small muted', 'Takıldığın her an köşedeki balondan yazabilirsin: erteleme, uyku, sosyal medya, zor günler. AXI senaryolu bir rehberdir; yazdıkların cihazından çıkmaz.'));
  hCard.append(axiIm, hTx);
  honest.append(hCard, el('p', 'small muted', DISCLAIMERS.general));
  body.append(honest);

  /* ---------- kapanış bandı ---------- */
  const close = el('section', 'lp-close lp-reveal');
  close.append(
    el('div', 'lp-word', 'AXIOM'),
    el('p', 'lp-sub lp-center', 'Artık AXIOM’u tanıyorsun. Şimdi sıra sende: önce seninle tanışalım, sonra 31 soruyla fotoğrafını çekelim ve planını birlikte kuralım.'),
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
