/** Uygulama kabuğu: açık premium tema, hash router, alt gezinme, AXI balonu. */
import { el, btn, icon } from '../ui/dom.js';
import { mountAxiBubble } from '../ui/axibubble.js';
import { logoMark } from '../ui/logo.js';
import { store } from './store.js';
import { applyTheme } from './theme.js';
import { showSplash } from '../ui/splash.js';

const routes = new Map();
let currentCleanup = null;

export function registerRoute(path, view) { routes.set(path, view); }

export function navigate(path) {
  if (location.hash !== '#' + path) { location.hash = path; }
  else renderRoute();
}

/** Eski görünümler threads bekleyebilir; artık global sahne canvas'ı yok. */
export function getThreads() { return null; }

function navItems() {
  return [
    { path: '/bugun', label: 'Bugün', ic: 'home' },
    { path: '/program', label: 'Program', ic: 'route' },
    { path: '/ilerleme', label: 'İlerleme', ic: 'chart' },
    { path: '/axi', label: 'AXI', ic: 'chat' },
    { path: '/daha', label: 'Profil', ic: 'user' }
  ];
}

/* Alt sayfalar hangi sekmenin altında sayılır */
const NAV_GROUP = {
  '/program': ['/program90', '/protokol', '/plan', '/yolculuk', '/kesif'],
  '/daha': ['/oyun', '/alan', '/veri', '/nefes', '/azalt', '/karakter', '/premium']
};

function buildNav(activePath) {
  const nav = el('nav', 'navbar');
  nav.setAttribute('aria-label', 'Ana gezinme');
  for (const it of navItems()) {
    const b = btn('', '', () => navigate(it.path));
    b.append(icon(it.ic), el('span', '', it.label));
    if (activePath === it.path || (NAV_GROUP[it.path] || []).includes(activePath)) {
      b.setAttribute('aria-current', 'page');
    }
    nav.append(b);
  }
  return nav;
}

export function buildTopbar() {
  const bar = el('header', 'topbar');
  const brand = btn('brand', '', () => navigate('/bugun'), { 'aria-label': 'AXIOM ana sayfa' });
  brand.append(logoMark(24), document.createTextNode('AXIOM'));
  const actions = el('div', 'top-actions');
  bar.append(brand, actions);
  return { bar, actions };
}

/** Sahne kur — tema her zaman açık; mode parametresi geriye dönük yok sayılır. */
export function makeScene({ nav = true, wide = false, activePath = '', fab = false } = {}) {
  const scene = el('div', 'scene light');
  const body = el('main', 'scene-body' + (wide ? ' wide' : ''));
  body.id = 'main';
  body.tabIndex = -1;
  scene.append(body);
  if (nav) scene.append(buildNav(activePath));
  if (fab && nav) mountAxiBubble(scene);
  return { scene, body };
}

function renderRoute() {
  const path = (location.hash || '#/').slice(1) || '/';
  const view = routes.get(path) || routes.get('/bugun');
  if (!view) return;
  if (typeof currentCleanup === 'function') { try { currentCleanup(); } catch { /* yoksay */ } }
  const app = document.getElementById('app');
  app.replaceChildren();
  store.rolloverIfNeeded();
  currentCleanup = view({ app, navigate, threads: null, activePath: path }) || null;
  window.scrollTo({ top: 0, behavior: 'instant' });
}

export function boot(defaultPath) {
  if (store.ui.reducedFx) document.body.dataset.noFx = '1';
  applyTheme(store.ui.theme);
  showSplash({ onboarded: store.ui.onboarded });
  // Atla bağlantısı hash router'ı bozmadan içeriğe odaklanır (K3)
  document.querySelector('.skip-link')?.addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('main')?.focus();
  });
  window.addEventListener('hashchange', renderRoute);
  if (!location.hash) location.hash = defaultPath;
  renderRoute();
}
