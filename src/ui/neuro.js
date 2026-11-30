/**
 * Neon nöro sahneleri — kullanıcı stil referanslarından (assets/ref/stil-*.jpg)
 * uyarlanmış üç gerçek zamanlı Canvas sahnesi:
 *   graph — kümeli ışıklı ağ (hayat oyunu zihin haritası)
 *   brain — iki yarımküre: düzen ↔ gürültü + merkez kristal (sembolik!)
 *   bond  — iki ışıklı siluet ve aralarındaki bağ ipliği (anti-vizyon ↔ vizyon)
 * Kurallar: dpr ≤ 2, ekran dışında durur, prefers-reduced-motion / no-fx'te
 * tek statik kare. Hiçbir sahne ölçüm iddiası taşımaz; veri eşlemesi varsa
 * görünümde açıkça etiketlenir.
 */

const COL = {
  violet: [31, 122, 92], glow: [205, 238, 221], sage: [111, 174, 143],
  mint: [120, 220, 170], amber: [217, 160, 95], red: [226, 112, 112],
  blue: [110, 150, 235], white: [235, 232, 250]
};
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const TAU = Math.PI * 2;

function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function lowEnd() { return (navigator.hardwareConcurrency || 4) <= 4; }

/**
 * Ortak yaşam döngüsü iskeleti.
 * drawFn(ctx, W, H, t, opts) her karede çağrılır.
 */
function engine(canvas, drawFn, getOpts) {
  const ctx = canvas.getContext('2d');
  let raf = 0, running = false, W = 0, H = 0, dpr = 1;
  const t0 = performance.now();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const still = () => reduced || document.body.dataset.noFx;

  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    const r = canvas.getBoundingClientRect();
    W = Math.max(1, Math.min(Math.round(r.width) || innerWidth, innerWidth * 2));
    H = Math.max(1, Math.min(Math.round(r.height) || 300, innerHeight * 2));
    const bw = W * dpr, bh = H * dpr;
    if (canvas.width !== bw) canvas.width = bw;
    if (canvas.height !== bh) canvas.height = bh;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    frame(performance.now());
  }
  function frame(now) {
    ctx.clearRect(0, 0, W, H);
    drawFn(ctx, W, H, still() ? 12000 : (now - t0), getOpts());
  }
  function loop(now) { if (!running) return; frame(now); raf = requestAnimationFrame(loop); }
  function start() { if (running || still()) return; running = true; raf = requestAnimationFrame(loop); }
  function stop(drawStatic = true) { running = false; cancelAnimationFrame(raf); if (drawStatic) frame(performance.now()); }

  const io = new IntersectionObserver((es) => {
    es.some(e => e.isIntersecting) ? start() : stop(false);
  });
  const ro = new ResizeObserver(resize);
  ro.observe(canvas); io.observe(canvas);
  resize();
  return { redraw: () => frame(performance.now()), destroy() { stop(false); ro.disconnect(); io.disconnect(); } };
}

/* ---------------------------------------------------------------- graph */
/**
 * Kümeli ağ grafı. opts.clusters: [{color, intensity(0..1), label?}] (3–8 küme).
 * Küme merkezleri bir halkaya dizilir; merkezde hub düğümü.
 */
export function createGraphScene(canvas, getClusters) {
  const rnd = mulberry(42);
  const perCluster = lowEnd() ? 8 : 12;
  let built = null, builtFor = 0;

  function build(W, H, n) {
    const nodes = [], edges = [];
    const cx = W / 2, cy = H / 2, R = Math.min(W, H) * 0.34;
    for (let c = 0; c < n; c++) {
      const ang = -Math.PI / 2 + (c / n) * TAU;
      const ccx = cx + Math.cos(ang) * R, ccy = cy + Math.sin(ang) * R * 0.92;
      const base = nodes.length;
      for (let i = 0; i < perCluster; i++) {
        const a = rnd() * TAU, d = (rnd() + rnd()) / 2 * Math.min(W, H) * 0.16;
        nodes.push({ x: ccx + Math.cos(a) * d, y: ccy + Math.sin(a) * d * 0.85, c, p: rnd() * TAU, r: 1.6 + rnd() * 2.6 });
      }
      // küme içi kenarlar: her düğüm en yakın 2 komşuya
      for (let i = base; i < base + perCluster; i++) {
        const dists = [];
        for (let j = base; j < base + perCluster; j++) if (j !== i)
          dists.push([j, (nodes[i].x - nodes[j].x) ** 2 + (nodes[i].y - nodes[j].y) ** 2]);
        dists.sort((a, b) => a[1] - b[1]);
        for (let k = 0; k < 2; k++) edges.push([i, dists[k][0], c]);
      }
    }
    // hub + kümeler arası köprüler
    const hub = nodes.length;
    nodes.push({ x: cx, y: cy, c: -1, p: 0, r: 3.4 });
    for (let c = 0; c < n; c++) {
      edges.push([hub, c * perCluster + Math.floor(rnd() * perCluster), -1]);
      edges.push([c * perCluster + Math.floor(rnd() * perCluster),
        ((c + 1) % n) * perCluster + Math.floor(rnd() * perCluster), -1]);
    }
    return { nodes, edges, hub };
  }

  return engine(canvas, (ctx, W, H, t, clusters) => {
    const n = clusters.length;
    if (!built || builtFor !== n || built.W !== W || built.H !== H) {
      built = build(W, H, n); built.W = W; built.H = H; builtFor = n;
    }
    const { nodes, edges } = built;
    const pos = nodes.map((nd) => {
      const drift = nd.c < 0 ? 0 : 3.5;
      return [nd.x + Math.sin(t * 0.0004 + nd.p) * drift, nd.y + Math.cos(t * 0.00032 + nd.p * 1.7) * drift];
    });
    // kenarlar
    for (const [a, b, c] of edges) {
      const col = c < 0 ? COL.white : clusters[c].color;
      const inten = c < 0 ? 0.5 : 0.25 + clusters[c].intensity * 0.75;
      ctx.beginPath();
      ctx.moveTo(pos[a][0], pos[a][1]); ctx.lineTo(pos[b][0], pos[b][1]);
      ctx.strokeStyle = rgba(col, 0.1 + 0.16 * inten);
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
    // kenar boyunca akan sinyaller (düşük maliyet: 1/küme)
    for (let c = 0; c < n; c++) {
      if (clusters[c].intensity <= 0.05) continue;
      const es = edges.filter(e => e[2] === c);
      const e = es[Math.floor((t * 0.0002 + c * 7) % es.length)];
      if (!e) continue;
      const u = (t * 0.0012 + c * 0.37) % 1;
      const x = pos[e[0]][0] + (pos[e[1]][0] - pos[e[0]][0]) * u;
      const y = pos[e[0]][1] + (pos[e[1]][1] - pos[e[0]][1]) * u;
      ctx.beginPath(); ctx.arc(x, y, 2, 0, TAU);
      ctx.fillStyle = rgba(COL.glow, 0.9 * clusters[c].intensity); ctx.fill();
    }
    // düğümler
    nodes.forEach((nd, i) => {
      const col = nd.c < 0 ? COL.glow : clusters[nd.c].color;
      const inten = nd.c < 0 ? 1 : 0.3 + clusters[nd.c].intensity * 0.7;
      const pulse = 0.72 + 0.28 * Math.sin(t * 0.0012 + nd.p);
      ctx.beginPath(); ctx.arc(pos[i][0], pos[i][1], nd.r * (nd.c < 0 ? 1.2 : 1), 0, TAU);
      ctx.fillStyle = rgba(col, Math.min(1, inten * pulse));
      ctx.shadowColor = rgba(col, 0.8); ctx.shadowBlur = 7 * inten * pulse;
      ctx.fill(); ctx.shadowBlur = 0;
    });
  }, getClusters);
}

/* ---------------------------------------------------------------- brain */
/**
 * İki yarımküreli neon beyin — SEMBOLİK. Sol: düzenli örgü (order 0..1),
 * sağ: dağınık gürültü (chaos 0..1). Merkez: kristal (kimlik cümlesi yeri).
 */
export function createBrainScene(canvas, getOpts) {
  const rnd = mulberry(7);
  let mesh = null, meshKey = '';

  function halfPoints(W, H, side) {
    // yarım elips içinde noktalar; side -1 sol, +1 sağ
    const pts = [];
    const cx = W / 2 + side * W * 0.002, cy = H * 0.5;
    const rx = Math.min(W * 0.42, H * 0.62), ry = Math.min(H * 0.4, W * 0.3);
    const count = lowEnd() ? 42 : 64;
    for (let i = 0; i < count; i++) {
      // kabuk yoğun, iç seyrek — beyin kıvrımı hissi
      const a = rnd() * Math.PI - Math.PI / 2;
      const rr = 0.35 + 0.65 * Math.sqrt(rnd());
      const x = cx + side * (Math.cos(a) * rx * rr * 0.92 + W * 0.015);
      const y = cy + Math.sin(a) * ry * rr;
      pts.push({ x, y, p: rnd() * TAU });
    }
    // komşuluk kenarları
    const edges = [];
    for (let i = 0; i < pts.length; i++) {
      const d = [];
      for (let j = 0; j < pts.length; j++) if (j !== i)
        d.push([j, (pts[i].x - pts[j].x) ** 2 + (pts[i].y - pts[j].y) ** 2]);
      d.sort((a, b) => a[1] - b[1]);
      for (let k = 0; k < 3; k++) if (d[k]) edges.push([i, d[k][0]]);
    }
    return { pts, edges };
  }

  return engine(canvas, (ctx, W, H, t, opts) => {
    const key = W + 'x' + H;
    if (!mesh || meshKey !== key) { mesh = { L: halfPoints(W, H, -1), R: halfPoints(W, H, 1) }; meshKey = key; }
    const order = Math.max(0, Math.min(1, opts.order ?? 0.6));
    const chaos = Math.max(0, Math.min(1, opts.chaos ?? 0.5));

    // SOL — düzen: sakin nabız, bağlar kalıcı (menekşe→nane)
    const colL = order > 0.55 ? COL.mint : COL.violet;
    for (const [a, b] of mesh.L.edges) {
      const A = mesh.L.pts[a], B = mesh.L.pts[b];
      ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y);
      ctx.strokeStyle = rgba(colL, 0.1 + 0.2 * order);
      ctx.lineWidth = 0.8; ctx.stroke();
    }
    for (const p of mesh.L.pts) {
      const pulse = 0.65 + 0.35 * Math.sin(t * 0.0009 + p.p);
      ctx.beginPath(); ctx.arc(p.x, p.y, 2 + order, 0, TAU);
      ctx.fillStyle = rgba(colL, (0.35 + 0.6 * order) * pulse);
      ctx.shadowColor = rgba(colL, 0.9); ctx.shadowBlur = 6 * order * pulse;
      ctx.fill(); ctx.shadowBlur = 0;
    }
    // SAĞ — gürültü: titreşen noktalar, kırpışan bağlar (kehribar→kırmızı)
    const colR = chaos > 0.55 ? COL.red : COL.amber;
    mesh.R.edges.forEach(([a, b], i) => {
      const flick = (Math.sin(t * 0.004 + i * 2.7) + 1) / 2;
      if (flick < 0.55 - chaos * 0.3) return;
      const A = mesh.R.pts[a], B = mesh.R.pts[b];
      ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y);
      ctx.strokeStyle = rgba(colR, 0.07 + 0.2 * chaos * flick);
      ctx.lineWidth = 0.8; ctx.stroke();
    });
    for (const p of mesh.R.pts) {
      const jx = Math.sin(t * 0.006 + p.p) * 2.2 * chaos;
      const jy = Math.cos(t * 0.005 + p.p * 2) * 2.2 * chaos;
      ctx.beginPath(); ctx.arc(p.x + jx, p.y + jy, 1.6 + chaos * 1.4, 0, TAU);
      ctx.fillStyle = rgba(colR, 0.3 + 0.55 * chaos);
      ctx.fill();
    }
    // MERKEZ — kristal (kimliğin yeri): fasetli çokgen + nabız ışıması
    const cx = W / 2, cy = H / 2, s = Math.min(W, H) * 0.1;
    const glow = 0.75 + 0.25 * Math.sin(t * 0.0012);
    const facets = [[0, -1.25], [0.9, -0.45], [0.62, 0.95], [-0.62, 0.95], [-0.9, -0.45]];
    ctx.beginPath();
    facets.forEach(([fx, fy], i) => { const X = cx + fx * s, Y = cy + fy * s; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); });
    ctx.closePath();
    const grad = ctx.createLinearGradient(cx - s, cy - s, cx + s, cy + s);
    grad.addColorStop(0, rgba(COL.glow, 0.95)); grad.addColorStop(0.55, rgba(COL.violet, 0.9)); grad.addColorStop(1, rgba([24, 90, 69], 0.95));
    ctx.fillStyle = grad;
    ctx.shadowColor = rgba(COL.violet, 0.9); ctx.shadowBlur = 26 * glow;
    ctx.fill(); ctx.shadowBlur = 0;
    ctx.strokeStyle = rgba(COL.glow, 0.8); ctx.lineWidth = 1; ctx.stroke();
    // iç fasetler
    ctx.beginPath();
    ctx.moveTo(cx + facets[0][0] * s, cy + facets[0][1] * s);
    ctx.lineTo(cx, cy + 0.15 * s);
    ctx.lineTo(cx + facets[2][0] * s, cy + facets[2][1] * s);
    ctx.moveTo(cx, cy + 0.15 * s);
    ctx.lineTo(cx + facets[3][0] * s, cy + facets[3][1] * s);
    ctx.strokeStyle = rgba(COL.glow, 0.5); ctx.stroke();
  }, getOpts);
}

/* ----------------------------------------------------------------- bond */
/**
 * İki ışıklı siluet + bağ ipliği (anti-vizyon ↔ vizyon). Dekoratif;
 * veri iddiası yok. Sol: loş kehribar (eski döngü), sağ: menekşe (yeni yön).
 */
export function createBondScene(canvas, getOpts = () => ({})) {
  const rnd = mulberry(99);
  const stars = Array.from({ length: lowEnd() ? 26 : 44 }, () => ({ x: rnd(), y: rnd(), p: rnd() * TAU, r: 0.5 + rnd() * 1.1 }));

  function figure(ctx, x, baseY, h, col, glow) {
    const headR = h * 0.09;
    ctx.save();
    ctx.shadowColor = rgba(col, 0.9); ctx.shadowBlur = glow;
    ctx.fillStyle = 'rgba(10,8,20,0.96)';
    ctx.strokeStyle = rgba(col, 0.85);
    ctx.lineWidth = 1.6;
    // kafa
    ctx.beginPath(); ctx.arc(x, baseY - h + headR, headR, 0, TAU); ctx.fill(); ctx.stroke();
    // gövde + bacaklar (tek kapalı yol)
    const w = h * 0.17;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.55, baseY - h + headR * 2.3);
    ctx.quadraticCurveTo(x - w, baseY - h * 0.55, x - w * 0.7, baseY - h * 0.08);
    ctx.lineTo(x - w * 0.22, baseY);
    ctx.lineTo(x - w * 0.05, baseY - h * 0.4);
    ctx.lineTo(x + w * 0.12, baseY);
    ctx.lineTo(x + w * 0.62, baseY - h * 0.06);
    ctx.quadraticCurveTo(x + w, baseY - h * 0.6, x + w * 0.5, baseY - h + headR * 2.3);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
    return { hx: x, hy: baseY - h + headR }; // iplik bağlantı noktası (baş hizası)
  }

  return engine(canvas, (ctx, W, H, t) => {
    // yıldızlar
    for (const s of stars) {
      const tw = 0.4 + 0.6 * ((Math.sin(t * 0.0012 + s.p) + 1) / 2);
      ctx.beginPath(); ctx.arc(s.x * W, s.y * H * 0.9, s.r, 0, TAU);
      ctx.fillStyle = rgba(COL.white, 0.35 * tw); ctx.fill();
    }
    const baseY = H * 0.88, h = H * 0.62;
    const L = figure(ctx, W * 0.18, baseY, h, COL.amber, 14);
    const R = figure(ctx, W * 0.82, baseY, h, COL.glow, 20);
    // bağ ipliği: hafif sarkık eğri
    const midY = Math.min(L.hy, R.hy) + H * 0.1;
    ctx.beginPath();
    ctx.moveTo(L.hx + 8, L.hy);
    ctx.quadraticCurveTo(W / 2, midY, R.hx - 8, R.hy);
    ctx.strokeStyle = rgba(COL.white, 0.55);
    ctx.lineWidth = 1.1;
    ctx.shadowColor = rgba(COL.glow, 0.8); ctx.shadowBlur = 6;
    ctx.stroke(); ctx.shadowBlur = 0;
    // iplik üzerinde eski→yeni yöne akan ışık
    const u = (t * 0.00035) % 1;
    const qx = (1 - u) * (1 - u) * (L.hx + 8) + 2 * (1 - u) * u * (W / 2) + u * u * (R.hx - 8);
    const qy = (1 - u) * (1 - u) * L.hy + 2 * (1 - u) * u * midY + u * u * R.hy;
    ctx.beginPath(); ctx.arc(qx, qy, 2.6, 0, TAU);
    ctx.fillStyle = rgba(COL.glow, 0.95);
    ctx.shadowColor = rgba(COL.glow, 1); ctx.shadowBlur = 10;
    ctx.fill(); ctx.shadowBlur = 0;
  }, getOpts);
}
