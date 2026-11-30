/**
 * İplik sahnesi — yaşam kodunun sembolik görsel dili (docs/GORSEL-KIMLIK.md).
 * Modlar: knot (yoğun düğüm) · loosen (alan açılışı) · line (tek hat) ·
 * rhythm (ritmik boncuklar) · breath (ışık alanı) · path (kırılmayan yol)
 * Yalnızca sembolik anlatım; kullanıcı verisi gibi sunulmaz.
 * Performans: dpr ≤ 2, görünmeyince durur, düşük donanımda parçacık azalır,
 * prefers-reduced-motion / no-fx'te tek statik kare çizer.
 */

const PALETTE = {
  violet: [31, 122, 92], glow: [205, 238, 221],
  amber: [217, 160, 95], sage: [111, 174, 143]
};
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

function threadCount() {
  const cores = navigator.hardwareConcurrency || 4;
  return cores <= 4 ? 14 : 22;
}

export function createThreadScene(canvas, mode = 'knot') {
  const ctx = canvas.getContext('2d');
  let raf = 0, running = false, t0 = performance.now();
  let W = 0, H = 0, dpr = 1;
  let currentMode = mode, blend = 1, prevMode = null;
  const N = threadCount();
  const seeds = Array.from({ length: N }, (_, i) => ({
    r: Math.sin(i * 127.1) * 0.5 + 0.5,
    p: Math.sin(i * 311.7) * 0.5 + 0.5,
    q: Math.sin(i * 74.3) * 0.5 + 0.5
  }));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    // Geri besleme döngüsüne karşı koruma: bitmap boyutu asla viewport'u aşamaz
    // (CSS boyutu uygulanmazsa attribute->layout->RO döngüsü canvas'ı şişirebilir).
    W = Math.max(1, Math.min(Math.round(rect.width) || innerWidth, innerWidth));
    H = Math.max(1, Math.min(Math.round(rect.height) || innerHeight, innerHeight));
    const bw = W * dpr, bh = H * dpr;
    if (canvas.width !== bw) canvas.width = bw;
    if (canvas.height !== bh) canvas.height = bh;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!running) drawFrame(performance.now());
  }

  /** Bir ipliğin t anındaki yolunu moda göre üret. */
  function threadPath(i, time, m) {
    const s = seeds[i], pts = [];
    const n = 26;
    for (let k = 0; k <= n; k++) {
      const u = k / n;
      let x, y;
      if (m === 'knot') {
        const cx = W * (0.5 + (s.r - 0.5) * 0.5), cy = H * (0.42 + (s.p - 0.5) * 0.45);
        const ang = u * Math.PI * 4 + time * 0.00012 * (0.5 + s.q) + i;
        const rad = (0.06 + 0.16 * s.p) * Math.min(W, H) * (0.6 + 0.4 * Math.sin(u * 9 + i));
        x = cx + Math.cos(ang) * rad; y = cy + Math.sin(ang * 1.3) * rad * 0.8;
      } else if (m === 'loosen') {
        const spread = 0.25 + 0.75 * u;
        const cx = W * (0.2 + 0.6 * u), cy = H * (0.5 + (s.p - 0.5) * 0.7 * spread);
        x = cx + Math.sin(u * 6 + i + time * 0.0002) * 24 * (1 - u);
        y = cy + Math.cos(u * 5 + i * 2) * 30 * (1 - u * 0.6);
      } else if (m === 'line') {
        x = W * u;
        const off = (s.p - 0.5) * H * 0.7 * (i === 0 ? 0.04 : 1);
        y = H * 0.5 + off * (1 - (i === 0 ? 0 : 0.2)) + Math.sin(u * 7 + time * 0.00025 + i) * (i === 0 ? 6 : 26);
      } else if (m === 'rhythm') {
        x = W * u;
        y = H * 0.5 + Math.sin(u * Math.PI * 2 * (2 + s.r * 2) + time * 0.0003 + i) * H * 0.13 * (0.4 + s.q);
      } else if (m === 'breath') {
        const ang = u * Math.PI * 2 + i * 0.7;
        const breathe = reduced ? 1 : (0.85 + 0.15 * Math.sin(time * 0.00078));
        const rad = (0.18 + 0.22 * s.r) * Math.min(W, H) * breathe;
        x = W / 2 + Math.cos(ang) * rad; y = H / 2 + Math.sin(ang) * rad;
      } else { /* path */
        x = W * u;
        const gap = u > 0.44 && u < 0.5; // kısa boşluk — ama hat devam eder
        y = H * 0.55 - u * H * 0.18 + Math.sin(u * 4 + i) * 20 + (gap ? 8 : 0);
      }
      pts.push([x, y]);
    }
    return pts;
  }

  function strokeThread(pts, color, alpha, width) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let k = 1; k < pts.length - 1; k++) {
      const xc = (pts[k][0] + pts[k + 1][0]) / 2, yc = (pts[k][1] + pts[k + 1][1]) / 2;
      ctx.quadraticCurveTo(pts[k][0], pts[k][1], xc, yc);
    }
    ctx.strokeStyle = rgba(color, alpha);
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function drawMode(m, time, globalAlpha) {
    for (let i = 0; i < N; i++) {
      const s = seeds[i];
      let color = PALETTE.violet, alpha = 0.10 + s.q * 0.12, width = 1 + s.r * 1.4;
      if (m === 'knot') { color = i % 3 === 0 ? PALETTE.amber : PALETTE.violet; alpha *= 1.25; }
      if (m === 'line') {
        if (i === 0) { color = PALETTE.glow; alpha = 0.85; width = 2.4; }
        else alpha *= 0.4;
      }
      if (m === 'path') { color = i % 4 === 0 ? PALETTE.sage : PALETTE.violet; }
      if (m === 'breath') { alpha *= 0.8; }
      strokeThread(threadPath(i, time, m), color, alpha * globalAlpha, width);
    }
    if (m === 'rhythm') {
      // hat üzerinde boncuklar
      for (let b = 0; b < 7; b++) {
        const u = (b + 1) / 8;
        const y = H * 0.5 + Math.sin(u * Math.PI * 4 + time * 0.0003) * H * 0.13 * 0.7;
        ctx.beginPath();
        ctx.arc(W * u, y, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = rgba(PALETTE.glow, 0.9 * globalAlpha);
        ctx.fill();
      }
    }
  }

  function drawFrame(now) {
    const time = now - t0;
    ctx.clearRect(0, 0, W, H);
    if (prevMode && blend < 1) {
      drawMode(prevMode, time, 1 - blend);
      drawMode(currentMode, time, blend);
      blend = Math.min(1, blend + 0.02);
      if (blend >= 1) prevMode = null;
    } else {
      drawMode(currentMode, time, 1);
    }
  }

  function loop(now) {
    if (!running) return;
    drawFrame(now);
    raf = requestAnimationFrame(loop);
  }

  const io = new IntersectionObserver((entries) => {
    const visible = entries.some(e => e.isIntersecting);
    if (visible && !reduced && !document.body.dataset.noFx) start();
    else stop(visible);
  });

  function start() {
    if (running) return;
    running = true;
    raf = requestAnimationFrame(loop);
  }
  function stop(drawStatic = true) {
    running = false;
    cancelAnimationFrame(raf);
    if (drawStatic) drawFrame(performance.now());
  }

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  io.observe(canvas);
  resize();
  if (reduced || document.body.dataset.noFx) drawFrame(performance.now());

  return {
    setMode(m) {
      if (m === currentMode) return;
      prevMode = currentMode; currentMode = m; blend = reduced ? 1 : 0;
      if (!running) drawFrame(performance.now());
    },
    destroy() { stop(false); ro.disconnect(); io.disconnect(); }
  };
}
