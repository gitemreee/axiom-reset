/**
 * 90 Günlük RESET Planı — kişisel plan belgesi (örnek: assets/ref/ornek-plan-yakup.pdf).
 * İçerik buildPlan90 ile cevaplardan deterministik üretilir; "Planımı yazdır"
 * print stiliyle PDF verir. Sarmal/alan/kod benzetmedir; dürüstlük notu plandadır.
 */
import { el, btn, toast, icon } from '../ui/dom.js';
import { makeScene, buildTopbar } from '../app/app.js';
import { store } from '../app/store.js';
import { buildPlan90 } from '../logic/plan90.js';
import { relabelDeep, PHASE_TRIO, CARE_NAME, phaseName } from '../content/terms.js';
import { localDay } from '../logic/journey.js';
import { AXI_PROFILES } from '../logic/questions.js';
import { createBrainScene } from '../ui/neuro.js';
import { isPremium, openPaywall } from '../logic/premium.js';
import dnaHero from '../assets/img/dna-hero.webp';
import brainSchema from '../assets/img/brain-schema.webp';
import phasePath from '../assets/img/phase-path.webp';
import bondImg from '../assets/img/bond.webp';
import codeSpiral from '../assets/img/code-spiral.webp';

/** Plan görseli — sembolik olduğu alt yazıyla belirtilir. */
function heroImg(src, alt, caption) {
  const wrap = document.createElement('figure');
  wrap.className = 'plan-fig';
  const im = document.createElement('img');
  im.src = src; im.alt = alt; im.loading = 'lazy'; im.decoding = 'async';
  wrap.append(im);
  if (caption) {
    const cap = document.createElement('figcaption');
    cap.textContent = caption;
    wrap.append(cap);
  }
  return wrap;
}

function fmtDate(iso) {
  if (!iso) return '';
  try {
    return new Date(iso + 'T12:00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
  } catch { return iso; }
}

export function planView({ app, navigate }) {
  const { scene, body } = makeScene({ light: true, nav: true, activePath: '/plan', wide: true });
  const { bar, actions } = buildTopbar({ light: true });
  scene.prepend(bar);
  app.append(scene);

  const s = store.state;
  const a = s.axiom;
  const stack = el('div', 'stack');
  stack.id = 'planDoc';
  body.append(stack);

  if (!a.assessment) {
    const c = el('article', 'card');
    c.append(el('h2', '', '90 günlük planın henüz yok'),
      el('p', 'small muted', 'Planını çıkarmak için kısa tanışma + 31 soru gerekiyor (~8 dakika). Cevapların yalnızca bu cihazda kalır.'));
    const b = btn('btn', 'Planımı oluştur', () => navigate('/kesif'));
    b.style.marginTop = '14px';
    c.append(b);
    stack.append(c);
    return null;
  }

  let plan;
  try {
    plan = relabelDeep(buildPlan90({
      name: a.name || '',
      answers: a.answers,
      assessment: a.assessment,
      profil: a.profil || {},
      degisim: a.degisim || [],
      motivasyon: a.motivasyon || {},
      startDate: a.start || localDay()
    }));
  } catch (e) {
    stack.append(el('article', 'card', 'Plan oluşturulamadı: ' + (e?.message || 'bilinmeyen hata')));
    return null;
  }

  const premium = isPremium();
  if (premium) actions.append(btn('btn small-btn', 'Yazdır / PDF', () => window.print()));

  const section = (eyebrow, title, cls = '') => {
    const card = el('article', 'card plan-section ' + cls);
    if (eyebrow) card.append(el('div', 'eyebrow', eyebrow));
    if (title) {
      const h = el('h2', '', title);
      h.style.cssText = 'margin-top:6px;font-size:clamp(20px,4.5vw,26px)';
      card.append(h);
    }
    stack.append(card);
    return card;
  };
  const p = (card, text, cls = '') => { if (text) card.append(el('p', 'small' + (cls ? ' ' + cls : ''), text)); };
  const apply = (card, text) => {
    if (!text) return;
    const boxEl = el('div', 'card dim');
    boxEl.style.marginTop = '12px';
    boxEl.append(el('div', 'eyebrow', 'BUGÜN UYGULA'), el('p', 'small', text));
    card.append(boxEl);
  };

  /* 1 — Kapak */
  {
    const c = section('RESET KANUNU · ALAN AÇMA VE YENİDEN KODLAMA KURAMI', '');
    const name = plan.cover?.name;
    const h = el('h1', '', (name ? name + ', ' : '') + 'Yaşam Kodun');
    h.style.cssText = 'font-size:clamp(28px,6vw,40px);margin-top:8px';
    c.append(h, el('h2', '', '90 Günlük RESET Planı'));
    c.lastChild.style.cssText = 'color:var(--violet-deep);margin-top:4px';
    p(c, 'Yeni olan, ancak açılmış alana kurulur.', 'muted');
    c.append(heroImg(dnaHero, 'Karmaşadan düzene geçen DNA sarmalı illüstrasyonu — sembolik görsel',
      'Bu sarmal bir benzetme: soldaki karmaşa bugünkü yük, sağdaki düzen 90 günlük ritim. Genlerinle ilgisi yok.'));
    const grid = el('div', 'row wrap');
    grid.style.cssText = 'gap:10px;margin-top:16px';
    const chips = [
      ['SENİN YAŞAM KODUN', plan.cover?.lifeCode?.name || ''],
      ['EVRE 1 · ALAN AÇ', (plan.cover?.phase1Days || 21) + ' gün'],
      ['YÖN ALANI', plan.cover?.areaLabel || plan.cover?.area || ''],
      ['SIFIR NOKTASI', fmtDate(plan.cover?.startDate)],
      ['GÜN 90', fmtDate(plan.cover?.day90Date)]
    ];
    for (const [k, v] of chips) {
      if (!v) continue;
      const chip = el('div', 'card dim');
      chip.style.cssText = 'padding:10px 14px';
      chip.append(el('div', 'eyebrow', k), el('strong', '', v));
      grid.append(chip);
    }
    c.append(grid);
    /* eksen çubukları */
    const axes = plan.cover?.axes || a.assessment.derived.axes;
    const axWrap = el('div');
    axWrap.style.marginTop = '14px';
    for (const [key, label] of [['hafiflik', 'Hafiflik'], ['kapasite', 'Kapasite'], ['sinyal', 'Sinyal'], ['ritim', 'Ritim'], ['esleme', 'Eşleme'], ['gozlem', 'Gözlem']]) {
      const row = el('div', 'row');
      row.style.cssText = 'gap:10px;margin:4px 0';
      const lab = el('span', 'small', label);
      lab.style.width = '74px';
      const track = el('div');
      track.style.cssText = 'flex:1;height:8px;border-radius:5px;background:var(--surface-2);overflow:hidden';
      const fill = el('div');
      fill.style.cssText = `width:${axes[key]}%;height:100%;border-radius:5px;background:var(--violet)`;
      track.append(fill);
      row.append(lab, track, el('span', 'small mono', String(axes[key])));
      axWrap.append(row);
    }
    c.append(axWrap);
    p(c, 'Bu sarmal sadece bir benzetme. Altı basamak alışkanlıklarını anlatır; genlerinle, beyninle bir ilgisi yok.', 'muted');
  }

  /* ---- Soft paywall (PAYWALL.md §4): önizleme = kapak + 1. hafta + kilitli başlıklar ---- */
  if (!premium) {
    const wk = section('ÖNİZLEME · 1. HAFTA', 'Eksiltme listesinin ilk 7 günü');
    (plan.subtractions || []).slice(0, 7).forEach((it) => {
      const row = el('p', 'small');
      row.style.margin = '4px 0';
      row.append(el('span', 'mono', String(it.day).padStart(2, '0') + ' · ' + fmtDate(it.date).replace(/ \d{4}$/, '') + ' — '), document.createTextNode(it.text));
      wk.append(row);
    });
    p(wk, 'Planın tamamında ' + (plan.subtractions || []).length + ' günün hepsi tarihli hazır.', 'muted');

    const lockC = section('PLANININ DEVAMINDA', 'Hepsi cevaplarından üretildi ve hazır bekliyor');
    const titles = [
      ['Yaşam kodun ne diyor', plan.code?.title || ''],
      ['Yaşam kodu haritası', 'Altı alanda puanın ve yorumlar'],
      ['Eksiltme listesi · Gün 8–' + (plan.cover?.phase1Days || 21), 'Kalan tarihli eksiltmeler'],
      ['Çekirdek eylem + donanım', plan.core?.actionFull || ''],
      ['Evre takvimi', PHASE_TRIO + ', dönüm noktalarıyla'],
      ['Günlük kod kartı', '6 madde; 2\u2019si yeter'],
      ['Bir gün kaçırırsan', 'Onarım planın'],
      ['Uygulama alanları', (plan.areas || []).map((x) => x.title).filter(Boolean).join(' · ')],
      ['Motivasyon', 'Kendi cümlelerin sana geri okunur']
    ];
    for (const [t, d] of titles) {
      const row = el('div', 'pw-lockrow');
      const lk = el('span', 'pw-lockic'); lk.append(icon('lock', 14)); row.append(lk);
      const tx = el('div');
      tx.append(el('strong', '', t));
      if (d) tx.append(el('small', 'pw-blur', d));
      row.append(tx);
      lockC.append(row);
    }
    p(lockC, 'Bulanık satırlar gerçek planından geliyor; kilidi açınca aynen görünürler. Yapay kıtlık yok.', 'muted');
    const cta = btn('btn block', 'Planımın Tamamını Aç', () => openPaywall(navigate, '90g'));
    cta.style.marginTop = '14px';
    lockC.append(cta, btn('btn quiet block', 'Şimdi değil', () => navigate('/program90')));
    return null;
  }

  /* 2 — Yaşam kodun ne diyor */
  {
    const c = section('YAŞAM KODUN NE DİYOR', plan.code?.title || (AXI_PROFILES[a.assessment.derived.profile]?.name || ''));
    c.append(heroImg(codeSpiral, 'Altı işaretli spiral — yaşam kodu diyagramı (sembolik)'));
    const g = el('div', 'grid2');
    g.style.marginTop = '12px';
    const b1 = el('div', 'card dim'); b1.append(el('div', 'eyebrow', 'ŞU ANKİ CÜMLE'), el('p', '', '“' + (plan.code?.runningCode || '') + '”'));
    const b2 = el('div', 'card dim'); b2.append(el('div', 'eyebrow', 'YENİ CÜMLE'), el('p', '', '“' + (plan.code?.newCode || '') + '”'));
    g.append(b1, b2);
    c.append(g);
    p(c, plan.code?.comment);
    if (plan.code?.strength) p(c, 'Güç: ' + plan.code.strength);
    if (plan.code?.trap) p(c, 'Tuzak: ' + plan.code.trap);
    apply(c, plan.code?.apply);
  }

  /* 3 — Alan denklemi */
  {
    const c = section('ALAN DENKLEMİ', `Alan = Kapasite − Yük = ${plan.space?.alan >= 0 ? '+' : ''}${plan.space?.alan}`);
    p(c, plan.space?.lead || plan.space?.bandText);
    p(c, 'Bu formül bir şey ölçmez; fikri anlatmak için kullandığımız bir benzetme. Yeri sen açarsın.', 'muted');
    apply(c, plan.space?.apply);
  }

  /* 4 — Yaşam kodu haritası + sembolik beyin */
  {
    const c = section('YAŞAM KODU HARİTASI', 'Altı alanda puanın');
    c.append(heroImg(brainSchema, 'Beyin şeması: düzenli nane-yeşili yarımküre, dağınık şeftali yarımküre, merkezde yeşil kristal — sembolik',
      'Yeşil taraf kurduğun düzen, kehribar taraf gürültü, kristal senin yazacağın kimlik cümlesi. Beyin ölçümü değil; benzetme.'));
    const dims = plan.map?.comments || {};
    const list = el('div');
    list.style.marginTop = '12px';
    for (const key of ['yuk', 'kapasite', 'sinyal', 'ritim', 'esleme', 'gozlem']) {
      const d = dims[key];
      if (!d) continue;
      const row = el('p', 'small');
      row.append(el('strong', '', `${d.label} ${d.score} — `), document.createTextNode(d.comment || ''));
      list.append(row);
    }
    c.append(list);
    if (plan.map?.lowest) p(c, 'En düşük olanı: ' + plan.map.lowest.label + '. Plan önce buna bakıyor.');
    p(c, 'Bu test bilimsel olarak doğrulanmış bir ölçek değildir; kendini tanıma aracıdır. Puanlar seni etiketlemez.', 'muted');
    apply(c, plan.map?.apply);
  }

  /* 5 — Eksiltme listesi */
  {
    const c = section('EKSİLTME LİSTESİ · FAZ 1', `${plan.cover?.phase1Days || 21} gün boyunca her gün tek bir şey çıkar`);
    p(c, 'Bu liste cevaplarına göre hazırlandı. Her madde beş dakikadan kısa sürer ve geri alınabilir.', 'muted');
    const ol = el('div');
    ol.style.cssText = 'margin-top:10px;columns:1';
    (plan.subtractions || []).forEach((it) => {
      const row = el('p', 'small');
      row.style.margin = '4px 0';
      row.append(el('span', 'mono', String(it.day).padStart(2, '0') + ' · ' + fmtDate(it.date).replace(/ \d{4}$/, '') + ' — '), document.createTextNode(it.text));
      ol.append(row);
    });
    c.append(ol);
    if (plan.space?.debtNote) p(c, plan.space.debtNote, 'muted');
  }

  /* 6 — Çekirdek eylem + donanım */
  {
    const c = section('ÇEKİRDEK EYLEM + DONANIM', plan.core?.actionFull || '');
    if (plan.core?.eslemeSentence) p(c, 'Eşleme cümlen: ' + plan.core.eslemeSentence);
    if (plan.core?.bPlan) p(c, 'B planı: ' + plan.core.bPlan);
    if (plan.core?.actionMini) p(c, '2 dakikalık hali: ' + plan.core.actionMini);
    p(c, `Faz 1'de kısa hali yeter; Faz 2'den itibaren tam süre (${plan.core?.coreMinutes || 5} dk, Gün ${(plan.cover?.phase1Days || 21) + 1}). Ritim hedefin ${plan.core?.ritimHedefi || '5/7'} — haftanın 7 günü beklenmiyor.`);
    if (plan.core?.donanim?.options?.length) {
      p(c, CARE_NAME + ' — birini seç: ' + plan.core.donanim.options.join(' · '));
      p(c, plan.core.donanim.guideline || 'Kılavuz: 7 saat uyku ve haftada 150 dk hareket (Watson 2015; Bull 2020). Spor programı ya da diyet yok; amaç temel bakım.', 'muted');
    }
    apply(c, plan.core?.apply);
  }

  /* 7 — Faz takvimi */
  {
    const c = section('EVRE TAKVİMİ', PHASE_TRIO);
    c.append(heroImg(phasePath, 'Üç perdelik yol: karmaşa, tek hat ve ritim, sakin yörünge — sembolik'));
    const ms = el('div', 'row wrap');
    ms.style.cssText = 'gap:8px;margin-top:10px';
    for (const m of plan.calendar?.milestones || []) {
      const chip = el('span', 'pill', `Gün ${m.day} · ${m.label} · ${fmtDate(m.date).replace(/ \d{4}$/, '')}`);
      ms.append(chip);
    }
    c.append(ms);
    const g = el('div', 'grid2');
    g.style.marginTop = '14px';
    for (const ph of plan.calendar?.phases || []) {
      const b = el('div', 'card dim');
      b.append(el('div', 'eyebrow', `FAZ ${ph.n || ''} · ${ph.plain?.when || ''}`), el('strong', '', ph.name || ''));
      if (ph.plain?.what) b.append(el('p', 'small', ph.plain.what));
      if (ph.plain?.result) b.append(el('p', 'small muted', ph.plain.result));
      if (ph.plain?.example) b.append(el('p', 'small muted', 'Örnek: ' + ph.plain.example));
      g.append(b);
    }
    c.append(g);
    apply(c, plan.calendar?.apply);
    p(c, 'Alışkanlığın oturması araştırmada ortanca ~66 gün; tek bir kaçırma süreci bozmaz (Lally 2010). Süreler çalışma çerçevesidir.', 'muted');
  }

  /* 8 — Günlük kod kartı */
  {
    const c = section('GÜNLÜK KOD KARTI', '6 madde var; 2’si yeter');
    for (const item of plan.dailyCard || []) {
      const row = el('div', 'daily-row');
      const grow = el('div', 'grow');
      const title = el('strong', '', item.title + (item.required ? ' · ZORUNLU' : ''));
      grow.append(title, el('small', '', (item.when ? item.when + ' · ' : '') + (item.minutes ? item.minutes + ' dk · ' : '') + (item.text || '')));
      row.append(grow);
      c.append(row);
    }
    p(c, 'Günün "yapıldı" sayılması için çekirdek eylem + akşam gözlemi yeter.', 'muted');
  }

  /* 9 — Bir gün kaçırırsan */
  {
    const c = section('BİR GÜN KAÇIRIRSAN', 'Hiçbir şey sıfırlanmaz');
    p(c, '1 gün: ' + (plan.missedDays?.one || 'Gün gri görünür; hiçbir şey sıfırlanmaz.'));
    p(c, '2 gün üst üste: ' + (plan.missedDays?.two || 'AXI kartı "Devam" başlığıyla açar: bugün iki dakikalık hali yeter.'));
    p(c, '3 gün üst üste: ' + (plan.missedDays?.three || 'Eşleme Onarımı: iş aynı kalır, bağladığın an değişir.'));
    p(c, 'Panelde art arda gün sayacı yok; toplam gün ve geri dönüş sayısı var.', 'muted');
  }

  /* 10-12 — Uygulama alanları */
  const AREA_FALLBACK = { is: 'İş', ev: 'İlişkiler ve Ev', uc: 'Para, Sağlık, Zihin' };
  for (const area of plan.areas || []) {
    const c = section('UYGULAMA ALANI · ' + (area.title || AREA_FALLBACK[area.key] || '').toUpperCase(), area.headline || '');
    if (area.lead) p(c, area.lead);
    (area.steps || []).forEach((st, i) => {
      const row = el('div');
      row.style.marginTop = '8px';
      const line = el('p', 'small');
      line.append(el('strong', '', (i + 1) + ' · ' + (st.label || '').toUpperCase() + ' — '), document.createTextNode(st.text || ''));
      row.append(line);
      if (st.sub) row.append(el('p', 'small muted', st.sub));
      c.append(row);
    });
    (area.items || []).forEach((it) => {
      const row = el('div');
      row.style.marginTop = '8px';
      const line = el('p', 'small');
      line.append(el('strong', '', (it.key || '') + ' — '), document.createTextNode(it.text || ''));
      row.append(line);
      if (it.sub) row.append(el('p', 'small muted', it.sub));
      c.append(row);
    });
    if (area.note) p(c, area.note, 'muted');
    apply(c, area.apply);
  }

  /* 13 — Motivasyon */
  {
    const m = plan.motivation || {};
    const c = section('MOTİVASYON · KENDİ CÜMLELERİN', 'Bunları sen yazdın; sana geri okuyorum');
    c.append(heroImg(bondImg, 'Bir iplikle bağlı iki silüet: bugünkü sen ve olmayı denediğin sen — sembolik'));
    const qs = [['Neden şimdi başlamak istiyorsun?', m.m1], ['90 gün sonra değiştiğini kimin görmesini istersin?', m.m2], ['Hayatından ne çıksa en çok rahatlarsın?', m.m3]];
    for (const [q, ans] of qs) {
      if (!ans) continue;
      c.append(el('p', 'small muted', q));
      c.append(el('p', '', '“' + ans + '”'));
    }
    if (m.axiLine) {
      const line = el('div', 'card dim');
      line.style.marginTop = '12px';
      line.append(el('div', 'eyebrow', 'AXI'), el('p', 'small', m.axiLine));
      if (m.signLine) line.append(el('p', 'small', m.signLine));
      c.append(line);
    }
    p(c, 'Kötü bir gün geçirirsen bu bölümü aç; kendi yazdığını oku ve 2 dakikalık halini yap.', 'muted');
  }

  /* 14 — Dürüstlük notu */
  {
    const h = plan.honesty || {};
    const c = section('KAYNAKLAR + DÜRÜSTLÜK NOTU', 'Sarmal, alan ve kod birer benzetme');
    p(c, h.text);
    p(c, h.helixNote, 'muted');
    if (Array.isArray(h.refs) && h.refs.length) p(c, 'Kaynaklar: ' + h.refs.join(' · '), 'muted');
    for (const line of h.safetyLines || []) p(c, line, 'muted');
    p(c, h.testNote, 'muted');
  }

  /* Alt eylemler */
  const foot = el('div', 'row');
  foot.className = 'row no-print';
  foot.append(
    btn('btn', 'Yazdır / PDF', () => window.print()),
    btn('btn ghost', 'Bugüne git', () => navigate('/bugun')),
    btn('btn quiet', 'Yeniden değerlendir', () => navigate('/kesif')));
  stack.append(foot);

  return null;
}
