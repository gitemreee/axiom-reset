/**
 * Hayat Oyunu — altı bileşen + sibernetik döngü + görevler.
 * XP ikincil ve isteğe bağlıdır; kişinin değerini ölçmez.
 * FIX #2: görevlerin kalıcı kimliği var; yeniden tıklama XP çoğaltmaz (toggle).
 */
import { el, btn, toast, setInputValue, charCount } from '../ui/dom.js';
import { makeScene, buildTopbar } from '../app/app.js';
import { store } from '../app/store.js';
import { createGraphScene } from '../ui/neuro.js';

const FORCES = [
  { key: 'anti', title: 'Anti-vizyon', eyebrow: 'RİSKTE OLAN', cls: 'risk', hint: 'Kaybedersen ne olur? Reddettiğin hayat.' },
  { key: 'vision', title: 'Vizyon + Kimlik', eyebrow: 'NASIL KAZANILIR', cls: 'vision', hint: 'İnşa ettiğin hayat ve pratik ettiğin kimlik cümlesi.' },
  { key: 'year', title: '1 Yıllık Odak', eyebrow: 'GÖREV', cls: '', hint: 'Eski kalıbın kırıldığını neyle anlarsın?' },
  { key: 'month', title: '1 Aylık Proje', eyebrow: 'BOSS SAVAŞI', cls: '', hint: 'Bu ay ne öğrenip ne inşa edeceksin?' },
  { key: 'daily', title: 'Günlük Kaldıraçlar', eyebrow: 'GÖREVLER', cls: '', hint: 'Satır başına bir görev (en fazla 3). Günlük kartına bağlanır.' },
  { key: 'rules', title: 'Kurallar ve Sınırlar', eyebrow: 'OYUNUN KURALLARI', cls: '', hint: 'Vazgeçilmezlerin. Neye hayır diyeceksin?' }
];

const LOOP = ['Eylem', 'Algıla', 'Karşılaştır', 'Düzelt', 'İterasyon', 'Yeni kimlik'];

export function gameView({ app, navigate }) {
  const { scene, body } = makeScene({ light: true, nav: true, activePath: '/oyun', wide: true });
  const { bar } = buildTopbar({ light: true });
  scene.prepend(bar);
  app.append(scene);

  const stack = el('div', 'stack');
  body.append(stack);

  const head = el('div');
  head.append(el('div', 'eyebrow', 'HAYAT OYUNU'));
  const h = el('h1', '', 'Kendi oyununun haritası');
  h.style.cssText = 'font-size:clamp(26px,6vw,34px);margin-top:6px';
  head.append(h, el('p', 'small muted', 'Altı bileşen dikkatini koruyan iç içe halkalar gibidir. XP isteğe bağlı bir oyun katmanı; değerini ölçmez.'));
  stack.append(head);

  /* Zihin haritası — neon ağ (küme parlaklığı = alan doluluğu; ölçüm değil) */
  const CLUSTER_COLORS = [
    [217, 160, 95],   // anti — kehribar
    [95, 199, 159],   // vizyon — parlak yeşil (koyu kart üstünde okunur)
    [242, 148, 92],   // yıl — şeftali (veri aksanı)
    [224, 91, 78],    // ay — mercan (veri aksanı)
    [120, 220, 170],  // günlük — nane
    [205, 238, 221]   // kurallar — ışık
  ];
  function clusterData() {
    const s = store.state;
    return FORCES.map((f, i) => {
      let intensity = (s.fields[f.key] || '').trim() ? 0.85 : 0.32;
      if (f.key === 'daily') {
        const qs = s.quests || [];
        if (qs.length) intensity = 0.35 + 0.65 * (qs.filter(q => q.done).length / qs.length);
      }
      return { color: CLUSTER_COLORS[i], intensity, label: f.title };
    });
  }
  const mapCard = el('article', 'card');
  mapCard.style.cssText = 'background:#123f31;border-color:#24604b;color:var(--text-on-dark)';
  const mapHead = el('div', 'card-head');
  mapHead.append(el('h3', '', 'Zihin haritan'), el('span', 'pill dark', 'Sembolik'));
  mapCard.append(mapHead);
  const mapWrap = el('div', 'canvas-wrap');
  mapWrap.style.height = 'clamp(240px,40vw,340px)';
  const mapCanvas = el('canvas');
  mapCanvas.setAttribute('role', 'img');
  mapCanvas.setAttribute('aria-label', 'Altı bileşenin doluluğunu gösteren sembolik ağ görseli');
  mapWrap.append(mapCanvas);
  mapCard.append(mapWrap);
  const legend = el('div', 'row');
  legend.style.cssText = 'gap:8px;margin-top:12px;flex-wrap:wrap';
  FORCES.forEach((f, i) => {
    const chip = el('span', 'small', f.title);
    chip.style.cssText = `font-size:11px;color:rgb(${CLUSTER_COLORS[i].join(',')})`;
    legend.append(chip);
  });
  mapCard.append(legend,
    el('p', 'small', 'Küme parlaklığı o alana yazdıklarının doluluğunu yansıtır — psikolojik ya da nörolojik bir ölçüm değildir.'));
  mapCard.lastChild.style.cssText = 'color:#a9cdbd;margin-top:8px';
  stack.append(mapCard);
  const graphScene = createGraphScene(mapCanvas, clusterData);

  /* Sibernetik döngü */
  const loopCard = el('article', 'card dim');
  loopCard.append(el('div', 'eyebrow', 'SİBERNETİK DÖNGÜ — ROTADAN ÇIKMAK VERİDİR'));
  const loopRow = el('div', 'row');
  loopRow.style.cssText = 'gap:6px;margin-top:10px;flex-wrap:wrap';
  LOOP.forEach((step, i) => {
    loopRow.append(el('span', 'pill', step));
    if (i < LOOP.length - 1) loopRow.append(el('span', 'small muted', '→'));
  });
  loopCard.append(loopRow,
    el('p', 'small muted', 'Bu şema bir ölçüm değil, çalışma modelidir: hedefe bak, dene, fark et, düzelt, tekrar et.'));
  loopCard.lastChild.style.marginTop = '10px';
  stack.append(loopCard);

  /* Altı bileşen */
  const grid = el('div', 'grid2');
  stack.append(grid);
  const areas = new Map();
  for (const f of FORCES) {
    const card = el('article', 'card');
    const ch = el('div', 'card-head');
    const tw = el('div');
    tw.append(el('div', 'eyebrow', f.eyebrow), el('h3', '', f.title));
    ch.append(tw);
    card.append(ch);
    const ta = el('textarea');
    ta.rows = 3; ta.maxLength = 4000;
    ta.placeholder = f.hint;
    const meta = el('div', 'field-meta');
    const saved = el('span', 'done');
    meta.append(el('span', 'muted', f.hint), saved);
    ta.addEventListener('input', () => {
      store.update((s) => { s.fields[f.key] = ta.value.slice(0, 4000); }, 'fields');
      saved.textContent = '✓';
      setTimeout(() => (saved.textContent = ''), 1200);
      if (f.key === 'daily') renderQuests();
    });
    card.append(ta, meta);
    grid.append(card);
    areas.set(f.key, ta);
  }

  /* Keşif defteri — protokol günlerinin beslediği iki ham alan */
  const digCard = el('details', 'fold card');
  const digSum = el('summary', '', 'Keşif defteri (ham notlar)');
  digCard.append(digSum, el('p', 'small muted', 'Protokolün 1–2. hafta cevapları buraya işlenir; elle de yazabilirsin.'));
  const digGrid = el('div', 'grid2');
  digGrid.style.marginTop = '14px';
  const digDefs = [
    ['dissatisfaction', 'Katlandığın tatminsizlik', 'Tolere etmeyi öğrendiğin şeyler.'],
    ['hiddenGoal', 'Davranışın koruduğu hedef', 'Davranışlarını izleyen biri ne derdi?']
  ];
  for (const [key, title, hint] of digDefs) {
    const f = el('div', 'field');
    const lb = el('label', '', title);
    const ta2 = el('textarea');
    ta2.rows = 3; ta2.maxLength = 4000; ta2.placeholder = hint;
    ta2.addEventListener('input', () => store.update((s) => { s.fields[key] = ta2.value.slice(0, 4000); }, 'fields'));
    f.append(lb, ta2);
    digGrid.append(f);
    areas.set(key, ta2);
  }
  digCard.append(digGrid);
  stack.append(digCard);

  /* Görevler */
  const qCard = el('article', 'card');
  qCard.append(el('div', 'card-head'));
  qCard.firstChild.append(el('h3', '', 'Bugünün görevleri'), el('span', 'pill', 'XP isteğe bağlı'));
  const qList = el('div');
  qCard.append(qList);
  const xpLine = el('p', 'small muted');
  xpLine.style.marginTop = '10px';
  qCard.append(xpLine);
  stack.append(qCard);

  function questTexts() {
    const s = store.state;
    return (s.fields.daily || '').split('\n').map(x => x.trim()).filter(Boolean).slice(0, 3);
  }

  function renderQuests() {
    const s = store.state;
    const texts = questTexts();
    // kalıcı id eşlemesi: metne göre mevcut quest'i koru, yeni metne yeni id
    const prev = s.quests || [];
    const next = texts.map(t => prev.find(q => q.text === t) || { id: 'q_' + Math.random().toString(36).slice(2, 10), text: t, done: false });
    if (JSON.stringify(next) !== JSON.stringify(prev)) {
      store.update((st) => { st.quests = next; }, 'quests');
    }
    qList.replaceChildren();
    if (!next.length) {
      qList.append(el('p', 'small muted', 'Günlük kaldıraçlar alanına satır başına bir görev yaz — burada görünür.'));
    }
    for (const q of next) {
      const row = el('div', 'daily-row');
      row.dataset.done = q.done;
      const check = btn('daily-check', '✓', () => {
        store.update((st) => {
          const item = st.quests.find(x => x.id === q.id);
          if (item) item.done = !item.done; // toggle: geri alma XP'yi tutarlı geri alır
        }, 'quests');
        renderQuests();
      }, { 'aria-pressed': String(q.done), 'aria-label': q.text });
      const grow = el('div', 'grow');
      grow.append(el('strong', '', q.text), el('small', '', '+25 XP'));
      row.append(check, grow);
      qList.append(row);
    }
    const xp = (store.state.quests || []).filter(q => q.done).length * 25;
    xpLine.textContent = `Bugünkü görev XP'si: ${xp} · Görevler gün sonunda tazelenir; toplam pratik günün hiç azalmaz.`;
  }

  function refresh() {
    const s = store.state;
    for (const [key, ta] of areas) setInputValue(ta, s.fields[key] || '');
    renderQuests();
    graphScene.redraw();
  }

  refresh();
  const unsub = store.subscribe((scope) => {
    if (scope === 'sync' || scope === 'day') refresh();
    else if (scope === 'fields' || scope === 'quests') graphScene.redraw();
  });
  return () => { unsub(); graphScene.destroy(); };
}
