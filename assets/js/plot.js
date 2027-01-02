/* Small canvas plots: line, dots, bars, heat map, image. Colours come from the style sheet. */
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const all = new Set();
const ro = new ResizeObserver(es => es.forEach(e => e.target._draw && e.target._draw()));
export const redraw = () => all.forEach(c => c.isConnected ? c._draw() : (all.delete(c), ro.unobserve(c)));
const SER = ['--hue', '--s2', '--s3'];
export function ticks(a, b, n) {
  const s = (b - a) / n, p = 10 ** Math.floor(Math.log10(s)), q = [1, 2, 2.5, 5, 10].find(k => k * p >= s) * p, o = [];
  for (let v = Math.ceil(a / q - 1e-9) * q; v <= b + q * 1e-6; v += q) o.push(Math.abs(v) < q * 1e-6 ? 0 : v); return o;
}
export const num = v => { const a = Math.abs(v); return !a ? '0' : a >= 1e7 || a < 1e-4 ? v.toExponential(1).replace('e+', 'e') : a >= 1000 ? Math.round(v).toLocaleString('en-US') : String(+v.toPrecision(3)); };
function setup(c, o) {
  const w = c.clientWidth || 300, h = c.clientHeight || 200, d = Math.min(3, devicePixelRatio || 1); c.width = w * d; c.height = h * d;
  const g = c.getContext('2d'); g.scale(d, d); g.clearRect(0, 0, w, h); g.font = '12.5px ' + getComputedStyle(c).fontFamily; g.lineJoin = 'round';
  return { g, w, h };
}
export function plot(c, o) {
  c._o = o; c.setAttribute('role', 'img'); c.setAttribute('aria-label', o.label || `${o.yl || 'Value'} against ${o.xl || 'time'}`);
  if (!c._draw) { c._draw = () => draw(c); all.add(c); ro.observe(c); c.addEventListener('pointermove', e => { c._px = e.offsetX; draw(c); }); c.addEventListener('pointerleave', () => { c._px = null; draw(c); }); }
  draw(c);
}
function draw(c) {
  const o = c._o, { g, w, h } = setup(c, o), ink = css('--ink'), mut = css('--muted'), line = css('--line'), S = o.series || [];
  let x0 = o.x0, x1 = o.x1, y0 = o.y0, y1 = o.y1;
  if (o.heat) ({ x0, x1, y0, y1 } = o.heat);
  else {
    let a = Infinity, b = -Infinity, p = Infinity, q = -Infinity;
    for (const s of S) { for (const v of s.x) { if (v < a) a = v; if (v > b) b = v; } for (let i = 0; i < s.y.length; i++) { const v = s.y[i]; if (x0 !== undefined && (s.x[i] < x0 || s.x[i] > x1)) continue; if (v < p) p = v; if (v > q) q = v; } }
    x0 ??= a; x1 ??= b; const m = (q - p) * 0.06 || 1; y0 ??= o.kind === 'bars' ? 0 : p - m; y1 ??= q + m * (o.marks && o.marks.some(k => k.label) ? 3 : 1);
    if (o.kind === 'dots') { const k = (x1 - x0) * 0.06 || 1; x0 -= k; x1 += k; if (o.square) { const r = Math.max(Math.abs(x0), x1, Math.abs(y0), y1); x0 = y0 = -r; x1 = y1 = r; } }
    if (o.kind === 'bars') { const k = S[0].x[1] - S[0].x[0]; x0 -= k / 2; x1 += k / 2; }
  }
  if (x1 === x0) x1 = x0 + 1; if (y1 === y0) y1 = y0 + 1;
  const ty = o.noy ? [] : ticks(y0, y1, h < 150 ? 3 : 5), ly = Math.max(0, ...ty.map(v => g.measureText(num(v)).width)) + 10, L = o.bare ? 0 : ly, T = o.bare ? 2 : 22, B = h - (o.bare ? 2 : 38), R = w - (o.bare ? 0 : 10);
  c._at = p => x0 + (Math.min(R, Math.max(L, p)) - L) / (R - L) * (x1 - x0); const X = v => L + (v - x0) / (x1 - x0) * (R - L), Y = v => B - (v - y0) / (y1 - y0) * (B - T);
  if (!o.bare) {
    g.lineWidth = 1; g.strokeStyle = line; g.fillStyle = mut; g.textBaseline = 'middle'; g.textAlign = 'right';
    for (const v of ty) { const y = Math.round(Y(v)) + 0.5; g.beginPath(); g.moveTo(L, y); g.lineTo(R, y); g.stroke(); g.fillText(num(v), L - 6, y); }
    g.textBaseline = 'top'; g.textAlign = 'center'; let last = -1e9;
    for (const v of o.nox ? [] : ticks(x0, x1, Math.max(2, Math.floor((R - L) / 90)))) { const s = num(v), k = g.measureText(s).width / 2, x = Math.min(R - k, Math.max(L + k, X(v))); if (x - k < last) continue; g.fillText(s, x, B + 6); last = x + k + 8; }
    g.textAlign = 'right'; g.fillText(o.xl || 'Time (s)', R, B + 21); g.textAlign = 'left'; g.fillText(o.yl || '', 0, 3);
  }
  g.save(); g.beginPath(); g.rect(L, T - 2, R - L, B - T + 4); g.clip();
  if (o.heat) { const q = o.heat; c._img ||= document.createElement('canvas'); const I = q.img(c._img); g.imageSmoothingEnabled = false; g.drawImage(I, X(x0), Y(y1), X(x1) - X(x0), Y(y0) - Y(y1)); }
  if (o.grid) { g.strokeStyle = line; g.lineWidth = 0.5; g.beginPath(); for (let v = Math.ceil(x0 / o.grid[0]) * o.grid[0]; v <= x1; v += o.grid[0]) { g.moveTo(X(v), T); g.lineTo(X(v), B); } for (let v = Math.ceil(y0 / o.grid[1]) * o.grid[1]; v <= y1; v += o.grid[1]) { g.moveTo(L, Y(v)); g.lineTo(R, Y(v)); } g.stroke(); }
  for (const v of o.lines || []) { g.strokeStyle = mut; g.globalAlpha = 0.5; g.lineWidth = 1; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(R, Y(v)); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
  S.forEach((s, j) => {
    const col = css(s.color || SER[j % 3]); g.strokeStyle = g.fillStyle = col; g.lineWidth = s.width || (o.bare ? 1.6 : 1.5); const k = s.kind || o.kind, n = s.x.length;
    if (k === 'dots') { g.globalAlpha = n > 400 ? 0.45 : 0.75; for (let i = 0; i < n; i++) { g.beginPath(); g.arc(X(s.x[i]), Y(s.y[i]), s.r || (n > 2000 ? 1.1 : 2.4), 0, 7); g.fill(); } g.globalAlpha = 1; }
    else if (k === 'bars') { const bw = Math.max(1, (X(s.x[1]) - X(s.x[0])) * 0.78); for (let i = 0; i < n; i++) g.fillRect(X(s.x[i]) - bw / 2, Y(s.y[i]), bw, Y(0) - Y(s.y[i])); }
    else if (k === 'stems') { for (let i = 0; i < n; i++) { g.beginPath(); g.moveTo(X(s.x[i]), Y(0)); g.lineTo(X(s.x[i]), Y(s.y[i])); g.stroke(); g.beginPath(); g.arc(X(s.x[i]), Y(s.y[i]), 3, 0, 7); g.fill(); } }
    else { /* thin long signals: keep the highest and lowest sample of each pixel column */
      const sorted = n > 3 * (R - L); g.beginPath();
      if (!sorted) for (let i = 0; i < n; i++) g.lineTo(X(s.x[i]), Y(s.y[i]));
      else { let px = null, a = 0, b = 0; for (let i = 0; i < n; i++) { const x = Math.round(X(s.x[i])); if (x !== px) { if (px !== null) { g.lineTo(px, Y(a)); g.lineTo(px, Y(b)); } px = x; a = b = s.y[i]; } else { if (s.y[i] < a) a = s.y[i]; if (s.y[i] > b) b = s.y[i]; } } g.lineTo(px, Y(a)); g.lineTo(px, Y(b)); }
      g.stroke();
    }
  });
  for (const q of o.tags || []) { const k = g.measureText(q.t).width; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = css('--bg'); g.globalAlpha = 0.75; g.fillRect(X(q.x) + 2, Y(q.y) - 8, k + 6, 16); g.globalAlpha = 1; g.fillStyle = ink; g.fillText(q.t, X(q.x) + 5, Y(q.y)); }
  for (const m of o.marks || []) { const x = X(m.x); g.strokeStyle = ink; g.lineWidth = 1; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(x, T); g.lineTo(x, B); g.stroke(); g.setLineDash([]); if (m.label) { const k = g.measureText(m.label).width; const q = x + 5 + k > R ? x - k - 5 : x + 5, y = T + (m.row || 0) * 15; g.fillStyle = css('--bg'); g.globalAlpha = 0.85; g.fillRect(q - 2, y, k + 4, 15); g.globalAlpha = 1; g.fillStyle = ink; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText(m.label, q, y + 1); } }
  g.restore();
  const names = S.filter(s => s.name); if (names.length) { g.textBaseline = 'top'; g.textAlign = 'right'; let x = R; for (const s of [...names].reverse()) { const j = S.indexOf(s); g.fillStyle = css(s.color || SER[j % 3]); g.fillText(s.name, x, 3); x -= g.measureText(s.name).width + 14; } }
  if (c._px != null && !o.bare && S.length && !S.some(s => (s.kind || o.kind) === 'dots') && c._px > L && c._px < R) {
    const v = x0 + (c._px - L) / (R - L) * (x1 - x0), s = S[0]; let i = 0, a = 0, b = s.x.length - 1; while (b - a > 1) { i = (a + b) >> 1; if (s.x[i] < v) a = i; else b = i; } i = v - s.x[a] < s.x[b] - v ? a : b;
    const t = `${num(s.x[i])} : ${num(s.y[i])}`; g.strokeStyle = mut; g.beginPath(); g.moveTo(X(s.x[i]), T); g.lineTo(X(s.x[i]), B); g.stroke(); const k = g.measureText(t).width + 10, q = Math.min(R - k, X(s.x[i]) + 6); g.fillStyle = ink; g.fillRect(q, B - 24, k, 19); g.fillStyle = css('--bg'); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(t, q + 5, B - 14);
  }
}
/* Colour scale for spectrograms: paper to ink through the accent, readable in both looks. */
const ramp = () => [[5, 21, 26], [12, 60, 66], [28, 143, 139], [95, 230, 222], [240, 255, 253]];
export const colour = (v, R) => { const q = Math.min(0.9999, Math.max(0, v)) * (R.length - 1), i = Math.floor(q), f = q - i; return [0, 1, 2].map(k => R[i][k] + f * (R[i + 1][k] - R[i][k])); };
/* cols[time][frequency]; shown over `span` decibels below the maximum. */
export function heat(cols, { x0, x1, y0 = 0, y1, span = 60, linear = false }) {
  return { x0, x1, y0, y1, img(c) {
    const W = cols.length, H = cols[0].length, R = ramp(); c.width = W; c.height = H; const g = c.getContext('2d'), d = g.createImageData(W, H); let m = 1e-300; for (const q of cols) for (const v of q) if (v > m) m = v;
    for (let i = 0; i < W; i++) for (let j = 0; j < H; j++) { const v = cols[i][j], t = linear ? v / m : 1 + 20 * Math.log10(v / m + 1e-15) / span, q = colour(t, R), k = 4 * ((H - 1 - j) * W + i); d.data[k] = q[0]; d.data[k + 1] = q[1]; d.data[k + 2] = q[2]; d.data[k + 3] = 255; }
    g.putImageData(d, 0, 0); return c;
  } };
}
export function image(c, { n, data, lo, hi, label }) {
  c.width = c.height = n; const g = c.getContext('2d'), d = g.createImageData(n, n); for (let i = 0; i < n * n; i++) { const v = Math.max(0, Math.min(1, (data[i] - lo) / (hi - lo))) * 255; d.data.set([v, v, v, 255], 4 * i); } g.putImageData(d, 0, 0); c.setAttribute('role', 'img'); c.setAttribute('aria-label', label);
}
