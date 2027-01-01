/* One simulated signal per field, and the calculation that a specialist would do on it.
   make(p) returns { fs, x, yl, xl?, answer }. answer.est holds what was estimated and what was put in. */
import { TAU, rng, range, mean, std, rms, median, argmax, fft, fft2, spectrum, welch, envelope, bandpass, filtfilt, butter, matched, autocorr, movmean, peaks, refine, lstsq } from './dsp.js';
export const P = (id, name, min, max, step, value, unit = '') => ({ id, name, min, max, step, value, unit });
export const gauss = (t, c, w) => Math.exp(-0.5 * ((t - c) / w) ** 2);
export const noise = (n, s, seed) => { const r = rng(seed); return range(n, () => s * r.n()); };
const pink = (n, s, seed) => { const r = rng(seed); let a = 0, b = 0, c = 0; const x = range(n, () => { const w = r.n(); a = 0.997 * a + 0.03 * w; b = 0.97 * b + 0.06 * w; c = 0.8 * c + 0.1 * w; return a + b + c; }); const k = s / std(x); return x.map(v => v * k); };
export const est = (label, value, truth, unit, digits = 2) => ({ label, value, truth, unit, digits });
export const at = (f, v) => { let k = 0; while (k < f.length - 1 && f[k] < v) k++; return k; };

export const SIG = {};

SIG.gw = { audio: true, params: [P('mc', 'Chirp mass', 15, 40, 0.5, 28, 'Suns'), P('noise', 'Noise', 0, 4, 0.1, 1.5, '')], make(p) {
  const fs = 4096, n = 4096, e = noise(n, p.noise, 2), wave = (M, ph) => { const m = M * 4.925491e-6; return range(n, i => { const tau = 0.95 - i / fs; if (tau < 0.006) return 0; const f = Math.pow(5 / (256 * tau), 0.375) * Math.pow(m, -0.625) / Math.PI; return Math.pow(f / 60, 2 / 3) * Math.cos(-2 * Math.pow(tau / (5 * m), 0.625) + ph) * Math.min(1, i / 300); }); };
  const s = wave(p.mc, 0.7), x = s.map((v, i) => v + e[i]), T = range(101, i => 15 + 0.25 * i), S = T.map(M => { const a = wave(M, 0), b = wave(M, Math.PI / 2), d = (u, v) => u.reduce((q, w, i) => q + w * v[i], 0); return Math.hypot(d(x, a), d(x, b)) / Math.sqrt(d(a, a)) / Math.max(p.noise, 0.3); }), k = argmax(S);
  return { fs, x, yl: 'Strain (noise whitened)', answer: { title: 'A bank of 101 templates, one best match', kind: 'line', series: [{ x: T, y: S }], xl: 'Chirp mass of the template (Suns)', yl: 'Signal to noise', marks: [{ x: T[k], label: 'best' }], est: est('Chirp mass', T[k], p.mc, 'Suns', 1) } };
} };

SIG.climate = { params: [P('trend', 'Rise per year', 0.5, 4, 0.1, 2, 'ppm'), P('noise', 'Scatter', 0, 3, 0.1, 0.6, 'ppm')], make(p) {
  const n = 480, e = noise(n, p.noise, 3), x = range(n, i => 340 + p.trend * i / 12 + 3.2 * Math.sin(TAU * i / 12) + 0.8 * Math.cos(2 * TAU * i / 12) + e[i]);
  const c = lstsq([range(n, () => 1), range(n, i => i / 12), ...[1, 2].flatMap(k => [range(n, i => Math.sin(k * TAU * i / 12)), range(n, i => Math.cos(k * TAU * i / 12))])], x);
  return { fs: 12, x, yl: 'Gas in air (ppm)', xl: 'Time (years)', fu: 'cycles per year', answer: { title: 'Trend and season, separated by least squares', kind: 'line', series: [{ x: range(n, i => i / 12), y: range(n, i => x[i] - c[0] - c[1] * i / 12), name: 'after the trend is removed' }], xl: 'Time (years)', yl: 'ppm', est: est('Rise per year', c[1], p.trend, 'ppm') } };
} };

SIG.tide = { params: [P('days', 'Length of record', 4, 60, 1, 45, 'days'), P('noise', 'Weather', 0, 0.5, 0.02, 0.15, 'm')], make(p) {
  const n = p.days * 24, W = [['M2', 12.4206, 1.2], ['S2', 12, 0.45], ['K1', 23.9345, 0.3], ['O1', 25.8193, 0.25]], e = pink(n, p.noise || 1e-9, 5);
  const x = range(n, i => 3 + W.reduce((s, w, k) => s + w[2] * Math.cos(TAU * i / w[1] + k), 0) + e[i]), s = spectrum(x, 24, { pad: 8 }), m = at(s.f, 3.2);
  const C = lstsq([range(n, () => 1), ...W.flatMap(w => [range(n, i => Math.cos(TAU * i / w[1])), range(n, i => Math.sin(TAU * i / w[1]))])], x);
  return { fs: 24, x, yl: 'Sea level (m)', xl: 'Time (days)', fu: 'cycles per day', answer: { title: 'Two tides only 25 minutes apart', kind: 'line', series: [{ x: s.f.slice(0, m), y: s.a.slice(0, m) }], marks: W.map(w => ({ x: 24 / w[1], label: w[0] })), xl: 'Cycles per day', yl: 'Amplitude (m)', est: est('Height of the M2 tide', Math.hypot(C[1], C[2]), 1.2, 'm') } };
} };

SIG.exo = { params: [P('period', 'Orbit', 3, 15, 0.1, 7.3, 'days'), P('depth', 'Dip', 200, 3000, 50, 1000, 'ppm')], make(p) {
  const per = 48, n = 90 * per, e = noise(n, 600, 7), x = range(n, i => { const ph = ((i / per - 1.1) % p.period + p.period) % p.period; return (ph < 0.18 ? -p.depth : 0) + e[i]; });
  const y = x.map(v => v - mean(x)), T = range(1200, i => 2.5 * 7 ** (i / 1199)), B = 80, pow = T.map(q => {
    const s = new Float64Array(B), c = new Float64Array(B); for (let i = 0; i < n; i++) { const k = Math.floor((i / per / q % 1) * B); s[k] += y[i]; c[k]++; }
    let best = 0; const w = Math.max(1, Math.round(0.18 / q * B)); for (let k = 0; k < B; k++) { let a = 0, b = 0; for (let j = 0; j < w; j++) { a += s[(k + j) % B]; b += c[(k + j) % B]; } if (a < 0) best = Math.max(best, -a / Math.sqrt(b)); } return best / 600;
  });
  return { fs: per, x, yl: 'Brightness (ppm)', xl: 'Time (days)', fu: 'cycles per day', dots: true, answer: { title: 'Fold at every trial period, look for a box', kind: 'line', series: [{ x: T, y: pow }], xl: 'Trial period (days)', yl: 'Signal to noise', marks: [{ x: T[argmax(pow)], label: 'best' }], est: est('Orbit', T[argmax(pow)], p.period, 'days') } };
} };

SIG.finance = { params: [P('vol', 'Yearly volatility', 8, 60, 1, 20, '%'), P('mem', 'Memory of volatility', 0, 0.98, 0.01, 0.95, '')], make(p) {
  const n = 2048, r = rng(11), v0 = (p.vol / Math.sqrt(252)) ** 2, a = p.mem * 0.1, b = p.mem * 0.9; let v = v0;
  const x = range(n, () => { const e = Math.sqrt(v) * r.n(); v = v0 * (1 - a - b) + a * e * e + b * v; return e; }), L = 60;
  return { fs: 252, x, yl: 'Daily return (%)', xl: 'Time (years)', fu: 'cycles per year', answer: { title: 'The sign is forgotten, the size is remembered', kind: 'line', series: [{ x: range(L - 1, i => i + 1), y: autocorr(x, L).slice(1), name: 'returns' }, { x: range(L - 1, i => i + 1), y: autocorr(x.map(Math.abs), L).slice(1), name: 'size of returns' }], xl: 'Lag (days)', yl: 'Autocorrelation', est: est('Yearly volatility', std(x) * Math.sqrt(252), p.vol, '%', 1) } };
} };

SIG.chrom = { params: [P('ratio', 'Amount B : A', 0.1, 2, 0.05, 0.6, ''), P('noise', 'Noise', 0, 3, 0.1, 0.8, 'mAU')], make(p) {
  const fs = 5, n = 3000, e = noise(n, p.noise, 13), A = 60, x = range(n, i => { const t = i / fs; return 8 + 0.02 * t + A * gauss(t, 210, 9) + A * p.ratio * gauss(t, 330, 11) * 9 / 11 + e[i]; });
  const T = range(n, i => i / fs), o = Array.from(T.keys()).filter(i => T[i] < 150 || T[i] > 420), c = lstsq([o.map(() => 1), o.map(i => T[i])], o.map(i => x[i])), y = movmean(x, 9).map((v, i) => v - c[0] - c[1] * T[i]);
  const area = (a, b) => { let s = 0; for (let i = a * fs; i < b * fs; i++) s += y[i]; return s / fs; };
  return { fs, x, yl: 'Absorbance (mAU)', answer: { title: 'Baseline removed, peaks integrated', kind: 'line', series: [{ x: T, y }], xl: 'Time (s)', yl: 'mAU', marks: [{ x: 210, label: 'A' }, { x: 330, label: 'B' }], est: est('Amount B : A', area(270, 390) / area(150, 270), p.ratio, '') } };
} };

SIG.seis = { params: [P('dist', 'Distance', 30, 200, 5, 90, 'km'), P('noise', 'Ground noise', 0.02, 0.3, 0.01, 0.08, '')], make(p) {
  const fs = 100, n = 6000, tp = 8 + p.dist / 6 * 0.2, vs = 6 / Math.sqrt(3), ts = tp + p.dist * (1 / vs - 1 / 6), r = rng(17), e = noise(n, p.noise, 19);
  const w = filtfilt(butter('low', 9, fs, 2), range(n, () => r.n())), w2 = filtfilt(butter('low', 4, fs, 2), range(n, () => r.n())), a = rms(w), b = rms(w2);
  const burst = (t, t0, d) => t < t0 ? 0 : (1 - Math.exp(-(t - t0) / 0.05)) * Math.exp(-(t - t0) / d);
  const x = range(n, i => { const t = i / fs; return 0.9 * burst(t, tp, 2) * w[i] / a + 4 * burst(t, ts, 5) * w2[i] / b + e[i]; });
  const q = x.map(v => v * v), c = new Float64Array(n + 1); for (let i = 0; i < n; i++) c[i + 1] = c[i] + q[i];
  const S = 30, L = 200, R = range(n, i => i < L + S ? 0 : ((c[i + 1] - c[i + 1 - S]) / S) / ((c[i + 1 - S] - c[i + 1 - S - L]) / L + 1e-9));
  let k1 = L + S; while (k1 < n - 1 && R[k1] < 5) k1++; const s0 = k1 + 250, kS = argmax(R, s0), h = R[kS] / 3; let k2 = s0; while (k2 < kS && !(R[k2] > h && R[k2] > 2.5)) k2++;
  return { fs, x, yl: 'Ground velocity', answer: { title: 'Short average over long average: two arrivals', kind: 'line', series: [{ x: range(n, i => i / fs), y: R.map(v => 10 * Math.log10(v + 0.1)) }], xl: 'Time (s)', yl: 'STA / LTA (dB)', marks: [{ x: k1 / fs, label: 'P' }, { x: k2 / fs, label: 'S' }], est: est('Distance', (k2 - k1) / fs / (1 / vs - 1 / 6), p.dist, 'km', 0) } };
} };

SIG.bridge = { params: [P('loss', 'Stiffness lost', 0, 40, 1, 0, '%')], make(p) {
  const fs = 32, n = 8192, k = Math.sqrt(1 - p.loss / 100), mode = (f, z, s) => { const r = rng(s), w = TAU * f / fs, a = Math.exp(-z * w), c = 2 * a * Math.cos(w * Math.sqrt(1 - z * z)); let u = 0, v = 0; const y = range(n, () => { const q = c * u - a * a * v + r.n(); v = u; u = q; return q; }); const g = std(y); return y.map(q => q / g); };
  const a = mode(1.2 * k, 0.008, 23), b = mode(3.9 * k, 0.01, 29), e = noise(n, 0.3, 31), x = range(n, i => 2 * a[i] + b[i] + e[i]), w = welch(x, fs, 1024), m = at(w.f, 6), j = argmax(w.p, 5, at(w.f, 2.2)), L = w.p.map(Math.log);
  return { fs, x, yl: 'Acceleration (mg)', answer: { title: 'The bridge rings at its own notes', kind: 'line', series: [{ x: w.f.slice(1, m), y: w.p.slice(1, m).map(v => 10 * Math.log10(v)) }], xl: 'Frequency (Hz)', yl: 'Power (dB)', marks: [{ x: w.f[j], label: 'mode 1' }], est: est('First mode', refine(L, j) * fs / 1024, 1.2 * k, 'Hz', 3) } };
} };

SIG.ecg = { params: [P('rate', 'Heart rate', 45, 160, 1, 72, 'bpm'), P('mains', 'Mains hum', 0, 0.5, 0.01, 0.08, 'mV'), P('noise', 'Muscle noise', 0, 0.3, 0.01, 0.03, 'mV')], make(p) {
  const fs = 250, n = 2500, T = 60 / p.rate, e = noise(n, p.noise, 37), q = Math.min(1, Math.sqrt(T)), W = [[-0.17 * q, 0.022, 0.13], [-0.028, 0.009, -0.12], [0, 0.011, 1.1], [0.03, 0.01, -0.25], [0.26 * q, 0.045 * q, 0.3]];
  const x = range(n, i => { const t = i / fs; let s = 0.12 * Math.sin(TAU * 0.25 * t) + p.mains * Math.sin(TAU * 50 * t) + e[i]; for (let b = 0.4; b < 11; b += T) for (const [d, w, a] of W) s += a * gauss(t, b + d, w); return s; });
  const d = bandpass(x, fs, 5, 15, 2), y = movmean(range(n, i => i ? ((d[i] - d[i - 1]) * fs) ** 2 : 0), 30), k = peaks(y, 0.35 * Math.max(...y), 60);
  return { fs, x, yl: 'Voltage (mV)', answer: { title: 'Filter, slope, square, average: one hump per beat', kind: 'line', series: [{ x: range(n, i => i / fs), y }], xl: 'Time (s)', yl: 'Slope energy', marks: k.map(i => ({ x: i / fs })), est: est('Heart rate', 60 * fs * (k.length - 1) / (k[k.length - 1] - k[0]), p.rate, 'bpm', 1) } };
} };

SIG.ppg = { params: [P('spo2', 'Oxygen saturation', 80, 100, 0.5, 97, '%'), P('noise', 'Movement', 0, 1, 0.05, 0.1, '')], make(p) {
  const fs = 100, n = 1000, R = (110 - p.spo2) / 25, e1 = noise(n, p.noise * 0.2, 41), e2 = noise(n, p.noise * 0.2, 43), pulse = t => { const u = (t * 1.15) % 1; return gauss(u, 0.25, 0.09) + 0.45 * gauss(u, 0.52, 0.1); };
  const ir = range(n, i => 100 - 2 * pulse(i / fs) + e1[i] * 0.1), red = range(n, i => 100 - 2 * R * pulse(i / fs) + e2[i] * 0.1), a = bandpass(ir, fs, 0.6, 6, 2), b = bandpass(red, fs, 0.6, 6, 2), r = Math.sqrt(a.reduce((s, v, i) => s + b[i] * v, 0) / a.reduce((s, v) => s + v * v, 0) * 1) ** 2;
  return { fs, x: ir, yl: 'Infrared light (% of mean)', answer: { title: 'Red against infrared: the slope is the answer', kind: 'dots', series: [{ x: a, y: b }], xl: 'Infrared, pulsing part (%)', yl: 'Red, pulsing part (%)', est: est('Oxygen saturation', 110 - 25 * r, p.spo2, '%', 1) } };
} };

SIG.eeg = { params: [P('alpha', 'Alpha frequency', 8, 13, 0.25, 10, 'Hz'), P('amp', 'Alpha strength', 0, 25, 1, 14, 'µV')], make(p) {
  const fs = 256, n = 7680, e = pink(n, 12, 47), r = rng(53); let ph = 0, g = 0;
  const x = range(n, i => { ph += TAU * p.alpha / fs + 0.03 * r.n(); g = 0.995 * g + 0.1 * r.n(); return p.amp * (0.7 + 0.3 * Math.tanh(g)) * Math.sin(ph) + e[i]; }), w = welch(x, fs, 512), m = at(w.f, 40), a = at(w.f, 7), b = at(w.f, 14.5), flat = w.p.map((v, i) => v * w.f[i] ** 1.5), k = argmax(flat, a, b);
  return { fs, x, yl: 'Voltage (µV)', answer: { title: 'Averaged power: the alpha bump', kind: 'line', series: [{ x: w.f.slice(1, m), y: w.p.slice(1, m).map(v => 10 * Math.log10(v)) }], xl: 'Frequency (Hz)', yl: 'Power (dB re 1 µV²/Hz)', marks: [{ x: w.f[k], label: 'alpha' }], est: est('Alpha frequency', w.f[k], p.alpha, 'Hz', 1) } };
} };

SIG.emg = { params: [P('start', 'Contraction starts', 0.5, 2, 0.05, 1.2, 's'), P('force', 'Effort', 0.1, 1, 0.05, 0.5, 'mV')], make(p) {
  const fs = 2000, n = 8000, w = bandpass(noise(n, 1, 59), fs, 40, 300, 2), g = std(w), e = noise(n, 0.02, 61), x = range(n, i => { const t = i / fs; return e[i] + (t > p.start && t < p.start + 1.4 ? p.force * w[i] / g : 0); });
  const y = movmean(x.map(v => v * v), 100).map(Math.sqrt), base = y.slice(0, 800), thr = Math.max(mean(base) + 8 * std(base), 0.5 * p.force * 0.5); let k = 0; while (k < n - 1 && y[k] < thr) k++;
  return { fs, x, yl: 'Voltage (mV)', answer: { title: 'Moving RMS crosses its resting level', kind: 'line', series: [{ x: range(n, i => i / fs), y }], xl: 'Time (s)', yl: 'RMS (mV)', marks: [{ x: k / fs, label: 'start' }], est: est('Contraction starts', k / fs, p.start, 's') } };
} };

SIG.spike = { params: [P('noise', 'Background', 3, 25, 1, 9, 'µV')], make(p) {
  const fs = 24000, n = 24000, r = rng(67), x = noise(n, p.noise, 71), T = [[90, 0.00018, 0.35], [150, 0.00012, 0.55]], count = []; let t = 0.01;
  while (t < 0.985) { const k = r() < 0.6 ? 0 : 1, [A, w, h] = T[k]; count.push(k); for (let i = Math.floor((t - 0.001) * fs); i < (t + 0.002) * fs; i++) x[i] += -A * gauss(i / fs, t, w) + A * h * gauss(i / fs, t + 2.6 * w, 1.5 * w); t += 0.004 + 0.02 * -Math.log(1 - r()); }
  const s = median(x.map(Math.abs)) / 0.6745, k = peaks(x.map(v => -v), 5 * s, 24), up = k.map(i => { let m = 0; for (let j = i; j < Math.min(n, i + 20); j++) m = Math.max(m, x[j]); return m; });
  return { fs, x, yl: 'Voltage (µV)', answer: { title: 'Each dot is one spike, each cloud one neuron', kind: 'dots', series: [{ x: k.map(i => -x[i]), y: up }], xl: 'Depth of the trough (µV)', yl: 'Height after it (µV)', est: est('Spikes found', k.length, count.length, '', 0) } };
} };

SIG.speech = { audio: true, params: [P('f0', 'Pitch', 80, 300, 1, 130, 'Hz'), P('vowel', 'Vowel: a, i, u', 0, 2, 1, 0, ''), P('noise', 'Noise', 0, 0.5, 0.02, 0.03, '')], make(p) {
  const fs = 16000, n = 16000, F = [[730, 1090, 2440], [270, 2290, 3010], [300, 870, 2240]][p.vowel], e = noise(n, 1, 73); let ph = 0, y = range(n, i => { ph += p.f0 / fs; if (ph >= 1) { ph -= 1; return 1 - ph * fs / p.f0 * 0; } return 0; });
  for (const [j, f] of F.entries()) { const a = Math.exp(-Math.PI * (60 + 40 * j) / fs), c = 2 * a * Math.cos(TAU * f / fs); let u = 0, v = 0; y = y.map(q => { const o = q + c * u - a * a * v; v = u; u = o; return o; }); }
  y = filtfilt(butter('high', 60, fs, 2), y); const g = 0.25 / rms(y), x = range(n, i => (y[i] * g + e[i] * p.noise * 0.25) * Math.min(1, i / 800, (n - i) / 800)), L = 400, r = autocorr(x, L), k = argmax(r, Math.floor(fs / 400), L - 1);
  const k0 = (() => { const c = peaks(r.slice(0, L), 0.85 * r[k], 20).filter(i => i >= 40); return c[0] || k; })();
  return { fs, x, yl: 'Sound pressure', answer: { title: 'The signal matches itself one pitch period later', kind: 'line', series: [{ x: range(L, i => 1000 * i / fs), y: r }], xl: 'Lag (ms)', yl: 'Autocorrelation', marks: [{ x: 1000 * k0 / fs, label: '1 / pitch' }], est: est('Pitch', fs / refine(r, k0), p.f0, 'Hz', 1) } };
} };

SIG.music = { audio: true, params: [P('cents', 'Out of tune', -60, 60, 1, 18, 'cents'), P('bright', 'Brightness', 0.2, 0.95, 0.05, 0.6, '')], make(p) {
  const fs = 22050, n = 32768, f = 440 * 2 ** (p.cents / 1200), e = noise(n, 0.004, 79), x = range(n, i => { const t = i / fs; let s = 0; for (let h = 1; h < 12; h++) s += p.bright ** h / h ** 0.3 * Math.exp(-t * (1.2 + 0.5 * h)) * Math.sin(TAU * h * f * t); return 0.35 * s * Math.min(1, i / 100) + e[i]; });
  const s = spectrum(x, fs), m = at(s.f, 5500), k = argmax(s.a, at(s.f, 380), at(s.f, 500)), L = s.a.map(v => Math.log(v + 1e-12)), F = refine(L, k) * s.f[1];
  return { fs, x, yl: 'Sound pressure', answer: { title: 'A string is a ladder of harmonics', kind: 'line', series: [{ x: s.f.slice(0, m), y: s.a.slice(0, m) }], xl: 'Frequency (Hz)', yl: 'Amplitude', marks: [{ x: F, label: 'A4' }], est: est('Out of tune', 1200 * Math.log2(F / 440), p.cents, 'cents', 1) } };
} };

SIG.machine = { audio: true, params: [P('rpm', 'Shaft speed', 600, 3600, 10, 1800, 'rpm'), P('fault', 'Damage', 0, 2, 0.05, 1, ''), P('noise', 'Noise', 0.1, 2, 0.05, 0.5, '')], make(p) {
  const fs = 12000, n = 16384, fr = p.rpm / 60, fb = 3.585 * fr, x = noise(n, p.noise, 83), r = rng(89);
  for (let i = 0; i < n; i++) x[i] += 0.4 * Math.sin(TAU * fr * i / fs) + 0.2 * Math.sin(TAU * 2 * fr * i / fs + 1);
  for (let k = 0, t = 0.003; t < n / fs; k++, t = 0.003 + (k + 0.01 * r.n()) / fb) { const s = Math.ceil(t * fs); for (let i = s; i < Math.min(n, s + 90); i++) { const u = i / fs - t; x[i] += 3 * p.fault * Math.exp(-900 * u) * Math.sin(TAU * 3100 * u); } }
  const E = envelope(bandpass(x, fs, 2000, 4200)), s = spectrum(E, fs), m = at(s.f, 5 * fb), k = argmax(s.a, at(s.f, 1.5 * fr), m);
  return { fs, x, yl: 'Acceleration (g)', answer: { title: 'Envelope spectrum: how often the damage is struck', kind: 'line', series: [{ x: s.f.slice(1, m), y: s.a.slice(1, m) }], xl: 'Frequency (Hz)', yl: 'Envelope amplitude (g)', marks: [{ x: fb, label: 'outer race' }], est: est('Strikes per second', s.f[k], fb, 'Hz', 1) } };
} };

SIG.grid = { params: [P('h5', '5th harmonic', 0, 20, 0.5, 6, '%'), P('h7', '7th harmonic', 0, 15, 0.5, 4, '%')], make(p) {
  const fs = 6400, n = 1280, H = { 1: 100, 3: 1, 5: p.h5, 7: p.h7, 11: 1.5 }, e = noise(n, 0.3, 97), x = range(n, i => 3.25 * (Object.entries(H).reduce((s, [h, a]) => s + a * Math.sin(TAU * 50 * h * i / fs), 0) + e[i]));
  const K = range(15, i => i + 1), A = K.map(h => { let a = 0, b = 0; for (let i = 0; i < n; i++) { a += x[i] * Math.cos(TAU * 50 * h * i / fs); b += x[i] * Math.sin(TAU * 50 * h * i / fs); } return 2 * Math.hypot(a, b) / n; });
  return { fs, x, yl: 'Voltage (V)', answer: { title: 'Harmonics, as a share of 50 Hz', kind: 'bars', series: [{ x: K.slice(1), y: A.slice(1).map(v => 100 * v / A[0]) }], xl: 'Harmonic number', yl: 'Share (%)', est: est('Total harmonic distortion', 100 * Math.hypot(...A.slice(1)) / A[0], Math.hypot(1, p.h5, p.h7, 1.5), '%') } };
} };

SIG.comms = { params: [P('snr', 'Signal to noise', 0, 25, 1, 14, 'dB')], make(p) {
  const S = 8, n = 512, r = rng(101), b = 0.35, I = range(n, () => r() < 0.5 ? -1 : 1), Q = range(n, () => r() < 0.5 ? -1 : 1), L = 8 * S, h = range(2 * L + 1, i => { const t = (i - L) / S, u = 4 * b * t; if (!t) return 1 - b + 4 * b / Math.PI; if (Math.abs(Math.abs(u) - 1) < 1e-9) return b / Math.SQRT2 * ((1 + 2 / Math.PI) * Math.sin(Math.PI / 4 / b) + (1 - 2 / Math.PI) * Math.cos(Math.PI / 4 / b)); return (Math.sin(Math.PI * t * (1 - b)) + u * Math.cos(Math.PI * t * (1 + b))) / (Math.PI * t * (1 - u * u)); });
  const E = Math.sqrt(h.reduce((s, v) => s + v * v, 0)), N = n * S + 2 * L + 1, tx = d => { const y = new Float64Array(N); for (let k = 0; k < n; k++) for (let i = 0; i <= 2 * L; i++) y[k * S + i] += d[k] * h[i] / E; return y; };
  const sg = 10 ** (-p.snr / 20), i1 = tx(I).map(v => v + sg * r.n()), q1 = tx(Q).map(v => v + sg * r.n()), rx = y => range(n, k => { let s = 0; for (let i = 0; i <= 2 * L; i++) s += y[k * S + i] * h[i] / E; return s; }), a = rx(i1), c = rx(q1);
  let er = 0, ev = 0; for (let k = 0; k < n; k++) { er += (Math.sign(a[k]) !== I[k]) + (Math.sign(c[k]) !== Q[k]); ev += (a[k] - I[k]) ** 2 + (c[k] - Q[k]) ** 2; }
  return { fs: 8e6, x: i1, yl: 'In-phase voltage', answer: { title: `Constellation: ${er} of ${2 * n} bits wrong`, kind: 'dots', square: true, series: [{ x: a, y: c }], xl: 'In phase', yl: 'Quadrature', est: est('Signal to noise', -10 * Math.log10(ev / 2 / n), p.snr, 'dB', 1) } };
} };

SIG.radar = { params: [P('r', 'Distance of the car', 5, 120, 0.5, 42, 'm'), P('gap', 'Second car behind it', 0.5, 20, 0.5, 6, 'm'), P('noise', 'Noise', 0, 3, 0.1, 0.8, '')], make(p) {
  const fs = 5e6, n = 512, K = 1.5e12, c = 299792458, e = noise(n, p.noise, 103), fb = r => 2 * r / c * K, x = range(n, i => Math.cos(TAU * fb(p.r) * i / fs) + 0.7 * Math.cos(TAU * fb(p.r + p.gap) * i / fs + 1.3) + e[i]), s = spectrum(x, fs, { pad: 8 }), R = s.f.map(f => f * c / 2 / K), m = at(R, 145), k = argmax(s.a, 20, m);
  return { fs, x, yl: 'Beat voltage', answer: { title: 'The spectrum is a ruler: frequency becomes distance', kind: 'line', series: [{ x: R.slice(0, m), y: s.a.slice(0, m) }], xl: 'Distance (m)', yl: 'Echo strength', marks: [{ x: p.r, label: '1' }, { x: p.r + p.gap, label: '2' }], est: est('Distance of the car', R[k], p.r, 'm', 1) } };
} };

SIG.lidar = { params: [P('r', 'Distance', 10, 140, 0.5, 65, 'm'), P('shots', 'Pulses averaged', 1, 400, 1, 100, '')], make(p) {
  const fs = 1e9, n = 1024, c = 299792458, t0 = 2 * p.r / c * fs, h = range(21, i => gauss(i, 10, 2.5)), amp = 2.2 * (30 / (p.r + 20)), one = noise(n, 1, 107), av = noise(n, 1 / Math.sqrt(p.shots), 109), sig = i => amp * gauss(i, t0, 2.5), y = matched(range(n, i => sig(i) + av[i]), h).map(v => v / 4.43), k = argmax(y, 1, n - 30);
  return { fs, x: range(n, i => sig(i) + one[i]), yl: 'Detector voltage', answer: { title: `After ${p.shots} pulse${p.shots > 1 ? 's' : ''} and a matched filter`, kind: 'line', series: [{ x: range(n - 30, i => (i + 10) * c / 2 / fs), y: y.slice(0, n - 30) }], xl: 'Distance (m)', yl: 'Echo', marks: [{ x: p.r, label: 'wall' }], est: est('Distance', (refine(y, k) + 10) * c / 2 / fs, p.r, 'm', 2) } };
} };

SIG.sonar = { audio: true, params: [P('depth', 'Depth', 10, 150, 1, 80, 'm'), P('noise', 'Sea noise', 0, 1.5, 0.05, 0.5, '')], make(p) {
  const fs = 24000, n = 7200, N = 480, c = 1500, h = range(N, i => { const t = i / fs; return Math.sin(TAU * (2000 * t + 6000 / 0.02 * t * t / 2)) * Math.sin(Math.PI * i / N); }), x = noise(n, p.noise, 113), d = Math.round(2 * p.depth / c * fs);
  for (let i = 0; i < N; i++) { x[i] += 3 * h[i]; if (d + i < n) x[d + i] += 0.35 * h[i]; }
  const y = envelope(matched(x, h)).map(v => v / 180), k = argmax(y, 260, n - N);
  return { fs, x, yl: 'Pressure', answer: { title: 'Pulse compression: 20 ms of chirp becomes one thin line', kind: 'line', series: [{ x: range(n - N, i => i / fs * c / 2), y: y.slice(0, n - N) }], xl: 'Depth (m)', yl: 'Match', marks: [{ x: k / fs * c / 2, label: 'sea floor' }], est: est('Depth', k / fs * c / 2, p.depth, 'm', 1) } };
} };

SIG.ultra = { params: [P('thick', 'Wall thickness', 1, 15, 0.1, 6, 'mm'), P('noise', 'Noise', 0, 0.2, 0.01, 0.03, '')], make(p) {
  const fs = 40e6, n = 2048, c = 1540, e = noise(n, p.noise, 127), T = mm => 2 * mm / 1000 / c, echo = (t, mm, a) => { const u = t - T(mm); return a * Math.exp(-0.5 * (u / 1.6e-7) ** 2) * Math.cos(TAU * 5e6 * u); }, x = range(n, i => echo(i / fs, 12, 1) - echo(i / fs, 12 + p.thick, 0.6) + e[i]), E = envelope(x), mm = range(n, i => i / fs * c / 2 * 1000), a = argmax(E), E2 = E.map((v, i) => Math.abs(i - a) < 24 ? 0 : v), b = argmax(E2);
  return { fs, x, yl: 'Echo voltage', answer: { title: 'Envelope against depth', kind: 'line', series: [{ x: mm, y: E }], xl: 'Depth (mm)', yl: 'Echo strength', marks: [{ x: mm[a], label: 'front' }, { x: mm[b], label: 'back' }], est: est('Wall thickness', Math.abs(mm[b] - mm[a]), p.thick, 'mm', 2) } };
} };

SIG.mri = { params: [P('t2', 'T2* decay time', 10, 120, 1, 45, 'ms'), P('fat', 'Fat share', 0, 0.8, 0.05, 0.3, '')], make(p) {
  const fs = 2000, n = 2048, N = 16384, r = rng(131), re = new Float64Array(N), im = new Float64Array(N);
  for (let i = 0; i < n; i++) { const t = i / fs, d = Math.exp(-t / (p.t2 / 1000)); re[i] = d * (Math.cos(TAU * 150 * t) + p.fat * Math.cos(TAU * -290 * t)) + 0.01 * r.n(); im[i] = d * (Math.sin(TAU * 150 * t) + p.fat * Math.sin(TAU * -290 * t)) + 0.01 * r.n(); }
  const x = re.slice(0, n); fft(re, im);
  const f = range(N, i => (i - N / 2) * fs / N), y = range(N, i => re[(i + N / 2) % N] / 100), a = at(f, -500), b = at(f, 400), k = argmax(y, at(f, 0), b); let l = k, q = k; while (y[l] > y[k] / 2) l--; while (y[q] > y[k] / 2) q++;
  return { fs, x, yl: 'Coil voltage', answer: { title: 'Decay in time is width in frequency', kind: 'line', series: [{ x: f.slice(a, b), y: y.slice(a, b) }], xl: 'Frequency from the carrier (Hz)', yl: 'Signal', marks: [{ x: 150, label: 'water' }, { x: -290, label: 'fat' }], est: est('T2* from the line width', 1000 / (Math.PI * (f[q] - f[l] - fs / N)), p.t2, 'ms', 0) } };
} };

SIG.nuclear = { params: [P('rate', 'Count rate', 5, 400, 5, 40, 'thousand/s'), P('res', 'Energy resolution', 1, 12, 0.5, 7, '%')], make(p) {
  const r = rng(137), fs = 2e7, n = 4096, x = noise(n, 6, 139), tau = 1e-6, R = p.rate * 1000, en = () => r() < 0.4 ? 661.7 * (1 + p.res / 235.5 * r.n()) : 20 + r() * 457;
  let t = -Math.log(1 - r()) / R * 0.3; while (t < n / fs) { const E = en(); for (let i = Math.ceil(t * fs); i < n; i++) { const u = (i / fs - t) / tau; if (u > 12) break; x[i] += E * u * Math.exp(1 - u); } t += -Math.log(1 - r()) / R; }
  const B = 130, H = new Float64Array(B); let piled = 0; for (let j = 0; j < 40000; j++) { let E = en(); if (-Math.log(1 - r()) / R < 1.2e-6) { E += en() * 0.9; piled++; } const k = Math.floor(E / 10); if (k >= 0 && k < B) H[k]++; }
  const c = range(B, i => 10 * i + 5), k = argmax(H, 55, 80); let a = 0, b = 0; for (let j = k - 2; j <= k + 2; j++) { a += H[j] * c[j]; b += H[j]; }
  return { fs, x, yl: 'Pulse height (keV)', answer: { title: `40,000 pulses sorted by height, ${(piled / 400).toFixed(1)} % piled up`, kind: 'bars', series: [{ x: c, y: H }], xl: 'Energy (keV)', yl: 'Counts', marks: [{ x: 661.7, label: 'Cs-137' }], est: est('Energy of the line', a / b, 661.7, 'keV', 0) } };
} };

SIG.ct = { params: [P('views', 'Number of views', 6, 180, 2, 90, ''), P('noise', 'Noise', 0, 2, 0.1, 0.3, '')], make(p) {
  const N = 96, D = 129, O = [[0, 0, 0.82, 0.66, 1], [-0.28, 0.1, 0.2, 0.2, 0.6], [0.32, -0.05, 0.14, 0.26, -0.5], [0.02, -0.4, 0.07, 0.07, 1]], r = rng(149), s = range(D, i => (i - 64) / 64), img = new Float64Array(N * N); let first;
  const M = 256, H = range(M, k => Math.min(k, M - k) / M * 2);
  for (let v = 0; v < p.views; v++) {
    const a = Math.PI * v / p.views, c = Math.cos(a), q = Math.sin(a), pr = s.map(u => O.reduce((z, [x, y, A, B, g]) => { const w = (A * c) ** 2 + (B * q) ** 2, d = u - x * c - y * q; return z + (d * d < w ? 2 * g * A * B * Math.sqrt(w - d * d) / w : 0); }, 0) + 0.02 * p.noise * r.n());
    if (!v) first = pr; const R = new Float64Array(M), I = new Float64Array(M); R.set(pr); fft(R, I); for (let k = 0; k < M; k++) { R[k] *= H[k]; I[k] *= H[k]; } fft(R, I, true);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = (2 * i + 1) / N - 1, y = 1 - (2 * j + 1) / N, u = (x * c + y * q) * 64 + 64, k = Math.floor(u); if (k >= 0 && k < D - 1) img[j * N + i] += (R[k] * (k + 1 - u) + R[k + 1] * (u - k)) * Math.PI / p.views * 32; }
  }
  let z = 0, m = 0; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = (2 * i + 1) / N - 1, y = 1 - (2 * j + 1) / N; if ((x + 0.28) ** 2 + (y - 0.1) ** 2 < 0.02) { z += img[j * N + i]; m++; } }
  const un = new Float64Array(N * N); return { fs: 1, x: first, yl: 'Absorption along the ray', xl: 'Detector position', nospec: true, answer: { title: 'The slice, rebuilt from its shadows', kind: 'image', images: [{ n: N, data: img, lo: 0, hi: 2, label: `${p.views} views` }], est: est('Density of the left organ', z / m, 1.6, '') } };
} };

SIG.qubit = { params: [P('det', 'Detuning', 0.2, 3, 0.05, 1.1, 'MHz'), P('shots', 'Shots per point', 5, 500, 5, 60, ''), P('t2', 'Coherence time', 1, 15, 0.5, 6, 'µs')], make(p) {
  const n = 256, fs = 12.8, r = rng(151), x = range(n, i => { const t = i / fs, q = 0.5 + 0.5 * Math.exp(-t / p.t2) * Math.cos(TAU * p.det * t); let c = 0; for (let k = 0; k < p.shots; k++) c += r() < q; return c / p.shots; }), s = spectrum(x, fs, { window: 'rectangular', pad: 8 }), k = argmax(s.a, 20), m = at(s.f, 5);
  return { fs, x, yl: 'Share measured in state 0', xl: 'Waiting time (µs)', fu: 'MHz', dots: true, answer: { title: 'The fringe frequency is the detuning', kind: 'line', series: [{ x: s.f.slice(0, m), y: s.a.slice(0, m) }], xl: 'Frequency (MHz)', yl: 'Amplitude', marks: [{ x: s.f[k], label: 'detuning' }], est: est('Detuning', s.f[k], p.det, 'MHz') } };
} };

SIG.imu = { params: [P('bias', 'Gyroscope drift', 0, 3, 0.1, 1, '°/s'), P('shake', 'Shaking', 0.5, 12, 0.5, 4, '°'), P('k', 'Trust in the gyroscope', 0.8, 0.999, 0.001, 0.99, '')], make(p) {
  const fs = 100, n = 3000, e = noise(n, p.shake, 157), g = noise(n, 0.5, 163), th = range(n, i => 20 * Math.sin(TAU * 0.08 * i / fs) + 8 * Math.sin(TAU * 0.3 * i / fs)), x = range(n, i => th[i] + e[i]); let a = 0, b = x[0]; const A = [], B = [];
  for (let i = 0; i < n; i++) { const w = (i ? (th[i] - th[i - 1]) * fs : 0) + p.bias + g[i]; a += w / fs; b = p.k * (b + w / fs) + (1 - p.k) * x[i]; A.push(a); B.push(b); }
  const t = range(n, i => i / fs), err = y => rms(y.map((v, i) => v - th[i]).slice(500));
  return { fs, x, yl: 'Angle from gravity (°)', answer: { title: 'Two bad sensors make one good one', kind: 'line', series: [{ x: t, y: th, name: 'true angle' }, { x: t, y: A, name: 'gyroscope alone' }, { x: t, y: B, name: 'fused' }], xl: 'Time (s)', yl: 'Angle (°)', est: { label: 'Error after fusion', value: err(B), unit: '°', digits: 2, note: `Accelerometer alone: ${rms(e.slice(500)).toFixed(1)}°, gyroscope alone: ${err(A).toFixed(1)}°.` } } };
} };

SIG.dna = { params: [P('bias', 'Codon preference', 0, 0.5, 0.02, 0.3, ''), P('start', 'Gene starts', 600, 1800, 20, 1100, 'bp')], make(p) {
  const n = 3600, r = rng(167), len = 1200, s = range(n, i => { const inside = i >= p.start && i < p.start + len, g = inside && (i - p.start) % 3 === 0 ? 0.25 + p.bias : inside ? 0.25 - p.bias / 3 : 0.25; return r() < g ? 0 : 1 + Math.floor(r() * 3); }), W = 351, pw = range(n, i => { if (i < W / 2 || i > n - W / 2) return 0; let t = 0; const a = i - (W >> 1); for (let b = 0; b < 4; b++) { let u = 0, v = 0; for (let j = 0; j < W; j++) if (s[a + j] === b) { u += Math.cos(TAU * j / 3); v += Math.sin(TAU * j / 3); } t += u * u + v * v; } return t / W; });
  const q = movmean(pw, 61), k = argmax(q); let a = k; while (a > 0 && q[a] > q[k] * 0.35) a--;
  return { fs: 1, x: range(n, i => s[i] === 0 ? 1 : 0), yl: 'Is the letter G?', xl: 'Position (bases)', fu: 'cycles per base', answer: { title: 'Power at period 3, in a sliding window', kind: 'line', series: [{ x: range(n), y: q }], xl: 'Position (bases)', yl: 'Power at 1/3', marks: [{ x: p.start, label: 'gene' }, { x: p.start + len }], est: est('Gene starts', a, p.start, 'bp', 0) } };
} };

SIG.image = { params: [P('period', 'Stripe spacing', 4, 16, 0.5, 8, 'pixels'), P('amp', 'Stripe strength', 0, 1, 0.05, 0.5, '')], make(p) {
  const N = 128, r = rng(173), im0 = new Float64Array(N * N), re = range(N * N, () => r.n()), ii = new Float64Array(N * N);
  fft2(re, ii, N, false); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = Math.min(i, N - i), b = Math.min(j, N - j), g = 1 / (1 + (a * a + b * b)) ** 0.9; re[j * N + i] *= g; ii[j * N + i] *= g; } fft2(re, ii, N, true);
  const s = std(re), sc = re.map(v => v / s), raw = range(N * N, k => sc[k] + 2 * p.amp * Math.sin(TAU * (k % N) / p.period)), A = Float64Array.from(raw); im0.fill(0); fft2(A, im0, N, false);
  const row = range(N / 2, i => Math.hypot(A[i], im0[i])), sm = range(N / 2, i => i < 6 ? 0 : row[i]), k = argmax(sm), B = sm.slice(); let u = 0, v = 0; for (let j = k - 1; j <= k + 1; j++) { u += j * (B[j] || 0) ** 2; v += (B[j] || 0) ** 2; }
  for (const c of [k - 2, k - 1, k, k + 1, k + 2]) for (const q of [c, N - c]) if (q > 0 && q < N) { A[q] = 0; im0[q] = 0; } fft2(A, im0, N, true);
  return { fs: 1, x: raw.slice(64 * N, 65 * N), yl: 'Brightness', xl: 'Pixel along one row', fu: 'cycles per pixel', answer: { title: 'Two points removed from the 2-D spectrum', kind: 'image', images: [{ n: N, data: raw, lo: -2.5, hi: 2.5, label: 'received' }, { n: N, data: A, lo: -2.5, hi: 2.5, label: 'cleaned' }], est: est('Stripe spacing', N / (u / v), p.period, 'pixels', 1) } };
} };

export const defaults = id => Object.fromEntries(SIG[id].params.map(p => [p.id, p.value]));
