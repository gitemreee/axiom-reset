/**
 * Uygulama durumu: tek state, pub/sub, debounce'lu kayıt, gün devri, sekme eşitleme.
 * FIX #1: gün devri tek kapıdan (rolloverIfNeeded) — save() gün değiştirmez.
 * FIX #6: kayıt debounce'lu; render bölgesel (görünümler kendi alanlarını tazeler).
 */
import { loadState, saveState } from '../state/storage.js';
import { normalize } from '../state/schema.js';
import { localDay } from '../logic/journey.js';
import { toast } from '../ui/dom.js';

const UI_KEY = 'axiom.reset.ui.v1';

const loaded = loadState();
let state = loaded.state;
let storageOK = loaded.storageOK !== false;
if (loaded.corrupt) {
  setTimeout(() => toast('Kayıtlı veri okunamadı; mevcut kayıt korunuyor, yeni oturum bellekte.'), 400);
}

let ui = { onboarded: false, need: '', lastSeen: '' };
try {
  const raw = localStorage.getItem(UI_KEY);
  if (raw) ui = { ...ui, ...JSON.parse(raw) };
} catch { /* engellenmiş depolama: bellekte devam */ }

const listeners = new Set();
let saveTimer = 0;

function persistUi() {
  try { localStorage.setItem(UI_KEY, JSON.stringify(ui)); } catch { /* sessiz */ }
}

function doSave() {
  if (!storageOK) return;
  const ok = saveState(state);
  if (!ok) {
    storageOK = false;
    toast('Kayıt alanına yazılamıyor. Uygulama çalışmaya devam eder; yedek almayı düşün.');
  }
}

export const store = {
  get state() { return state; },
  get ui() { return ui; },
  get storageOK() { return storageOK; },

  subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },

  notify(scope = 'all') { for (const fn of listeners) fn(scope); },

  /** Gün değiştiyse günlük işaretleri devret. Dönüş: devroldu mu. */
  rolloverIfNeeded() {
    const today = localDay();
    if (state.day === today) return false;
    state = normalize(state); // normalize, day !== today ise günlük alanları sıfırlar
    doSave();
    this.notify('day');
    return true;
  },

  /** Durumu değiştir: mutator(state) — ardından debounce'lu kayıt + bildirim. */
  update(mutator, scope = 'all') {
    this.rolloverIfNeeded();
    mutator(state);
    clearTimeout(saveTimer);
    saveTimer = setTimeout(doSave, 350);
    this.notify(scope);
  },

  /** Anında kaydet (dışa aktarma öncesi vb.). */
  flush() { clearTimeout(saveTimer); doSave(); },

  /** Tüm durumu değiştir (içe aktarma). */
  replace(next) {
    state = normalize(next);
    doSave();
    this.notify('all');
  },

  setUi(patch) { ui = { ...ui, ...patch }; persistUi(); },

  /** Dönüş karşılaması için: en son görülen günden bu yana geçen gün sayısı. */
  daysAway() {
    if (!ui.lastSeen) return 0;
    const ms = Date.parse(localDay() + 'T12:00:00Z') - Date.parse(ui.lastSeen + 'T12:00:00Z');
    return Math.max(0, Math.round(ms / 86400000));
  },
  markSeen() { ui.lastSeen = localDay(); persistUi(); }
};

// Sekmeler arası eşitleme: diğer sekmenin yazdığını al; görünümler odaklı alanı korur (FIX #5).
window.addEventListener('storage', (e) => {
  if (e.key && !e.key.startsWith('axiom.reset.unified')) return;
  try {
    if (e.newValue === null) return;
    const parsed = JSON.parse(e.newValue);
    const next = parsed && parsed.version ? parsed : parsed?.state;
    if (next) {
      state = normalize(next);
      store.notify('sync');
    }
  } catch { toast('Diğer sekmeden gelen veri okunamadı.'); }
});

// Görünürlük: geri gelince gün kontrolü
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) store.rolloverIfNeeded();
});
setInterval(() => store.rolloverIfNeeded(), 30000);
