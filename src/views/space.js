/**
 * Bilinç & Mekân — 9 düşünme evresi (merak edilebilir bakış açıları; evre BELİRLEMEZ)
 * + Bagua (kültürel düzenleme metaforu; her alan küçük fiziksel eyleme bağlı).
 */
import { el, btn, toast } from '../ui/dom.js';
import { makeScene, buildTopbar } from '../app/app.js';
import { store } from '../app/store.js';

const STAGES = [
  { n: 1, name: 'Dürtüsel', desc: 'Dürtü ile eylem arasında boşluk yok; his ve davranış aynı şey.', key: 'Boşluğu fark etmek: dürtü geldiğinde bir nefeslik durabilmek.' },
  { n: 2, name: 'Kendini Koruyan', desc: 'Dünya tekinsizdir; insan kendini kollamayı öğrenir.', key: 'Güvenlik ihtiyacını adlandırmak, saklanma maliyetini görmek.' },
  { n: 3, name: 'Uyumcu', desc: 'Grup ve kuralları gerçekliğin kendisi gibi hissedilir.', key: '"Bu kural kimin?" diye sorabilmek.' },
  { n: 4, name: 'Öz-Farkında', desc: 'İç dünya ile dış görünüş arasındaki fark fark edilir.', key: 'Uyumsuzluğu bastırmadan dinlemek.' },
  { n: 5, name: 'Sorumluluk Sahibi', desc: 'Kendi ilkeler sistemi kurulur; hesap verilebilirlik içseldir.', key: 'İlkeleri sonuçlarla sınamak.' },
  { n: 6, name: 'Bireyci', desc: 'İlkelerin bağlamla şekillendiği görülür; daha gevşek tutulur.', key: 'Hedeflerin kimin onayı için olduğunu sormak.' },
  { n: 7, name: 'Stratejist', desc: 'Sistemlerle, kendi kör noktalarının farkında çalışılır.', key: 'Kendi payını sistemin içinde görmek.' },
  { n: 8, name: 'Kurgu-Farkında', desc: 'Çerçeveler — kimlik dahil — işlevsel kurgular olarak tutulur.', key: 'Haritanın arazi olmadığını hatırlamak.' },
  { n: 9, name: 'Bütünleşik', desc: 'İş, dinlenme ve oyun ayrımı inceldiği bir bakış.', key: 'Olanla birlikte kalmak.' }
];

const BAGUA = [
  { name: 'Zenginlik', element: 'Ağaç', action: 'Para akışınla ilgili tek bir kalemi netleştir (2 dk).' },
  { name: 'Görünürlük', element: 'Ateş', action: 'Ürettiğin bir şeyi bir kişiyle paylaş.' },
  { name: 'İlişkiler', element: 'Toprak', action: 'Birine kısa, beklentisiz bir mesaj yaz.' },
  { name: 'Sağlık', element: 'Ağaç', action: '5 dakikalık yürüyüş veya esneme.' },
  { name: 'Tai Chi Merkez', element: 'Toprak', action: 'Masanın/odanın ortasındaki tek bir fazlalığı kaldır.' },
  { name: 'Yaratıcılık', element: 'Metal', action: 'Aklındaki bir fikri 3 cümleyle not et.' },
  { name: 'Bilgelik', element: 'Toprak', action: 'Bugün öğrendiğin bir şeyi tek cümleyle yaz.' },
  { name: 'Yaşam Yolu', element: 'Su', action: 'Yarının ilk adımını akşamdan hazırla.' },
  { name: 'Eşzamanlılık', element: 'Metal', action: 'Ertelediğin 2 dakikalık bir işi şimdi yap.' }
];

export function spaceView({ app, navigate }) {
  const { scene, body } = makeScene({ light: true, nav: true, activePath: '/alan', wide: true });
  const { bar } = buildTopbar({ light: true });
  scene.prepend(bar);
  app.append(scene);

  const stack = el('div', 'stack');
  body.append(stack);

  const head = el('div');
  head.append(el('div', 'eyebrow', 'BİLİNÇ & MEKÂN'));
  const h = el('h1', '', 'Bakış açıları ve küçük düzenlemeler');
  h.style.cssText = 'font-size:clamp(26px,6vw,34px);margin-top:6px';
  head.append(h);
  stack.append(head);

  /* Evreler */
  const stCard = el('article', 'card');
  stCard.append(el('div', 'card-head'));
  stCard.firstChild.append(el('h3', '', 'Dokuz düşünme evresi'), el('span', 'pill', 'Test değil'));
  stCard.append(el('p', 'small muted', 'Kart seçmek evreni belirlemez. Bunlar merakla gezilecek bakış açıları; ego gelişimi modellerinden uyarlamadır.'));
  const stGrid = el('div', 'choice-list');
  stGrid.style.cssText = 'grid-template-columns:repeat(auto-fill,minmax(150px,1fr));margin-top:14px';
  const detail = el('div', 'card dim');
  detail.setAttribute('role', 'status');
  detail.style.marginTop = '14px';
  function renderStage() {
    const sel = store.state.stage ?? 3;
    [...stGrid.children].forEach((c, i) => c.setAttribute('aria-pressed', String(i === sel)));
    const st = STAGES[sel];
    detail.replaceChildren(
      el('div', 'eyebrow', `EVRE ${st.n} / 9 — BİR BAKIŞ AÇISI`),
      el('h3', '', st.name), el('p', 'small', st.desc),
      el('p', 'small muted', 'Geçiş anahtarı: ' + st.key));
  }
  STAGES.forEach((st, i) => {
    const c = btn('choice', '', () => { store.update((s) => { s.stage = i; }, 'stage'); renderStage(); });
    c.style.minHeight = '74px';
    const t = el('span', '', st.name);
    t.prepend(el('small', 'mono', String(st.n).padStart(2, '0') + ' '));
    c.append(t);
    stGrid.append(c);
  });
  stCard.append(stGrid, detail);
  stack.append(stCard);

  /* Bagua */
  const bgCard = el('article', 'card');
  bgCard.append(el('div', 'card-head'));
  bgCard.firstChild.append(el('h3', '', 'Bagua çalışma alanı'), el('span', 'pill', 'Kültürel metafor'));
  bgCard.append(el('p', 'small muted', 'Ağaç, ateş, toprak, metal ve su kültürel düzenleme metaforlarıdır. Her alan küçük bir fiziksel eyleme bağlanır — enerji/şifa iddiası yoktur.'));
  const bgGrid = el('div', 'choice-list');
  bgGrid.style.cssText = 'grid-template-columns:repeat(3,1fr);margin-top:14px';
  const bgDetail = el('div', 'card dim');
  bgDetail.setAttribute('role', 'status');
  bgDetail.style.marginTop = '14px';

  function renderBagua() {
    const s = store.state;
    const sel = s.bagua ?? 4;
    [...bgGrid.children].forEach((c, i) => {
      c.setAttribute('aria-pressed', String(i === sel));
      c.dataset.done = !!s.spaces?.[i];
      c.querySelector('.tick').style.opacity = s.spaces?.[i] ? 1 : 0;
    });
    const b = BAGUA[sel];
    const done = !!s.spaces?.[sel];
    bgDetail.replaceChildren(
      el('div', 'eyebrow', b.element.toUpperCase() + ' · DÜZENLEME ALANI'),
      el('h3', '', b.name),
      el('p', 'small', 'Küçük eylem: ' + b.action));
    const doneB = btn('btn sage small-btn', done ? 'Yapıldı ✓ (geri al)' : 'Bu alanı bugün düzenledim', () => {
      store.update((st) => {
        if (!Array.isArray(st.spaces)) st.spaces = Array(9).fill(false);
        st.spaces[sel] = !st.spaces[sel];
      }, 'spaces');
      renderBagua();
    });
    doneB.style.marginTop = '10px';
    bgDetail.append(doneB);
  }
  BAGUA.forEach((b, i) => {
    const c = btn('choice', '', () => { store.update((s) => { s.bagua = i; }, 'bagua'); renderBagua(); });
    c.style.cssText = 'min-height:86px;flex-direction:column;align-items:flex-start;gap:4px';
    const t = el('span', '', b.name);
    t.append(el('small', '', b.element));
    const tick = el('span', 'tick', '✓');
    tick.style.opacity = 0;
    c.append(t, tick);
    bgGrid.append(c);
  });
  bgCard.append(bgGrid, bgDetail);
  stack.append(bgCard);

  renderStage(); renderBagua();
  const unsub = store.subscribe((scope) => { if (scope === 'sync' || scope === 'day') { renderStage(); renderBagua(); } });
  return () => unsub();
}
