/** Uygulama kabuğu: sahne yönetimi, üst bar, alt gezinme, hash router. */
import { el, btn, append, icon } from '../ui/dom.js';
import { createThreadScene } from '../ui/threads.js';
import { store } from './store.js';

const routes = new Map();
let currentCleanup = null;
let threads = null;
let canvas = null;

export function registerRoute(path, view) { routes.set(path, view); }

export function navigate(path) {
  if (location.hash !== '#' + path) { location.hash = path; }
  else renderRoute();
}

export function getThreads() { return threads; }

function navItems() {
  return [
    { path: '/bugun', label: 'Bugün', ic: 'sun' },
    { path: '/plan', label: 'Plan', ic: 'map' },
    { path: '/protokol', label: '21 Gün', ic: 'spark' },
    { path: '/axi', label: 'AXI', ic: 'heart' },
    { path: '/daha', label: 'Daha', ic: 'layers' }
  ];
}

function buildNav(activePath) {
  const nav = el('nav', 'navbar');
  nav.setAttribute('aria-label', 'Ana gezinme');
  for (const it of navItems()) {
    const b = btn('', '', () => navigate(it.path));
    b.append(icon(it.ic), el('span', '', it.label));
    if (activePath === it.path || (it.path === '/daha' && ['/oyun', '/alan', '/yolculuk', '/veri', '/kesif', '/nefes'].includes(activePath))) {
      b.setAttribute('aria-current', 'page');
    }
    nav.append(b);
  }
  return nav;
}

export function buildTopbar({ light = false } = {}) {
  const bar = el('header', 'topbar');
  const brand = btn('brand', '', () => navigate('/bugun'), { 'aria-label': 'AXIOM ana sayfa' });
  brand.append(el('span', 'mark'), document.createTextNode('AXIOM'));
  const actions = el('div', 'top-actions');
  bar.append(brand, actions);
  return { bar, actions };
}

/**
 * Sahne kur: { light, mode, nav, wide } — görünümler scene-body'ye render eder.
 */
export function makeScene({ light = false, mode = null, nav = true, wide = false, activePath = '' } = {}) {
  const scene = el('div', 'scene' + (light ? ' light' : ''));
  const body = el('div', 'scene-body' + (wide ? ' wide' : ''));
  scene.append(body);
  if (nav) scene.append(buildNav(activePath));
  if (canvas) {
    // 'none' → süsleme yok: sade, profesyonel zemin (soru ekranları vb.)
    canvas.style.opacity = light || mode === 'none' ? '0' : '1';
    canvas.style.transition = 'opacity .4s';
    if (mode && mode !== 'none' && threads) threads.setMode(mode);
  }
  return { scene, body };
}

function renderRoute() {
  const path = (location.hash || '#/').slice(1) || '/';
  const view = routes.get(path) || routes.get('/bugun');
  if (!view) return;
  if (typeof currentCleanup === 'function') { try { currentCleanup(); } catch { /* yoksay */ } }
  const app = document.getElementById('app');
  // Eski sahneyi kaldır (canvas kalır)
  for (const child of [...app.children]) {
    if (child !== canvas) child.remove();
  }
  store.rolloverIfNeeded();
  currentCleanup = view({ app, navigate, threads, activePath: path }) || null;
  window.scrollTo({ top: 0, behavior: 'instant' });
}

export function boot(defaultPath) {
  const app = document.getElementById('app');
  canvas = el('canvas', 'scene-canvas');
  canvas.setAttribute('aria-hidden', 'true');
  app.append(canvas);
  threads = createThreadScene(canvas, 'knot');
  if (store.ui.reducedFx) document.body.dataset.noFx = '1';
  window.addEventListener('hashchange', renderRoute);
  if (!location.hash) location.hash = defaultPath;
  renderRoute();
}
