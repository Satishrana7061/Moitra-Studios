// The GeoPolitics logo, alive: the globe turns with the real map on it, the flags wave, the letters hop, a plane flies round
// the world, Big Ben shows the visitor's own time, birds pass and the Eiffel Tower sparkles. Touch a letter and it jumps.
// The pieces are made by Tools/make_living_logo.py in the game's repo and lie in /public/geopolitics/logo.
const DIR = '/geopolitics/logo/';
const W = 1500, H = 621, MX = 75, MY = 62;                    // the drawing, and the free room round it that the canvas adds
type Part = { s: [number, number, number, number]; at: [number, number] };
const LETTERS: Part[] = [
  { s: [2, 2, 197, 244], at: [27, 333] }, { s: [203, 2, 138, 207], at: [213, 357] }, { s: [345, 2, 144, 213], at: [591, 350] }, { s: [493, 2, 155, 203], at: [724, 357] },
  { s: [652, 2, 105, 201], at: [875, 359] }, { s: [761, 2, 66, 200], at: [975, 361] }, { s: [831, 2, 130, 204], at: [1038, 357] }, { s: [965, 2, 70, 193], at: [1155, 370] },
  { s: [1039, 2, 132, 207], at: [1217, 361] }, { s: [1175, 2, 134, 210], at: [1339, 363] },
];
const FLAGS: Part[] = [
  { s: [1313, 2, 84, 76], at: [299, 121] }, { s: [1401, 2, 81, 70], at: [468, 52] }, { s: [2, 250, 86, 74], at: [613, 19] }, { s: [92, 250, 87, 75], at: [774, 18] },
  { s: [183, 250, 85, 74], at: [934, 46] }, { s: [272, 250, 82, 76], at: [1063, 123] }, { s: [358, 250, 86, 77], at: [1227, 126] },
];
const GX = 474.5, GY = 453.5, GR = 125, FOOT = 352;             // the globe; the line the landmarks stand on
const TILT = 0.38, NOD = 0.2;                                  // the globe leans like the real one, and the north looks a little towards us
const TAU = Math.PI * 2, clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v), mix = (a: number, b: number, t: number) => a + (b - a) * t;

let files: Promise<HTMLImageElement[]> | null = null;
const load = () => (files ??= Promise.all(['back.webp', 'sheet.webp', 'world.webp'].map(f => new Promise<HTMLImageElement>((ok, no) => {
  const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = DIR + f;
}))));

const make = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const pen = (c: HTMLCanvasElement, read = false) => { const g = c.getContext('2d', { willReadFrequently: read })!; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; return g; };
/** Smaller in halves, so thin lines stay clean on every browser. */
function shrink(img: CanvasImageSource & { width: number; height: number }, w: number, h: number) {
  let cur: CanvasImageSource & { width: number; height: number } = img;
  while (cur.width > w * 2) { const c = make(cur.width / 2, cur.height / 2); pen(c).drawImage(cur, 0, 0, c.width, c.height); cur = c; }
  const out = make(w, h); pen(out).drawImage(cur, 0, 0, out.width, out.height); return out;
}

type Letter = { y: number; v: number; q: number; qv: number; lean: number; rest: number };
type Bit = { x: number; y: number; vx: number; vy: number; t: number; life: number; c: string; r: number };

/** Starts the logo on a canvas that covers the drawing plus ROOM on each side. Returns what the page needs to steer it. */
export async function startLivingLogo(canvas: HTMLCanvasElement, opt: { night?: boolean } = {}) {
  const [back, sheetImg, worldImg] = await load();
  const g = pen(canvas);

  // the world as numbers: land with its colour, and the clouds
  const wc = make(1024, 1024); const wg = pen(wc, true); wg.drawImage(worldImg, 0, 0);
  const raw = wg.getImageData(0, 0, 1024, 1024).data, tex = new Float32Array(1024 * 1024 * 4);
  for (let i = 0; i < tex.length; i += 4) { const a = raw[i + 3] / 255; tex[i] = raw[i] * a; tex[i + 1] = raw[i + 1] * a; tex[i + 2] = raw[i + 2] * a; tex[i + 3] = a; }

  let s = 0, sky!: HTMLCanvasElement, plate!: HTMLCanvasElement, sheet!: HTMLCanvasElement, word!: HTMLCanvasElement, ball!: HTMLCanvasElement;
  let ballData!: ImageData, bu!: Float32Array, bv!: Int32Array, sea!: Float32Array, lit!: Float32Array, edge!: Float32Array, br = 0, bn = 0;
  let flagSrc: { w: number; h: number; d: Float32Array; c: HTMLCanvasElement; o: ImageData; pad: number }[] = [];
  const windows: [number, number, number][] = [];
  for (const [x0, x1, y0, y1, dx, dy] of [[446, 500, 172, 300, 11, 15], [520, 550, 244, 296, 9, 11], [666, 704, 244, 296, 10, 11]]) for (let y = y0; y < y1; y += dy) for (let x = x0; x < x1; x += dx) if (Math.sin(x * 12.9 + y * 78.2) > -0.15) windows.push([x, y, Math.abs(Math.sin(x * 3.1 + y * 7.7)) * 40]);

  function fit() {
    const box = canvas.getBoundingClientRect(); if (box.width < 4) return false;
    const want = clamp((box.width * Math.min(window.devicePixelRatio || 1, 2)) / (W + 2 * MX), 0.12, 1);
    if (Math.abs(want - s) < 0.004) return true; s = want;
    canvas.width = Math.round((W + 2 * MX) * s); canvas.height = Math.round((H + 2 * MY) * s);
    const both = shrink(back, W * s, H * 2 * s), h = Math.round(H * s);
    sky = make(W * s, h); pen(sky).drawImage(both, 0, 0); plate = make(W * s, h); pen(plate).drawImage(both, 0, -both.height / 2);
    if (opt.night) { const n = pen(sky); n.globalCompositeOperation = 'source-atop'; n.fillStyle = 'rgba(18,24,84,.40)'; n.fillRect(0, 0, sky.width, sky.height); const warm = n.createLinearGradient(0, FOOT * s, 0, 70 * s); warm.addColorStop(0, 'rgba(255,176,70,.50)'); warm.addColorStop(0.45, 'rgba(255,190,96,.30)'); warm.addColorStop(1, 'rgba(255,210,130,.10)'); n.fillStyle = warm; n.fillRect(0, 0, sky.width, sky.height); }          // evening light from the ground up
    sheet = shrink(sheetImg, W * s, sheetImg.height * s); word = make((W + 2 * MX) * s, (H + 2 * MY) * s);

    // the globe: for every point on it, which row and column of the map it shows, and how much light falls there
    br = GR * s; bn = Math.ceil(br) * 2 + 2; ball = make(bn, bn); ballData = pen(ball).createImageData(bn, bn);
    const n = bn * bn; bu = new Float32Array(n); bv = new Int32Array(n); sea = new Float32Array(n * 3); lit = new Float32Array(n); edge = new Float32Array(n);
    const ct = Math.cos(TILT), st = Math.sin(TILT), cn = Math.cos(NOD), sn = Math.sin(NOD);
    for (let j = 0, i = 0; j < bn; j++) for (let k = 0; k < bn; k++, i++) {
      const x = (k + 0.5 - bn / 2) / br, y = (j + 0.5 - bn / 2) / br, r = Math.hypot(x, y); edge[i] = clamp((1 - r) * br + 0.5); if (!edge[i]) continue;
      const z = Math.sqrt(Math.max(0, 1 - r * r)), x1 = x * ct - y * st, y1 = x * st + y * ct, y2 = y1 * cn + z * sn, z2 = z * cn - y1 * sn;       // y points down
      bv[i] = clamp(Math.floor((Math.asin(clamp(y2, -1, 1)) / Math.PI + 0.5) * 512), 0, 511); bu[i] = (Math.atan2(x1, z2) / TAU) * 1024 + 4096;
      const d = clamp(x * -0.5 + y * -0.55 + z * 0.67), rim = clamp((r - 0.8) / 0.2), t = Math.pow(d, 0.85), spot = Math.pow(clamp(x * -0.3 + y * -0.36 + z * 0.885), 60);
      lit[i] = mix(0.5, 1.12, t) * (1 - 0.34 * rim) + spot * 0.12;
      sea[i * 3] = mix(6, 66, t) * (1 - 0.3 * rim) + spot * 150; sea[i * 3 + 1] = mix(62, 188, t) * (1 - 0.24 * rim) + spot * 62; sea[i * 3 + 2] = mix(150, 255, t) * (1 - 0.14 * rim);
    }
    // the flags as numbers too, so that the cloth can really move
    const sg = pen(sheet, true);
    flagSrc = FLAGS.map(f => {
      const [x, y, w, h2] = f.s.map(v => Math.round(v * s)), pad = Math.ceil(7 * s) + 1, d = new Float32Array(w * h2 * 4), q = sg.getImageData(x, y, w, h2).data;
      for (let i = 0; i < d.length; i += 4) { const a = q[i + 3] / 255; d[i] = q[i] * a; d[i + 1] = q[i + 1] * a; d[i + 2] = q[i + 2] * a; d[i + 3] = a; }
      const c = make(w, h2 + pad * 2); return { w, h: h2, d, c, o: pen(c).createImageData(c.width, c.height), pad };
    });
    return true;
  }

  function drawGlobe(turn: number, drift: number) {
    const o = ballData.data, off = -turn * (1024 / TAU), offC = -drift * (1024 / TAU);
    for (let i = 0, p = 0; i < edge.length; i++, p += 4) {
      const e = edge[i]; if (!e) { o[p + 3] = 0; continue; }
      const row = bv[i] * 1024, u = bu[i] + off + 1048576, a = Math.floor(u), f = u - a, L = lit[i];
      const p0 = (row + (a & 1023)) * 4, p1 = (row + ((a + 1) & 1023)) * 4;
      const uc = bu[i] + offC + 1048576, ac = Math.floor(uc), fc = uc - ac, base = (row + 524288) * 4, c0 = base + (ac & 1023) * 4, c1 = base + ((ac + 1) & 1023) * 4, sh = 1 - 0.26 * tex[base + ((ac - 9) & 1023) * 4 + 3];
      const la = tex[p0 + 3] + (tex[p1 + 3] - tex[p0 + 3]) * f, ca = tex[c0 + 3] + (tex[c1 + 3] - tex[c0 + 3]) * fc, k = 1 - la, m = (1 - ca) * sh, b = i * 3, C = 0.42 + 0.62 * L;
      o[p] = (sea[b] * k + (tex[p0] + (tex[p1] - tex[p0]) * f) * L) * m + (tex[c0] + (tex[c1] - tex[c0]) * fc) * C;
      o[p + 1] = (sea[b + 1] * k + (tex[p0 + 1] + (tex[p1 + 1] - tex[p0 + 1]) * f) * L) * m + (tex[c0 + 1] + (tex[c1 + 1] - tex[c0 + 1]) * fc) * C;
      o[p + 2] = (sea[b + 2] * k + (tex[p0 + 2] + (tex[p1 + 2] - tex[p0 + 2]) * f) * L) * m + (tex[c0 + 2] + (tex[c1 + 2] - tex[c0 + 2]) * fc) * C;
      o[p + 3] = e * 255;
    }
    pen(ball).putImageData(ballData, 0, 0); g.drawImage(ball, X(GX) - bn / 2, Yy(GY) - bn / 2);
  }

  function drawFlag(i: number, t: number, wind: number, lift: number) {
    const f = flagSrc[i], o = f.o.data, { w, h, d, pad } = f; o.fill(0);
    for (let x = 0; x < w; x++) {
      const k = x / w, ph = k * 5.6 - t * (4.6 + wind * 2.4) + i * 1.7, amp = (3.1 + wind * 2.6) * s * Math.pow(k, 0.8), dy = Math.sin(ph) * amp + pad, shade = 1 + Math.cos(ph) * 0.17 * clamp(k * 3) * (0.7 + wind * 0.5);
      for (let y = 0; y < h + pad * 2; y++) {
        const v = y - dy, a = Math.floor(v), fr = v - a; if (a < -1 || a >= h) continue;
        const p0 = a >= 0 ? (a * w + x) * 4 : -1, p1 = a + 1 < h ? ((a + 1) * w + x) * 4 : -1, q = (y * w + x) * 4;
        const al = (p0 >= 0 ? d[p0 + 3] * (1 - fr) : 0) + (p1 >= 0 ? d[p1 + 3] * fr : 0); if (al <= 0) continue;
        for (let c = 0; c < 3; c++) o[q + c] = (((p0 >= 0 ? d[p0 + c] * (1 - fr) : 0) + (p1 >= 0 ? d[p1 + c] * fr : 0)) / al) * shade;
        o[q + 3] = al * 255;
      }
    }
    pen(f.c).putImageData(f.o, 0, 0); g.drawImage(f.c, X(FLAGS[i].at[0]), Yy(FLAGS[i].at[1] - lift) - pad);
  }

  const X = (x: number) => (x + MX) * s, Yy = (y: number) => (y + MY) * s;
  const L: Letter[] = LETTERS.map(() => ({ y: 0, v: 0, q: 0, qv: 0, lean: 0, rest: 0 })), bits: Bit[] = [], glints: { x: number; y: number; t: number; r: number }[] = [];
  let t = 0, turn = 0.62, spin = 0, wind = 0.25, gust = 0.25, wave = -1, waveAt = 0, sweep = -1, tower = -1, next = 1.2, step = 0, last = 0, raf = 0, on = false, dead = false, birds = -4;
  const hop = (i: number, high = 1) => { const l = L[i]; if (l.y > 1 || l.rest > 0) return false; l.v = 265 * high; l.lean = (Math.random() - 0.5) * 0.16; l.rest = 0.25; return true; };
  const party = (x: number, y: number, n: number) => { for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4, v = 160 + Math.random() * 330; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: 0.8 + Math.random() * 0.7, c: ['#ffd23c', '#4fd0ff', '#7ddc3a', '#ff6a3c', '#b57bff', '#ffffff'][i % 6], r: 4 + Math.random() * 5 }); } };
  const stadium = (from: number) => { wave = 0; waveAt = from; };
  /** How high the skyline stands at x while the wave runs along it. */
  const bump = (x: number) => { if (wave < 0) return 0; const d = (Math.abs(x - waveAt) - wave * 1050) / 130; return Math.exp(-d * d); };

  function star(x: number, y: number, r: number, a: number, turnBy = 0) {
    g.save(); g.translate(X(x), Yy(y)); g.rotate(turnBy); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a;
    const q = r * s, gl = g.createRadialGradient(0, 0, 0, 0, 0, q); gl.addColorStop(0, 'rgba(255,240,170,.9)'); gl.addColorStop(0.25, 'rgba(255,214,90,.35)'); gl.addColorStop(1, 'rgba(255,200,60,0)'); g.fillStyle = gl; g.fillRect(-q, -q, 2 * q, 2 * q);
    g.fillStyle = '#fffbe6'; g.beginPath(); for (let i = 0; i < 8; i++) { const a2 = (i * Math.PI) / 4, k = i % 2 ? q * 0.09 : q * (i % 4 ? 0.7 : 1); g.lineTo(Math.cos(a2) * k, Math.sin(a2) * k); } g.fill(); g.restore();
  }

  function clock(cx: number, cy: number, rx: number, ry: number, lift: number) {
    const now = new Date(), m = now.getMinutes() + now.getSeconds() / 60, h = (now.getHours() % 12) + m / 60;
    g.save(); g.translate(X(cx), Yy(cy - lift)); g.scale(rx * s, ry * s); g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fillStyle = opt.night ? '#fff3bd' : '#fffaf0'; g.fill();
    g.strokeStyle = '#2b2118'; g.lineCap = 'round'; g.lineWidth = 0.09; for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12; g.beginPath(); g.moveTo(Math.sin(a) * 0.76, -Math.cos(a) * 0.76); g.lineTo(Math.sin(a) * 0.9, -Math.cos(a) * 0.9); g.stroke(); }
    const hand = (a: number, len: number, wd: number) => { g.lineWidth = wd; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(a) * len, -Math.cos(a) * len); g.stroke(); };
    g.strokeStyle = '#16264d'; hand((h / 12) * TAU, 0.5, 0.2); hand((m / 60) * TAU, 0.78, 0.13); g.restore();
  }

  function plane(a: number) {
    const rx = 176, ry = 50, tip = -0.3, at = (b: number) => { const x = Math.cos(b) * rx, y = Math.sin(b) * ry; return [GX + x * Math.cos(tip) - y * Math.sin(tip), GY - 4 + x * Math.sin(tip) + y * Math.cos(tip)]; };
    const [x, y] = at(a), [x2, y2] = at(a + 0.02), dir = Math.atan2(y2 - y, x2 - x), near = 1 + 0.28 * Math.sin(a), q = 15 * s * near;
    g.save(); g.lineCap = 'round'; for (let i = 1; i < 26; i++) { const b = a - i * 0.045, [px, py] = at(b), [qx, qy] = at(b - 0.045); if (Math.sin(b) > 0 !== Math.sin(a) > 0) break; g.strokeStyle = `rgba(255,255,255,${0.75 * (1 - i / 26)})`; g.lineWidth = 5 * s * near * (1 - i / 30); g.beginPath(); g.moveTo(X(px), Yy(py)); g.lineTo(X(qx), Yy(qy)); g.stroke(); }
    g.translate(X(x), Yy(y)); g.rotate(dir); if (Math.cos(dir) < 0) g.scale(1, -1); g.scale(q, q);
    g.shadowColor = 'rgba(0,20,60,.5)'; g.shadowBlur = 6 * s; g.shadowOffsetY = 5 * s; g.fillStyle = '#e53935'; g.beginPath(); g.moveTo(-1.05, -0.1); g.lineTo(-1.42, -0.86); g.lineTo(-1.02, -0.86); g.lineTo(-0.5, -0.16); g.fill();
    g.fillStyle = '#c9d6e6'; g.beginPath(); g.moveTo(0.3, -0.05); g.lineTo(-0.3, -0.92); g.lineTo(-0.02, -0.92); g.lineTo(0.72, -0.05); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-1.35, -0.12); g.quadraticCurveTo(0.6, -0.34, 1.3, -0.12); g.quadraticCurveTo(1.62, 0.04, 1.26, 0.16); g.quadraticCurveTo(0, 0.38, -1.2, 0.08); g.fill(); g.shadowColor = 'transparent';
    g.fillStyle = '#2f7fd6'; g.beginPath(); g.moveTo(1.08, -0.17); g.lineTo(1.36, -0.05); g.lineTo(1.0, -0.03); g.fill(); g.fillStyle = '#e8eef6'; g.beginPath(); g.moveTo(0.42, 0.1); g.lineTo(-0.62, 1.02); g.lineTo(-0.26, 1.02); g.lineTo(0.86, 0.1); g.fill(); g.restore();
  }

  function flock(x: number) {
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    for (const [dx, dy, k] of [[0, 0, 1], [-46, -20, 0.8], [-52, 18, 0.86], [-96, -34, 0.7], [-104, 34, 0.74]]) {
      const px = x + dx, py = 148 + dy - px * 0.045 + Math.sin(t * 1.4 + dx) * 6, beat = Math.sin(t * 9 + dx * 0.7), r = 17 * k;
      for (const [c, wd] of [['rgba(20,50,90,.55)', 7.5], ['#ffffff', 4.4]] as [string, number][]) { g.strokeStyle = c; g.lineWidth = wd * k * s; g.beginPath(); g.moveTo(X(px - r), Yy(py - beat * 9 * k)); g.quadraticCurveTo(X(px - r * 0.45), Yy(py - 7 * k - beat * 4 * k), X(px), Yy(py)); g.quadraticCurveTo(X(px + r * 0.45), Yy(py - 7 * k - beat * 4 * k), X(px + r), Yy(py - beat * 9 * k)); g.stroke(); }
    }
    g.restore();
  }

  function frame(ms: number) {
    raf = 0; if (!on || dead) return; raf = requestAnimationFrame(frame);
    const dt = clamp((ms - last) / 1000, 0, 0.05); last = ms; t += dt; if (!s) return;
    // ---- what happens next: always something, never the same twice in a row
    if ((next -= dt) < 0) {
      const what = step++ % 6; next = 2.3;
      if (what === 0) { stadium(-60); next = 3.2; } else if (what === 1) sweep = 0; else if (what === 2) { tower = 0; hop((Math.random() * 10) | 0); } else if (what === 3) { hop(2 + ((Math.random() * 8) | 0), 0.8); hop((Math.random() * 2) | 0, 0.8); } else if (what === 4) { sweep = 0; spin += 2.4; } else { stadium(GX); next = 3; }
      if (what % 2) gust = 0.8 + Math.random() * 0.5;
      if (Math.random() < 0.8) glints.push({ x: [128, 303, 650, 800, 905, 1010, 1100, 1190, 1283, 1408, 1218, 607][(Math.random() * 12) | 0], y: 372 + Math.random() * 14, t: 0, r: 46 });
    }
    gust += (0.25 - gust) * dt * 0.6; wind += (gust - wind) * dt * 3; spin *= Math.exp(-dt * 1.1); turn += dt * (0.19 * (1 + 2 * Math.exp(-Math.pow((((turn - 2.75) % TAU) + TAU + Math.PI) % TAU - Math.PI, 2) * 1.6)) + spin);          // quicker past the empty ocean
    if (wave >= 0) { const was = wave * 1050; wave += dt; const now = wave * 1050; LETTERS.forEach((p, i) => { const d = Math.abs(p.at[0] + p.s[2] / 2 - waveAt); if (d >= was && d < now) hop(i); }); if (now > 1750) wave = -1; }
    if (sweep >= 0 && (sweep += dt / 1.15) > 1) sweep = -1;
    if (tower >= 0) { tower += dt; if (Math.random() < dt * 26) { const y = 90 + Math.random() * 235, k = Math.pow((y - 75) / 270, 1.7); glints.push({ x: 911 - 8 * k + (Math.random() - 0.5) * (10 + 105 * k), y, t: 0, r: 20 + Math.random() * 14 }); } if (tower > 2.4) tower = -1; }
    for (const l of L) {
      l.rest -= dt; if (l.v || l.y > 0) { l.y += l.v * dt; l.v -= 980 * dt; if (l.y <= 0) { l.y = 0; l.qv = -clamp(-l.v / 265, 0, 1.5) * 2.7; l.v = 0; l.rest = 0.3; } }
      l.qv += (-260 * l.q - 13 * l.qv) * dt; l.q += l.qv * dt;
    }
    if ((birds += dt) > 13) birds = 0;

    // ---- drawing, from the back to the front
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height);
    if (birds >= 0 && birds < 8.5) flock(-120 + birds * 215);
    const x0 = Math.round(X(0)), y0 = Math.round(Yy(0)), foot = Math.round(FOOT * s);
    if (wave < 0) g.drawImage(sky, x0, y0);
    else for (let x = 0, w = Math.max(2, Math.round(4 * s)); x < sky.width; x += w) { const up = Math.round(foot * 0.052 * bump((x + w / 2) / s) * 4) / 4; g.drawImage(sky, x, 0, w, foot, x0 + x, y0 - up, w, foot + up); }
    const lift = (x: number, y: number) => (FOOT - y) * 0.052 * bump(x);
    clock(741.2, 178.6, 14.6, 13.8, lift(741, 178)); clock(782.2, 183.7, 5.9, 12.3, lift(782, 183));
    if (opt.night) for (const [x, y, p] of windows) { const a = 0.55 + 0.45 * Math.sin(t * 0.5 + p); if (a > 0.3) { g.fillStyle = `rgba(255,222,120,${a})`; g.fillRect(X(x), Yy(y - lift(x, y)), 4.2 * s, 6 * s); } }
    for (const [x, y, r, p] of [[608, 152, 34, 0], [608, 262, 46, 1.4]]) { const a = 0.16 + 0.16 * Math.sin(t * 2.2 + p), gl = g.createRadialGradient(X(x), Yy(y), 0, X(x), Yy(y), r * s); gl.addColorStop(0, `rgba(255,90,190,${a})`); gl.addColorStop(1, 'rgba(255,90,190,0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = gl; g.fillRect(X(x - r), Yy(y - r), 2 * r * s, 2 * r * s); g.globalCompositeOperation = 'source-over'; }
    FLAGS.forEach((f, i) => drawFlag(i, t, wind, lift(f.at[0], f.at[1] + 30)));
    g.drawImage(plate, x0, y0);

    const q = pen(word); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, word.width, word.height);
    LETTERS.forEach((p, i) => {
      const l = L[i], sq = l.q + clamp(Math.abs(l.v) / 2600, 0, 0.09), [sx, sy, w, h] = p.s;
      q.setTransform(1, 0, 0, 1, X(p.at[0] + w / 2), Yy(p.at[1] + h - l.y)); if (l.y) q.rotate(l.lean * Math.sin(clamp(l.y / 36) * Math.PI / 2)); q.scale(1 - sq * 0.7, 1 + sq);
      q.drawImage(sheet, sx * s, sy * s, w * s, h * s, (-w / 2) * s, -h * s, w * s, h * s);
    });
    q.setTransform(1, 0, 0, 1, 0, 0);
    if (sweep >= 0) { const c = X(mix(-260, W + 260, sweep)), b = 130 * s, gr = q.createLinearGradient(c - b, 0, c + b, b * 0.7); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.42, 'rgba(255,255,255,.12)'); gr.addColorStop(0.5, 'rgba(255,255,255,.8)'); gr.addColorStop(0.58, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); q.globalCompositeOperation = 'source-atop'; q.fillStyle = gr; q.fillRect(0, 0, word.width, word.height); }
    g.drawImage(word, 0, 0);

    const orbit = t * 0.62 + 0.4; if (Math.sin(orbit) <= 0) plane(orbit);
    drawGlobe(turn, turn * 1.22 + 1.1);
    const ring = g.createRadialGradient(X(GX), Yy(GY), br * 0.93, X(GX), Yy(GY), br * 1.07); ring.addColorStop(0, 'rgba(120,210,255,0)'); ring.addColorStop(0.5, 'rgba(120,210,255,.34)'); ring.addColorStop(1, 'rgba(120,210,255,0)'); g.fillStyle = ring; g.beginPath(); g.arc(X(GX), Yy(GY), br * 1.07, 0, TAU); g.fill();
    if (Math.sin(orbit) > 0) plane(orbit);
    star(392, 334, 40 + 14 * Math.sin(t * 2.6), 0.55 + 0.45 * Math.sin(t * 2.6), t * 0.25);
    for (let i = glints.length - 1; i >= 0; i--) { const b = glints[i]; b.t += dt * (b.r > 40 ? 1.4 : 2.6); if (b.t > 1) glints.splice(i, 1); else star(b.x, b.y, b.r * Math.sin(b.t * Math.PI), Math.sin(b.t * Math.PI), b.t * 0.8); }
    for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.t += dt; if (b.t > b.life) { bits.splice(i, 1); continue; } b.vy += 620 * dt; b.vx *= 1 - dt; b.x += b.vx * dt; b.y += b.vy * dt; g.save(); g.translate(X(b.x), Yy(b.y)); g.rotate(b.t * 9 + i); g.globalAlpha = clamp((b.life - b.t) * 4); g.fillStyle = b.c; g.fillRect(-b.r * s, -b.r * 0.6 * s * Math.cos(b.t * 12 + i), 2 * b.r * s, 1.2 * b.r * s * Math.cos(b.t * 12 + i)); g.restore(); }
  }

  const spot = (e: { clientX: number; clientY: number }) => { const b = canvas.getBoundingClientRect(); return [((e.clientX - b.left) / b.width) * (W + 2 * MX) - MX, ((e.clientY - b.top) / b.height) * (H + 2 * MY) - MY]; };
  const letterAt = (x: number, y: number) => LETTERS.findIndex(p => x > p.at[0] && x < p.at[0] + p.s[2] && y > p.at[1] - 10 && y < p.at[1] + p.s[3] + 10);
  const go = (yes: boolean) => { if (dead || yes === on) return; on = yes; if (on) { last = performance.now(); if (!raf) raf = requestAnimationFrame(frame); } else { cancelAnimationFrame(raf); raf = 0; } };
  if (!fit()) await new Promise(r => setTimeout(r, 60)); fit();
  return {
    run: go,
    resize: () => { if (!dead) fit(); },
    /** The pointer passes: letters under it hop, the globe turns with it, the wind picks up. */
    over(e: PointerEvent) { const [x, y] = spot(e); gust = Math.min(1.6, gust + 0.05); const i = letterAt(x, y); if (i >= 0) hop(i); else if (Math.hypot(x - GX, y - GY) < GR) spin = clamp(spin + (e.movementX || 0) * 0.05, -5, 5); },
    /** A tap: the letter jumps high with confetti, the globe spins, anywhere else the wave starts from the finger. */
    tap(e: { clientX: number; clientY: number }) { const [x, y] = spot(e), i = letterAt(x, y); if (Math.hypot(x - GX, y - GY) < GR) { spin = 7; party(GX, GY - 90, 26); } else if (i >= 0) { L[i].rest = 0; hop(i, 1.5); party(x, LETTERS[i].at[1] + 20, 14); } else stadium(x); },
    stop() { go(false); dead = true; },
    /** For checking a still moment. */
    at(sec: number) { on = true; last = performance.now(); for (let i = 0; i < sec * 30; i++) { last = 0; cancelAnimationFrame(raf); frame(33); } on = false; cancelAnimationFrame(raf); raf = 0; },
  };
}
