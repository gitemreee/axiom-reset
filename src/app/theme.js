/**
 * Tema: 'light' | 'dark' | 'system' (store.ui.theme). Koyu tema yalnız semantik
 * token'ları değiştirir (v2.css → html[data-theme=dark]). Açılış sayfası her zaman açık kalır.
 */
const mq = typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: dark)') : null;
let current = 'light';

export function resolveTheme(pref, systemDark) {
  if (pref === 'dark') return 'dark';
  if (pref === 'system') return systemDark ? 'dark' : 'light';
  return 'light';
}

export function applyTheme(pref) {
  current = pref || 'light';
  const t = resolveTheme(current, !!mq?.matches);
  document.documentElement.dataset.theme = t;
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', t === 'dark' ? '#0F1713' : '#F6F8F4');
}

mq?.addEventListener?.('change', () => { if (current === 'system') applyTheme('system'); });
