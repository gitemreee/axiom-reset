/**
 * Daha — modül menüsü + veri yönetimi (yedekle / içe aktar önizlemeli / sil) + ayarlar.
 * İçe aktarma kullanıcı onayı olmadan hiçbir şeyi değiştirmez (önizleme + açık onay).
 */
import { el, btn, icon, toast } from '../ui/dom.js';
import { makeScene, buildTopbar } from '../app/app.js';
import { store } from '../app/store.js';
import { applyTheme } from '../app/theme.js';
import { exportEnvelope, parseImportFile } from '../state/storage.js';
import { detectAndMigrate, describeImport } from '../state/migrate.js';
import { localDay } from '../logic/journey.js';
import { DISCLAIMERS, NEEDS } from '../content/strings.js';
import { GOALS } from './onboarding.js';
import { isPremium, openPaywall } from '../logic/premium.js';
import { isNative, syncDailyReminder } from '../app/native.js';

export function moreView({ app, navigate }) {
  const { scene, body } = makeScene({ light: true, nav: true, activePath: '/daha' });
  const { bar } = buildTopbar({ light: true });
  scene.prepend(bar);
  app.append(scene);

  const stack = el('div', 'stack');
  body.append(stack);

  stack.append(el('h1', '', 'Daha fazlası'));
  stack.firstChild.style.fontSize = 'clamp(26px,6vw,34px)';

  const prem = btn('choice pw-entry', '', () => openPaywall(navigate, 'ayarlar'));
  {
    const g = el('span', 'glyph'); g.append(icon('spark'));
    const t = el('span', '', isPremium() ? 'AXIOM+ — etkin' : 'AXIOM+\u2019ya geç');
    t.append(el('small', '', isPremium() ? 'Durumu gör, aboneliği yönet' : 'Tam plan, Gün 4\u201321, AXI koç ve PDF'));
    prem.append(g, t);
  }
  stack.append(prem);

  /* Hedeflerin — girişteki seçimler (yalnız kişiselleştirme) */
  const onbSel = store.ui.onb || {};
  if (onbSel.need || onbSel.goals?.length) {
    const gc = el('article', 'ax-card tight ax-goals');
    const head = el('div', 'ax-card-head');
    head.append(el('h2', 'ax-h', 'Hedeflerin'), btn('ax-link', 'Değiştir', () => navigate('/hosgeldin')));
    gc.append(head);
    const need = NEEDS.find((n) => n.key === onbSel.need);
    if (need) gc.append(el('p', 'ax-body', need.title));
    const chips = el('div', 'onb-chips left');
    for (const g of onbSel.goals || []) {
      const lab = GOALS.find(([k]) => k === g)?.[1];
      if (lab) chips.append(el('span', 'ax-chip', lab));
    }
    gc.append(chips);
    stack.append(gc);
  }

  const list = el('div', 'choice-list');
  const items = [
    ['Karakterimi değiştir', 'Kadın / erkek karakter', 'heart', '/karakter'],
    ['Değerlendirme', '31 soru + profil — planın kaynağı, yeniden ölçüm', 'compass', '/kesif'],
    ['Rahatla', 'Stres, endişe, öfke için kısa rehberli duraklar', 'wind', '/azalt'],
    ['90 Günlük Takvim', 'Gün takvimi, haftalık rota, bekleme listesi', 'map', '/yolculuk'],
    ['Hayat Oyunu', 'Altı bileşen, zihin haritası, görevler', 'spark', '/oyun'],
    ['Nefes & Odak', 'Üç kısa rehberli seans', 'wind', '/nefes'],
    ['Bilinç & Mekân', 'Dokuz bakış açısı ve Bagua düzenlemeleri', 'layers', '/alan'],
    ['Verilerim', 'Yedekle, taşı, içe aktar, sil', 'data', '/veri']
  ];
  for (const [title, small, ic, path] of items) {
    const c = btn('choice', '', () => navigate(path));
    const g = el('span', 'glyph'); g.append(icon(ic));
    const t = el('span', '', title);
    t.append(el('small', '', small));
    c.append(g, t);
    list.append(c);
  }
  stack.append(list);

  /* ayarlar */
  const set = el('article', 'card');
  set.append(el('h3', '', 'Ayarlar'));
  const fxRow = el('label', 'row between');
  fxRow.style.marginTop = '12px';
  fxRow.append(el('span', 'small', 'Dekoratif hareketleri durdur'));
  const fx = el('input'); fx.type = 'checkbox';
  fx.checked = !!store.ui.reducedFx;
  fx.style.cssText = 'width:22px;height:22px;accent-color:var(--violet)';
  fx.addEventListener('change', () => {
    store.setUi({ reducedFx: fx.checked });
    if (fx.checked) document.body.dataset.noFx = '1';
    else delete document.body.dataset.noFx;
  });
  fxRow.append(fx);

  /* Tema — Açık / Koyu / Sistem */
  const thRow = el('div', 'row between');
  thRow.style.marginTop = '12px';
  thRow.append(el('span', 'small', 'Tema'));
  const th = el('div', 'ax-seg ax-seg-3');
  th.setAttribute('role', 'radiogroup');
  th.setAttribute('aria-label', 'Tema');
  const curTheme = store.ui.theme || 'light';
  for (const [k, label] of [['light', 'Açık'], ['dark', 'Koyu'], ['system', 'Sistem']]) {
    const b = btn('', label, () => {
      store.setUi({ theme: k });
      applyTheme(k);
      for (const x of th.children) x.setAttribute('aria-pressed', String(x === b));
    }, { role: 'radio', 'aria-pressed': String(curTheme === k) });
    th.append(b);
  }
  thRow.append(th);

  /* Gunluk hatirlatma — Android'de yerel bildirim; web'de bilgilendirir */
  const remRow = el('label', 'row between');
  remRow.style.marginTop = '12px';
  const remLab = el('span', 'small');
  remLab.append('Günlük hatırlatma', el('small', 'muted', isNative ? ' · bildirim + ses' : ' · Android uygulamasında bildirim'));
  const rem = el('input');
  rem.type = 'time';
  rem.value = store.state.prefs?.reminderTime || '';
  rem.style.cssText = 'padding:8px 10px;border:1px solid var(--line);border-radius:10px;background:#fff';
  rem.addEventListener('change', async () => {
    const v = rem.value || '';
    store.update((s) => { s.prefs.reminderTime = v; }, 'prefs');
    const r = await syncDailyReminder(v);
    if (r.ok) toast(v ? 'Hatırlatma kuruldu: her gün ' + v : 'Hatırlatma kapatıldı.');
    else if (r.reason === 'web') toast(v ? 'Saat kaydedildi. Bildirim, Android uygulamasında bu saatte gelir.' : 'Hatırlatma kapatıldı.');
    else if (r.reason === 'izin') toast('Bildirim izni verilmedi; ayarlardan açabilirsin.');
    else toast('Hatırlatma kurulamadı.');
  });
  remRow.append(rem);
  set.append(thRow, fxRow, remRow, el('p', 'small muted', DISCLAIMERS.general));
  set.lastChild.style.marginTop = '12px';
  const legalRow = el('p', 'small legal-inline');
  const lp = el('a', '', 'Gizlilik Politikası'); lp.href = '#/gizlilik';
  const lt = el('a', '', 'Kullanım Koşulları'); lt.href = '#/kosullar';
  legalRow.append(lp, ' · ', lt);
  set.append(legalRow);
  stack.append(set);

  return null;
}

export function dataView({ app, navigate }) {
  const { scene, body } = makeScene({ light: true, nav: true, activePath: '/veri' });
  const { bar } = buildTopbar({ light: true });
  scene.prepend(bar);
  app.append(scene);

  const stack = el('div', 'stack');
  body.append(stack);
  stack.append(el('h1', '', 'Verilerim'));
  stack.firstChild.style.fontSize = 'clamp(26px,6vw,34px)';
  stack.append(el('p', 'small muted', DISCLAIMERS.data));

  /* Yedekle */
  const exCard = el('article', 'card');
  exCard.append(el('h3', '', 'Yedekle'),
    el('p', 'small muted', 'Tüm verilerini tek JSON dosyası olarak indir. Eski AXIOM yedeklerin de içinde korunur.'));
  const exB = btn('btn', 'JSON yedeği indir', () => {
    store.flush();
    const env = exportEnvelope(store.state);
    const blob = new Blob([JSON.stringify(env, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `axiom-reset-yedek-${localDay()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    toast('Yedek indirildi.');
  });
  exB.style.marginTop = '12px';
  exCard.append(exB);
  stack.append(exCard);

  /* İçe aktar */
  const imCard = el('article', 'card');
  imCard.append(el('h3', '', 'İçe aktar / Eski kayıtlarımı taşı'),
    el('p', 'small muted', 'Yeni yedek (v2), eski birleşik yedek (v1) ve eski AXIOM dışa aktarımı desteklenir. Hiçbir şey sen onaylamadan değişmez.'));
  const file = el('input');
  file.type = 'file'; file.accept = 'application/json,.json';
  file.style.marginTop = '12px';
  const preview = el('div', 'card dim');
  preview.hidden = true;
  imCard.append(file, preview);
  stack.append(imCard);

  let candidate = null;
  file.addEventListener('change', async () => {
    const f = file.files?.[0];
    if (!f) return;
    try {
      if (f.size > 3 * 1024 * 1024) throw new Error('Dosya 3MB sınırını aşıyor.');
      const text = await f.text();
      const raw = parseImportFile(text);
      candidate = detectAndMigrate(raw);
      const d = describeImport(candidate);
      preview.hidden = false;
      preview.replaceChildren(
        el('div', 'eyebrow', 'ÖNİZLEME — HENÜZ HİÇBİR ŞEY DEĞİŞMEDİ'),
        el('p', 'small', `Yön: ${d.goalExcerpt || '—'}`),
        el('p', 'small', `Günlük kayıt: ${d.logCount} · Değerlendirme: ${d.hasAssessment ? 'var' : 'yok'}` +
          (d.newestLogDate ? ` · En yeni kayıt: ${d.newestLogDate}` : '')));
      if (d.missingFields?.length) {
        preview.append(el('p', 'small', 'Taşınamayan alanlar: ' + d.missingFields.join(', ') + ' — eski yedek bu alanları içermiyordu; ham yedek yine de saklanır.'));
      }
      const todayHasWork = (() => {
        const log = store.state.axiom.logs[localDay()];
        return log && (log.core || log.note);
      })();
      if (todayHasWork) {
        preview.append(el('p', 'small', 'Dikkat: bugünkü taze kayıtların var. İçe aktarma bugünün işaretlerini yedektekiyle birleştirir; daha yeni olan korunur.'));
      }
      const row = el('div', 'row');
      row.style.marginTop = '10px';
      row.append(
        btn('btn sage small-btn', 'Onayla ve içe aktar', applyImport),
        btn('btn quiet', 'Vazgeç', () => { candidate = null; preview.hidden = true; file.value = ''; }));
      preview.append(row);
    } catch (e) {
      candidate = null;
      preview.hidden = false;
      preview.replaceChildren(el('p', 'small', 'Dosya okunamadı: ' + (e?.message || 'geçersiz JSON') + ' — mevcut verin olduğu gibi duruyor.'));
      file.value = '';
    }
  });

  function applyImport() {
    if (!candidate) return;
    // Bugünün taze işaretlerini koru (FIX #8): birleştir, daha yeni olan kazanır
    const today = localDay();
    const current = store.state.axiom.logs[today];
    if (current) {
      const incoming = candidate.axiom.logs[today] || {};
      candidate.axiom.logs[today] = { ...incoming, ...Object.fromEntries(Object.entries(current).filter(([, v]) => v)) };
    }
    store.replace(candidate);
    candidate = null;
    preview.hidden = true;
    file.value = '';
    toast('İçe aktarma tamam. Hoş geldin.');
    navigate('/bugun');
  }

  /* Sil */
  const delCard = el('article', 'card');
  delCard.style.borderColor = '#f3d9d4';
  delCard.append(el('h3', '', 'Verilerimi sil'),
    el('p', 'small muted', 'Bu cihazdaki tüm AXIOM × RESET verisi silinir. Geri alınamaz — önce yedek almayı düşün.'));
  const delB = btn('btn ghost small-btn', 'Tümünü sil…', () => {
    const dlg = el('dialog');
    dlg.append(el('h2', '', 'Emin misin?'),
      el('p', 'muted', 'Tüm kayıtlar bu cihazdan silinecek ve geri alınamayacak.'));
    const row = el('div', 'row');
    row.append(
      btn('btn', 'Vazgeç', () => dlg.close()),
      btn('btn ghost small-btn', 'Evet, sil', () => {
        try {
          for (const k of Object.keys(localStorage)) {
            if (k.startsWith('axiom.') || k.startsWith('yeniden.')) localStorage.removeItem(k);
          }
        } catch { /* engellenmişse sessiz */ }
        dlg.close();
        location.hash = '/';
        location.reload();
      }));
    dlg.append(row);
    document.body.append(dlg);
    dlg.showModal();
    dlg.addEventListener('close', () => dlg.remove());
  });
  delB.style.marginTop = '12px';
  delCard.append(delB);
  stack.append(delCard);

  return null;
}
