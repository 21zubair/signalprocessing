/* Signal processing used by every lab. Plain functions, no dependencies, tested in tests/. */
export const TAU = Math.PI * 2;
export const pow2 = n => 2 ** Math.ceil(Math.log2(n));
export const mean = x => { let s = 0; for (const v of x) s += v; return s / x.length; };
export const std = x => { const m = mean(x); let s = 0; for (const v of x) s += (v - m) ** 2; return Math.sqrt(s / x.length); };
export const rms = x => { let s = 0; for (const v of x) s += v * v; return Math.sqrt(s / x.length); };
export const median = x => { const a = Float64Array.from(x).sort(), h = a.length >> 1; return a.length % 2 ? a[h] : (a[h - 1] + a[h]) / 2; };
export const argmax = (y, a = 0, b = y.length) => { let k = a; for (let i = a; i < b; i++) if (y[i] > y[k]) k = i; return k; };
export const range = (n, f = i => i) => Float64Array.from({ length: n }, (_, i) => f(i));

/* Seeded random numbers: the same settings always give the same signal. */
export function rng(seed = 1) {
  let a = seed >>> 0;
  const u = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  u.n = () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(TAU * u());
  return u;
}

/* Radix-2 FFT in place. The length must be a power of two. */
export function fft(re, im, inv = false) {
  const n = re.length;
  if (n & (n - 1)) throw new Error('FFT length must be a power of two');
  for (let i = 1, j = 0; i < n; i++) {
    let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const w = (inv ? TAU : -TAU) / len, h = len >> 1;
    for (let k = 0; k < h; k++) {
      const c = Math.cos(w * k), s = Math.sin(w * k);
      for (let i = k; i < n; i += len) {
        const j = i + h, a = re[j] * c - im[j] * s, b = re[j] * s + im[j] * c;
        re[j] = re[i] - a; im[j] = im[i] - b; re[i] += a; im[i] += b;
      }
    }
  }
  if (inv) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
}

export const WINDOWS = {
  rectangular: () => 1,
  hann: u => 0.5 - 0.5 * Math.cos(TAU * u),
  hamming: u => 0.54 - 0.46 * Math.cos(TAU * u),
  blackman: u => 0.42 - 0.5 * Math.cos(TAU * u) + 0.08 * Math.cos(2 * TAU * u),
  flattop: u => 0.21557895 - 0.41663158 * Math.cos(TAU * u) + 0.277263158 * Math.cos(2 * TAU * u) - 0.083578947 * Math.cos(3 * TAU * u) + 0.006947368 * Math.cos(4 * TAU * u)
};

/* One-sided amplitude spectrum: a sine of amplitude A gives a peak of height A. */
export function spectrum(x, fs, { window = 'hann', pad = 1, detrend = true } = {}) {
  const n = x.length, N = pow2(n * pad), m = detrend ? mean(x) : 0, re = new Float64Array(N), im = new Float64Array(N), w = WINDOWS[window];
  let g = 0;
  for (let i = 0; i < n; i++) { const v = w(i / n); g += v; re[i] = (x[i] - m) * v; }
  fft(re, im);
  const h = N / 2 + 1, f = range(h, i => i * fs / N), a = range(h, i => (i && i < N / 2 ? 2 : 1) * Math.hypot(re[i], im[i]) / g);
  return { f, a };
}

/* Welch power spectral density, Hann window, half overlap. Units: x squared per Hz. */
export function welch(x, fs, seg = 256) {
  const w = range(seg, i => WINDOWS.hann(i / seg)), U = w.reduce((s, v) => s + v * v, 0), h = seg / 2 + 1, p = new Float64Array(h);
  let c = 0;
  for (let s = 0; s + seg <= x.length; s += seg >> 1, c++) {
    const q = x.slice(s, s + seg), m = mean(q), re = range(seg, i => (q[i] - m) * w[i]), im = new Float64Array(seg);
    fft(re, im);
    for (let i = 0; i < h; i++) p[i] += (i && i < seg / 2 ? 2 : 1) * (re[i] ** 2 + im[i] ** 2) / (fs * U);
  }
  return { f: range(h, i => i * fs / seg), p: p.map(v => v / c), segments: c };
}

/* Short-time Fourier transform magnitude, as columns in time. */
export function stft(x, fs, seg = 256, cols = 160) {
  const n = x.length, N = Math.max(seg, 128), h = N / 2 + 1, hop = Math.max(1, (n - seg) / Math.max(1, cols - 1)), w = range(seg, i => WINDOWS.hann(i / seg)), g = w.reduce((a, b) => a + b, 0), C = [], m = mean(x);
  for (let c = 0; c < cols; c++) {
    const s = Math.round(c * hop); if (s + seg > n) break;
    const re = new Float64Array(N), im = new Float64Array(N);
    for (let i = 0; i < seg; i++) re[i] = (x[s + i] - m) * w[i];
    fft(re, im);
    C.push(range(h, i => 2 * Math.hypot(re[i], im[i]) / g));
  }
  return { cols: C, t0: seg / 2 / fs, t1: (n - seg / 2) / fs, fmax: fs / 2 };
}

/* Continuous wavelet transform with a Morlet wavelet of w0 radians. freqs in Hz. */
export function cwt(x, fs, freqs, w0 = 6) {
  const n = x.length, N = pow2(n * 2), R = new Float64Array(N), I = new Float64Array(N), m = mean(x);
  for (let i = 0; i < n; i++) R[i] = x[i] - m;
  fft(R, I);
  return freqs.map(f => {
    const re = new Float64Array(N), im = new Float64Array(N);
    for (let k = 1; k < N / 2; k++) { const g = 2 * Math.exp(-0.5 * (w0 * (k * fs / N) / f - w0) ** 2); re[k] = R[k] * g; im[k] = I[k] * g; }
    fft(re, im, true);
    return range(n, i => Math.hypot(re[i], im[i]));
  });
}

/* Analytic signal; its magnitude is the envelope. */
export function envelope(x) {
  const n = x.length, N = pow2(n), re = new Float64Array(N), im = new Float64Array(N), m = mean(x);
  for (let i = 0; i < n; i++) re[i] = x[i] - m;
  fft(re, im);
  for (let i = 1; i < N / 2; i++) { re[i] *= 2; im[i] *= 2; }
  for (let i = N / 2 + 1; i < N; i++) re[i] = im[i] = 0;
  fft(re, im, true);
  return range(n, i => Math.hypot(re[i], im[i]));
}

/* Butterworth filter as second-order sections (bilinear transform). order: 2, 4 or 6. */
export function butter(type, fc, fs, order = 4) {
  const w = TAU * Math.min(Math.max(fc, 1e-9), fs * 0.499) / fs, c = Math.cos(w), s = Math.sin(w), out = [];
  for (let k = 0; k < order / 2; k++) {
    const al = s * Math.cos(Math.PI * (2 * k + 1) / (2 * order)), a0 = 1 + al, b = type === 'low' ? (1 - c) / 2 : (1 + c) / 2;
    out.push({ b: [b / a0, (type === 'low' ? 2 : -2) * b / a0, b / a0], a: [-2 * c / a0, (1 - al) / a0] });
  }
  return out;
}
export function sosfilt(sos, x) {
  let y = Float64Array.from(x);
  for (const { b, a } of sos) { let u = 0, v = 0; y = y.map(q => { const o = b[0] * q + u; u = b[1] * q - a[0] * o + v; v = b[2] * q - a[1] * o; return o; }); }
  return y;
}
/* Forward and backward: no phase shift, twice the attenuation. Ends are mirrored first. */
export function filtfilt(sos, x) {
  const n = x.length, p = Math.min(n - 1, 3000), e = new Float64Array(n + 2 * p);
  for (let i = 0; i < p; i++) { e[i] = 2 * x[0] - x[p - i]; e[n + p + i] = 2 * x[n - 1] - x[n - 2 - i]; }
  e.set(x, p);
  return sosfilt(sos, sosfilt(sos, e).reverse()).reverse().slice(p, p + n);
}
export const bandpass = (x, fs, lo, hi, order = 4) => { let y = x; if (lo > 0) y = filtfilt(butter('high', lo, fs, order), y); if (hi < fs / 2) y = filtfilt(butter('low', hi, fs, order), y); return y; };
export const gain = (sos, f, fs) => {
  const w = TAU * f / fs; let g = 1;
  for (const { b, a } of sos) { const c = Math.cos(w), s = Math.sin(w), d = Math.cos(2 * w), e = Math.sin(2 * w); g *= Math.hypot(b[0] + b[1] * c + b[2] * d, b[1] * s + b[2] * e) / Math.hypot(1 + a[0] * c + a[1] * d, a[0] * s + a[1] * e); }
  return g;
};

/* Cross-correlation of x with a template h; index = position where h starts in x. */
export function matched(x, h) {
  const N = pow2(x.length + h.length), a = new Float64Array(N), b = new Float64Array(N), c = new Float64Array(N), d = new Float64Array(N);
  a.set(x); c.set(h); fft(a, b); fft(c, d);
  for (let i = 0; i < N; i++) { const r = a[i] * c[i] + b[i] * d[i], q = b[i] * c[i] - a[i] * d[i]; a[i] = r; b[i] = q; }
  fft(a, b, true);
  return a.slice(0, x.length);
}
export function autocorr(x, lags) {
  const m = mean(x), y = Float64Array.from(x, v => v - m), r = matched(y, y).slice(0, lags);
  return r.map(v => v / r[0]);
}
export function movmean(x, k) {
  const n = x.length, c = new Float64Array(n + 1), h = k >> 1; for (let i = 0; i < n; i++) c[i + 1] = c[i] + x[i];
  return range(n, i => { const a = Math.max(0, i - h), b = Math.min(n, i + h + 1); return (c[b] - c[a]) / (b - a); });
}
/* Peaks above thr, at least dist samples apart, highest first, returned in order of position. */
export function peaks(y, thr, dist = 1) {
  const c = []; for (let i = 1; i < y.length - 1; i++) if (y[i] > thr && y[i] >= y[i - 1] && y[i] > y[i + 1]) c.push(i);
  c.sort((a, b) => y[b] - y[a]); const keep = [];
  for (const i of c) if (keep.every(j => Math.abs(i - j) >= dist)) keep.push(i);
  return keep.sort((a, b) => a - b);
}
/* Parabola through three points: peak position between the samples. */
export const refine = (y, k) => { const a = y[k - 1], b = y[k], c = y[k + 1], d = a - 2 * b + c; return d ? k + 0.5 * (a - c) / d : k; };
/* Least squares: columns A, right side y. */
export function lstsq(A, y) {
  const n = A.length, M = A.map((c, i) => [...A.map(d => c.reduce((s, v, k) => s + v * d[k], 0)), c.reduce((s, v, k) => s + v * y[k], 0)]);
  for (let i = 0; i < n; i++) {
    let p = i; for (let r = i; r < n; r++) if (Math.abs(M[r][i]) > Math.abs(M[p][i])) p = r; [M[i], M[p]] = [M[p], M[i]];
    for (let r = 0; r < n; r++) if (r !== i) { const q = M[r][i] / M[i][i]; for (let c = i; c <= n; c++) M[r][c] -= q * M[i][c]; }
  }
  return M.map((r, i) => r[n] / r[i]);
}
export function fft2(re, im, n, inv) {
  const a = new Float64Array(n), b = new Float64Array(n);
  for (let r = 0; r < n; r++) { const u = re.subarray(r * n, r * n + n), v = im.subarray(r * n, r * n + n); fft(u, v, inv); }
  for (let c = 0; c < n; c++) { for (let r = 0; r < n; r++) { a[r] = re[r * n + c]; b[r] = im[r * n + c]; } fft(a, b, inv); for (let r = 0; r < n; r++) { re[r * n + c] = a[r]; im[r * n + c] = b[r]; } }
}
