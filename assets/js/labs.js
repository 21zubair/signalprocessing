/* The labs of the course. Each one: controls, plots, one sentence that reads the result. */
import * as D from './dsp.js';
import { plot, heat, image, num } from './plot.js';
import { SIG, defaults } from './signals.js';
import { FEATURES } from './features.js';
import { fx } from './sound.js';
/* how many samples of each signal make a good picture */
export const SHOW = { gw: 4096, speech: 1200, music: 2000, machine: 4000, spike: 9000, eeg: 1024, bridge: 1600, comms: 480, grid: 512 };
const { TAU, range, rng } = D;
export const el = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) k.startsWith('on') ? e.addEventListener(k.slice(2), v) : k === 'html' ? e.innerHTML = v : v === true ? e.setAttribute(k, '') : v != null && v !== false && e.setAttribute(k, v); e.append(...kids.flat(9).filter(x => x != null)); return e; };
let uid = 0;
export function controls(list, state, run) {
  const box = el('div', { class: 'ctrls' }); let wait = 0; const go = () => { cancelAnimationFrame(wait); wait = requestAnimationFrame(run); };
  for (const p of list) {
    const id = 'c' + ++uid; state[p.id] ??= p.value;
    if (p.options) { box.append(el('div', { class: 'ctrl' }, el('label', { for: id }, p.name), el('select', { id, onchange: e => { state[p.id] = e.target.value; go(); } }, p.options.map(([v, t]) => el('option', { value: v, selected: v === state[p.id] }, t))))); continue; }
    const out = el('output', { for: id }), show = () => { out.textContent = (p.show ? p.show(state[p.id]) : state[p.id].toLocaleString('en-US', { maximumFractionDigits: 3 })) + (p.unit ? ' ' + p.unit : ''); }; show();
    box.append(el('div', { class: 'ctrl' }, el('label', { for: id }, p.name), out, el('input', { type: 'range', id, min: p.min, max: p.max, step: p.step, value: state[p.id], oninput: e => { state[p.id] = +e.target.value; show(); go(); } })));
  }
  return box;
}
export const cv = (cls = '') => el('canvas', { class: 'plot ' + cls });
export const R = (id, name, min, max, step, value, unit, show) => ({ id, name, min, max, step, value, unit, show });
export function lab(host, title, params, nplots, draw, cls = []) {
  const s = {}, c = range(nplots).length ? Array.from({ length: nplots }, (_, i) => cv(cls[i])) : [], say = el('p', { class: 'say', 'aria-live': 'polite' }), run = () => { const t = draw(s, c); if (t) say.textContent = t; };
  host.append(el('h3', {}, title), controls(params, s, run), el('div', { class: 'plots' }, c), say); run(); return { s, run };
}
export const T = (n, fs) => range(n, i => i / fs);

export const LABS = {
  average(h) {
    lab(h, 'How sure is the mean?', [R('a', 'Likeness of neighbours a', 0, 0.99, 0.01, 0.9), R('n', 'Samples', 50, 4000, 50, 1000)], 2, (s, c) => {
      const r = rng(51), M = []; let first = null; for (let k = 0; k < 120; k++) { const x = new Float64Array(s.n); x[0] = r.n(); const b = Math.sqrt(1 - s.a ** 2); let m = x[0]; for (let i = 1; i < s.n; i++) { x[i] = s.a * x[i - 1] + b * r.n(); m += x[i]; } first ||= x; M.push(m / s.n); }
      const eff = Math.max(1, s.n * (1 - s.a) / (1 + s.a)), sd = D.std(Float64Array.from(M)); plot(c[0], { series: [{ x: range(Math.min(600, s.n)), y: first.slice(0, 600) }], xl: 'Sample', yl: 'One record' }); plot(c[1], { series: [{ x: range(M.length), y: M, kind: 'dots', r: 3 }], xl: 'Number of the record', yl: 'Its mean', y0: -1, y1: 1 });
      return `120 records: their means spread by ${sd.toFixed(3)}. The simple formula says ${(1 / Math.sqrt(s.n)).toFixed(3)}, the one with ${eff.toFixed(0)} independent values says ${(1 / Math.sqrt(eff)).toFixed(3)}.`;
    }, ['low', 'low']);
  },
  lms(h) {
    lab(h, 'A filter that learns to remove noise', [R('m', 'Step µ (NLMS)', 0.002, 2.2, 0.002, 0.05), R('l', 'Coefficients', 2, 40, 1, 16)], 2, (s, c) => {
      const n = 6000, fs = 2000, r = rng(52), v = range(n, () => r.n()), P = range(16, i => 0.75 ** i * Math.cos(1.1 * i)), sp = range(n, i => 0.7 * Math.sin(TAU * 40 * i / fs) * (Math.sin(TAU * 0.9 * i / fs) > 0 ? 1 : 0)), d = range(n, i => { let a = sp[i]; for (let k = 0; k < 16 && k <= i; k++) a += P[k] * v[i - k]; return a; }), w = new Float64Array(s.l), e = new Float64Array(n);
      for (let i = s.l; i < n; i++) { let y = 0, p = 1e-6; for (let k = 0; k < s.l; k++) { y += w[k] * v[i - k]; p += v[i - k] ** 2; } e[i] = Math.max(-50, Math.min(50, d[i] - y)); for (let k = 0; k < s.l; k++) w[k] += s.m / p * e[i] * v[i - k]; }
      const t = range(n, i => i / fs), q = y => { let a = 0, b = 0; for (let i = n / 2; i < n; i++) { a += sp[i] ** 2; b += (y[i] - sp[i]) ** 2; } return 10 * Math.log10(a / b); }, B = q(d), A = q(e); plot(c[0], { series: [{ x: t, y: d, color: '--faint' }], yl: 'Microphone', y0: -5, y1: 5 }); plot(c[1], { series: [{ x: t, y: e }], yl: 'After the filter', y0: -5, y1: 5 });
      return `Signal to noise before ${B.toFixed(1)} dB, after ${Number.isFinite(A) ? A.toFixed(1) : 'nothing useful'} dB. ${s.m >= 2 ? 'Above 2 the filter is unstable.' : s.l < 8 ? 'Too few coefficients: part of the path cannot be copied.' : s.m < 0.01 ? 'Small steps: it learns slowly.' : s.m > 0.8 ? 'Large steps: fast, but the filter stays nervous.' : 'It has copied the path of the noise.'}`;
    }, ['low', 'low']);
  },
  beam(h) {
    lab(h, 'Listen in one direction', [R('m', 'Sensors', 2, 24, 1, 8), R('d', 'Distance, in wavelengths', 0.1, 1.5, 0.05, 0.45), R('a', 'Look towards', -80, 80, 1, 20, '°')], 1, (s, c) => {
      const x = range(721, i => -90 + i / 4), y = x.map(q => { const p = TAU * s.d * (Math.sin(q * Math.PI / 180) - Math.sin(s.a * Math.PI / 180)); let re = 0, im = 0; for (let k = 0; k < s.m; k++) { re += Math.cos(k * p); im += Math.sin(k * p); } return Math.max(-40, 20 * Math.log10(Math.hypot(re, im) / s.m + 1e-6)); }); plot(c[0], { series: [{ x, y }], xl: 'Direction (°)', yl: 'Gain (dB)', y0: -40, y1: 2, marks: [{ x: s.a }] });
      const twin = [1, -1].map(k => Math.sin(s.a * Math.PI / 180) + k / s.d).filter(v => Math.abs(v) <= 1).map(v => Math.round(Math.asin(v) * 180 / Math.PI)); return twin.length ? `The sensors are too far apart. The same gain appears at ${twin.join('° and ')}°: aliasing in space.` : `Gain against independent noise ${(10 * Math.log10(s.m)).toFixed(1)} dB. More sensors make the beam narrower.`;
    }, ['tall']);
  },
  sparse(h) {
    lab(h, 'Few measurements, whole signal', [R('m', 'Measurements of 200 unknowns', 10, 150, 2, 60), R('k', 'Values that are not zero', 1, 30, 1, 5), R('e', 'Noise', 0, 0.3, 0.01, 0.01)], 2, (s, c) => {
      const n = 200, r = rng(53), x = new Float64Array(n); let k = 0; while (k < s.k) { const i = Math.floor(r() * n); if (!x[i]) { x[i] = (r() < 0.5 ? -1 : 1) * (1 + r()); k++; } } const A = Array.from({ length: s.m }, () => range(n, () => r.n() / Math.sqrt(s.m))), y = A.map(a => { let v = s.e * r.n(); for (let i = 0; i < n; i++) v += a[i] * x[i]; return v; }), L = (1 + Math.sqrt(n / s.m)) ** 2 * 1.1; let z = new Float64Array(n), u = z, t = 1; const lam = 0.02 + s.e * 0.5;
      for (let q = 0; q < 160; q++) { const g = new Float64Array(n); A.forEach((a, j) => { let v = -y[j]; for (let i = 0; i < n; i++) v += a[i] * u[i]; for (let i = 0; i < n; i++) g[i] += a[i] * v; }); const b = u.map((v, i) => { const w = v - g[i] / L; return Math.sign(w) * Math.max(0, Math.abs(w) - lam / L); }), t2 = (1 + Math.sqrt(1 + 4 * t * t)) / 2; u = b.map((v, i) => v + (t - 1) / t2 * (v - z[i])); z = b; t = t2; }
      const er = Math.sqrt(z.reduce((a, v, i) => a + (v - x[i]) ** 2, 0) / x.reduce((a, v) => a + v * v, 0)), ix = range(n); plot(c[0], { series: [{ x: ix, y: x }], xl: 'Position', yl: 'True', y0: -2.3, y1: 2.3 }); plot(c[1], { series: [{ x: ix, y: z }], xl: 'Position', yl: 'Found', y0: -2.3, y1: 2.3 });
      return `Error ${(100 * er).toFixed(0)} %. The rule of thumb k·ln(n/k) asks for at least ${Math.ceil(s.k * Math.log(n / s.k))} measurements, in practice two to four times more. ${er < 0.15 ? 'The signal is found.' : 'Not enough for this many values.'}`;
    }, ['low', 'low']);
  },
  neuron(h) {
    const a = el('canvas'); let box;
    lab(h, 'Train a small network', [R('u', 'Neurons', 1, 24, 1, 8), R('s', 'Steps of training', 0, 3000, 50, 600), R('e', 'Step size', 0.02, 3, 0.02, 0.5)], 1, (s, c) => {
      const r = rng(54), N = 240, X = Array.from({ length: N }, () => [2 * r() - 1, 2 * r() - 1]), Y = X.map(([p, q]) => +(p * p + q * q < 0.42)), U = s.u, W = Array.from({ length: U }, () => [r.n() * 1.5, r.n() * 1.5, r.n()]), V = range(U, () => 0.4 * r.n()); let b = 0; const out = (p, q) => { let v = b; for (let k = 0; k < U; k++) v += V[k] * Math.max(0, W[k][0] * p + W[k][1] * q + W[k][2]); return 1 / (1 + Math.exp(-v)); }, T0 = 160, loss = [], at = [];
      for (let q = 0; q <= s.s; q++) { const g = new Float64Array(U), G = Array.from({ length: U }, () => [0, 0, 0]); let gb = 0, l = 0; for (let i = 0; i < T0; i++) { const [x1, x2] = X[i], p = out(x1, x2), d = (p - Y[i]) / T0; l -= Math.log(1e-9 + (Y[i] ? p : 1 - p)) / T0; gb += d; for (let k = 0; k < U; k++) { const a = W[k][0] * x1 + W[k][1] * x2 + W[k][2]; if (a > 0) { g[k] += d * a; const f = d * V[k]; G[k][0] += f * x1; G[k][1] += f * x2; G[k][2] += f; } } } if (q % Math.max(1, Math.floor(s.s / 150)) === 0) { loss.push(l); at.push(q); } if (q < s.s) { b -= s.e * gb; for (let k = 0; k < U; k++) { V[k] -= s.e * g[k]; for (let j = 0; j < 3; j++) W[k][j] -= s.e * G[k][j]; } } }
      const ok = (i0, i1) => { let n = 0; for (let i = i0; i < i1; i++) n += +((out(...X[i]) > 0.5) === !!Y[i]); return Math.round(100 * n / (i1 - i0)); }, M = 64, data = range(M * M, k => out(2 * (k % M) / (M - 1) - 1, 2 * Math.floor(k / M) / (M - 1) - 1)); for (let i = 0; i < N; i++) { const k = Math.round((X[i][1] + 1) / 2 * (M - 1)) * M + Math.round((X[i][0] + 1) / 2 * (M - 1)); data[k] = Y[i] ? 1.25 : -0.25; }
      plot(c[0], { series: [{ x: at, y: loss }], xl: 'Step', yl: 'Error on training data', y0: 0 }); image(a, { n: M, data, lo: -0.25, hi: 1.25, label: 'What the network says for every place. Dots are the examples.' }); box ||= h.querySelector('.plots').after(el('div', { class: 'imgs' }, el('figure', {}, a, el('figcaption', {}, 'Bright: inside. Dark: outside. Dots are the examples.')))) || true;
      return `Right on training data ${ok(0, T0)} %, on new data ${ok(T0, N)} %. ${U < 3 ? 'One or two neurons can only draw one or two straight cuts.' : s.s < 100 ? 'Hardly trained.' : ''}`;
    }, ['low']);
  },
  field(h) {
    lab(h, 'How far does a network see?', [R('l', 'Layers', 1, 10, 1, 5), R('k', 'Kernel', 2, 9, 1, 3), { id: 'd', name: 'Dilation', value: 'two', options: [['one', 'Always 1'], ['two', 'Doubles: 1, 2, 4, …']] }, R('fs', 'Sampling rate', 100, 20000, 100, 5000, 'Hz')], 1, (s, c) => {
      const L = range(s.l), F = []; let f = 1; for (let i = 0; i < s.l; i++) { f += (s.k - 1) * (s.d === 'two' ? 2 ** i : 1); F.push(f); } plot(c[0], { series: [{ x: L.map(v => v + 1), y: F.map(v => Math.log10(v)), width: 2 }, { x: L.map(v => v + 1), y: F.map(v => Math.log10(v)), kind: 'dots', r: 4, color: '--hue' }], xl: 'Layer', yl: 'Receptive field, log10 of samples', y0: 0, x0: 0.5, x1: s.l + 0.5 });
      return `After ${s.l} layers one output sees ${f.toLocaleString('en-US')} samples, that is ${num(1000 * f / s.fs)} ms. The pattern you look for must fit inside.`;
    });
  },
  policy(h) {
    lab(h, 'Repair now or wait?', [R('c', 'Cost of a failure', 1, 50, 1, 10), R('r', 'Cost of a repair', 0.2, 10, 0.2, 1), R('g', 'Weight of the future γ', 0.5, 0.995, 0.005, 0.97)], 1, (s, c) => {
      const p = [0.05, 0.1, 0.2, 0.35, 0.5]; let V = new Float64Array(6), w = [], f = 0; for (let q = 0; q < 1500; q++) { w = p.map((a, i) => s.g * (a * V[i + 1] + (1 - a) * V[i])); f = -s.r + s.g * V[0]; V = Float64Array.from([...w.map(v => Math.max(v, f)), -s.c - s.r + s.g * V[0]]); } const k = w.findIndex(v => f > v);
      plot(c[0], { series: [{ x: range(5), y: w, color: '--hue', width: 2, name: 'wait' }, { x: range(5), y: range(5, () => f), color: '--s2', width: 2, name: 'repair' }], xl: 'State of the machine: 0 new, 4 nearly broken', yl: 'Value of the decision' });
      return k < 0 ? 'Waiting is always better: a failure costs too little compared with a repair.' : k === 0 ? 'Repair at once, always.' : `Best plan: wait until state ${k}, then repair. The plan comes from the Bellman equation, repeated until nothing changes.`;
    }, ['tall']);
  },
  rare(h) {
    lab(h, 'Which number tells the truth?', [R('p', 'Share of faulty cases', 0.5, 50, 0.5, 2, '%'), R('t', 'Alarm threshold', -1, 5, 0.1, 1.5), R('d', 'Distance between healthy and faulty', 0.5, 5, 0.1, 2.5, 'σ')], 1, (s, c) => {
      const F = z => { const t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2), e = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-z * z / 2); return z < 0 ? (1 - e) / 2 : (1 + e) / 2; }, p = s.p / 100, tp = p * (1 - F(s.t - s.d)), fn = p - tp, fp = (1 - p) * (1 - F(s.t)), tn = 1 - p - fp, x = range(300, i => -4 + i * 0.045); plot(c[0], { series: [{ x, y: x.map(v => (1 - p) * Math.exp(-v * v / 2)), color: '--hue', name: 'healthy' }, { x, y: x.map(v => p * Math.exp(-((v - s.d) ** 2) / 2)), color: '--s2', name: 'faulty', width: 2 }], marks: [{ x: s.t }], xl: 'Score of the model', yl: 'How often' });
      const pr = tp / (tp + fp), re = tp / p, q = v => (100 * v).toFixed(0) + ' %'; return `Accuracy ${(100 * (tp + tn)).toFixed(1)} %, recall ${q(re)}, precision ${q(pr)}, F1 ${(2 * pr * re / (pr + re) || 0).toFixed(2)}. A model that always says “healthy” has accuracy ${(100 * (1 - p)).toFixed(1)} %.`;
    }, ['tall']);
  },
  kinds(h) {
    lab(h, 'Four kinds of signal, one spectrum each', [{ id: 'k', name: 'Signal', value: 'periodic', options: [['periodic', 'Periodic'], ['noise', 'Random noise'], ['chirp', 'Changing frequency'], ['pulse', 'One short event']] }], 2, (s, c) => {
      const n = 2048, fs = 1000, r = rng(4), x = range(n, i => { const t = i / fs; return s.k === 'periodic' ? Math.sin(TAU * 12 * t) + 0.5 * Math.sin(TAU * 36 * t) : s.k === 'noise' ? r.n() : s.k === 'chirp' ? Math.sin(TAU * (10 * t + 40 * t * t)) : Math.exp(-(((t - 1) / 0.008) ** 2)); }), q = D.spectrum(x, fs);
      plot(c[0], { series: [{ x: T(n, fs), y: x }], yl: 'Value' }); plot(c[1], { series: [{ x: q.f.slice(0, 500), y: q.a.slice(0, 500) }], xl: 'Frequency (Hz)', yl: 'Amplitude' });
      return { periodic: 'Two clean lines at 12 and 36 Hz. The spectrum says everything.', noise: 'Power at all frequencies. Another piece of the same noise gives another picture with the same average.', chirp: 'A broad plateau up to about 170 Hz. The spectrum does not tell you that the low part came first.', pulse: 'One short event needs a wide band. The shorter it is, the wider the band.' }[s.k];
    });
  },
  alias(h) {
    lab(h, 'Sample a tone', [R('f', 'True frequency', 1, 60, 0.5, 9, 'Hz'), R('fs', 'Sampling rate', 8, 120, 1, 50, 'Hz')], 1, (s, c) => {
      const seen = Math.abs(s.f - s.fs * Math.round(s.f / s.fs)), sign = s.f - s.fs * Math.round(s.f / s.fs) < 0 ? -1 : 1, t = T(1600, 1600), k = T(Math.floor(s.fs) + 1, s.fs), ok = s.f < s.fs / 2;
      plot(c[0], { series: [{ x: t, y: t.map(v => Math.sin(TAU * s.f * v)), color: '--faint', name: 'true' }, ...(ok ? [] : [{ x: t, y: t.map(v => sign * Math.sin(TAU * seen * v)), color: '--s2', name: 'what the computer sees' }]), { x: k, y: k.map(v => Math.sin(TAU * s.f * v)), kind: 'dots', r: 3.5, color: '--hue' }], x0: 0, x1: 1, y0: -1.2, y1: 1.2 });
      return ok ? `${s.f} Hz is below the limit of ${s.fs / 2} Hz. The samples describe the tone fully.` : s.f === s.fs / 2 ? 'Exactly at the limit: the samples can all fall on zero. This is why the signal must stay below it.' : `${s.f} Hz is above the limit of ${s.fs / 2} Hz. It appears as ${num(seen)} Hz.`;
    });
  },
  quant(h) {
    lab(h, 'A converter with few bits', [R('b', 'Bits', 2, 12, 1, 4, ''), R('a', 'Signal, share of the range', 0.02, 1.3, 0.01, 0.9, '')], 2, (s, c) => {
      const n = 4096, d = 2 / 2 ** s.b, x = range(n, i => s.a * Math.sin(TAU * 5.37 * i / n * 4)), q = x.map(v => Math.max(-1, Math.min(1 - d, Math.floor(v / d) * d + d / 2))), e = q.map((v, i) => v - x[i]), t = T(1024, 1024), snr = 20 * Math.log10(D.rms(x) / D.rms(e));
      plot(c[0], { series: [{ x: t, y: x.slice(0, 1024), color: '--faint', name: 'input' }, { x: t, y: q.slice(0, 1024), color: '--hue', name: 'stored' }], xl: 'Time', yl: 'Value', y0: -1.35, y1: 1.5 }); plot(c[1], { series: [{ x: t, y: e.slice(0, 1024), color: '--s2' }], xl: 'Time', yl: 'Error' });
      return s.a > 1 ? `Clipped. The ratio falls to ${snr.toFixed(0)} dB, and more bits do not help.` : `Signal to error: ${snr.toFixed(1)} dB. At full scale the formula gives ${(6.02 * s.b + 1.76).toFixed(1)} dB.`;
    });
  },
  conv(h) {
    lab(h, 'Every click starts its own echo', [{ id: 'x', name: 'Input', value: 'clicks', options: [['clicks', 'Three clicks'], ['step', 'A step'], ['tone', 'A tone']] }, { id: 'h', name: 'System', value: 'room', options: [['room', 'Echoing room'], ['slow', 'Slow sensor'], ['ring', 'Ringing bell']] }], 3, (s, c) => {
      const n = 400, H = range(120, i => s.h === 'room' ? (i === 0 ? 1 : i === 40 ? 0.6 : i === 80 ? 0.35 : 0) : s.h === 'slow' ? Math.exp(-i / 20) / 20 : Math.exp(-i / 30) * Math.cos(TAU * i / 12)), x = range(n, i => s.x === 'clicks' ? ({ 40: 1, 110: 0.6, 230: 0.9 }[i] || 0) : s.x === 'step' ? +(i > 60) : i > 30 && i < 300 ? Math.sin(TAU * i / 25) : 0), y = range(n, i => { let a = 0; for (let k = 0; k < 120 && k <= i; k++) a += H[k] * x[i - k]; return a; }), t = range(n);
      plot(c[0], { series: [{ x: t, y: x }], xl: 'Sample', yl: 'Input x' }); plot(c[1], { series: [{ x: range(120), y: H, color: '--s2' }], x1: 400, x0: 0, xl: 'Sample', yl: 'Impulse response h' }); plot(c[2], { series: [{ x: t, y }], xl: 'Sample', yl: 'Output y' });
      return s.x === 'tone' ? 'A tone stays a tone of the same frequency. Only its size and phase change, after a short transition.' : s.x === 'step' ? 'The step response is the running sum of the impulse response.' : 'Three clicks in, three copies of h out, scaled and added where they overlap.';
    }, ['low', 'low', 'low']);
  },
  fourier(h) {
    lab(h, 'Build a shape from sines', [{ id: 'k', name: 'Shape', value: 'square', options: [['square', 'Square'], ['saw', 'Sawtooth'], ['tri', 'Triangle']] }, R('n', 'Number of sines', 1, 50, 1, 5, '')], 2, (s, c) => {
      const t = T(1200, 600), K = range(s.n, i => s.k === 'saw' ? i + 1 : 2 * i + 1), A = K.map((k, i) => s.k === 'square' ? 4 / Math.PI / k : s.k === 'saw' ? 2 / Math.PI / k * (k % 2 ? 1 : -1) : 8 / Math.PI ** 2 / k ** 2 * (i % 2 ? -1 : 1)), y = t.map(v => K.reduce((a, k, i) => a + A[i] * Math.sin(TAU * k * v), 0)), id = t.map(v => { const u = v % 1; return s.k === 'square' ? (u < 0.5 ? 1 : -1) : s.k === 'saw' ? (u < 0.5 ? 2 * u : 2 * u - 2) : u < 0.25 ? 4 * u : u < 0.75 ? 2 - 4 * u : 4 * u - 4; });
      plot(c[0], { series: [{ x: t, y: id, color: '--faint' }, { x: t, y, color: '--hue' }], yl: 'Value' }); plot(c[1], { kind: 'stems', series: [{ x: K, y: A.map(Math.abs) }], x0: 0, x1: Math.max(12, K[K.length - 1] + 1), y0: 0, xl: 'Frequency (Hz)', yl: 'Amplitude' });
      return s.k === 'tri' ? 'The triangle has no jump, so its harmonics fall with 1/k² and a few are enough.' : `The jump needs high frequencies. The overshoot beside it stays at about 9 % of the jump however many sines you add: now ${((Math.max(...y) - 1) / 2 * 100).toFixed(0)} %. It only gets narrower.`;
    });
  },
  window(h) {
    lab(h, 'A weak tone beside a strong one', [{ id: 'w', name: 'Window', value: 'rectangular', options: Object.keys(D.WINDOWS).map(k => [k, k[0].toUpperCase() + k.slice(1)]) }, R('f', 'Strong tone', 99, 101, 0.1, 100.5, 'Hz'), R('g', 'Weak tone at', 102, 140, 1, 120, 'Hz'), R('d', 'Weak tone, below the strong one', 10, 80, 1, 50, 'dB')], 1, (s, c) => {
      const n = 1024, fs = 1024, x = range(n, i => Math.sin(TAU * s.f * i / fs) + 10 ** (-s.d / 20) * Math.sin(TAU * s.g * i / fs)), q = D.spectrum(x, fs, { window: s.w, pad: 8 }), a = 60 * 8, b = 160 * 8, y = q.a.slice(a, b).map(v => Math.max(-110, 20 * Math.log10(v + 1e-9))), at = f => 20 * Math.log10(q.a[Math.round(f * 8)]), k = s.g * 8, seen = at(s.g) > -s.d - 3 && at(s.g) < -s.d + 3 && at(s.g) > Math.max(...[-9, -7, -5, 5, 7, 9].map(j => at(s.g + j)).filter((_, j) => s.g + [-9, -7, -5, 5, 7, 9][j] > s.f + 6)) + 6;
      plot(c[0], { series: [{ x: q.f.slice(a, b), y }], xl: 'Frequency (Hz)', yl: 'Level (dB)', y0: -110, y1: 12, marks: [{ x: s.g, label: 'weak tone' }] });
      return seen ? 'The weak tone stands clear of the leakage.' : 'Leakage from the strong tone hides the weak one. Try another window, or move the strong tone to a whole number of hertz.';
    }, ['tall']);
  },
  filter(h) {
    lab(h, 'Design a filter and use it', [{ id: 'k', name: 'Type', value: 'low', options: [['low', 'Low-pass'], ['high', 'High-pass'], ['band', 'Band-pass']] }, R('a', 'Edge', 2, 200, 1, 30, 'Hz'), R('o', 'Order', 2, 6, 2, 4, ''), { id: 'z', name: 'Direction', value: 'one', options: [['one', 'Forward (live)'], ['two', 'Forward and back']] }], 2, (s, c) => {
      const fs = 1000, n = 1000, hi = Math.min(480, s.a * 2), S = s.k === 'band' ? [...D.butter('high', s.a, fs, s.o), ...D.butter('low', hi, fs, s.o)] : D.butter(s.k, s.a, fs, s.o), r = rng(8), x = range(n, i => +(i > 250 && i < 600) + 0.25 * Math.sin(TAU * 120 * i / fs) + 0.08 * r.n()), y = s.z === 'two' ? D.filtfilt(S, x) : D.sosfilt(S, x), f = range(500, i => i + 0.5), G = f.map(v => Math.max(-80, (s.z === 'two' ? 40 : 20) * Math.log10(D.gain(S, v, fs) + 1e-9)));
      plot(c[0], { series: [{ x: f, y: G }], xl: 'Frequency (Hz)', yl: 'Gain (dB)', y0: -80, y1: 8, marks: [{ x: s.a, label: 'edge' }, ...(s.k === 'band' ? [{ x: hi, label: 'edge' }] : [])] }); plot(c[1], { series: [{ x: T(n, fs), y: x, color: '--faint', name: 'input' }, { x: T(n, fs), y, color: '--hue', name: 'output' }] });
      return s.z === 'two' ? 'No delay, and twice the decibels. Look just before 0.25 s: the output reacts before the step happens.' : s.k === 'low' ? 'The 120 Hz ripple goes, the step becomes slow and arrives late. Lower the edge and both effects grow.' : 'Without low frequencies only the edges of the step remain.';
    });
  },
  matched(h) {
    lab(h, 'A pulse hidden in noise', [R('a', 'Strength of the pulse', 0, 2, 0.05, 0.5, ''), R('L', 'Length of the chirp', 20, 600, 10, 300, 'samples')], 2, (s, c) => {
      const n = 4000, p = 2310, r = rng(12), h1 = range(s.L, i => Math.sin(TAU * (0.02 * i + 0.1 * i * i / s.L))), x = range(n, () => r.n()); for (let i = 0; i < s.L; i++) x[p + i] += s.a * h1[i];
      const E = Math.sqrt(h1.reduce((a, v) => a + v * v, 0)), y = D.matched(x, h1).map(v => v / E), k = D.argmax(y, 0, n - s.L), ok = Math.abs(k - p) < 4;
      plot(c[0], { series: [{ x: range(n), y: x }], xl: 'Sample', yl: 'Received' }); plot(c[1], { series: [{ x: range(n - s.L), y: y.slice(0, n - s.L) }], xl: 'Sample', yl: 'Match (in σ)', marks: [{ x: p, label: 'true' }] });
      return `Expected height of the peak: strength × √energy = ${(s.a * E).toFixed(1)} σ. ${ok ? `Found at sample ${k}.` : 'The highest peak is at the wrong place: noise alone reaches 3 to 4 σ.'}`;
    });
  },
  welch(h) {
    lab(h, 'Calm against detail', [R('k', 'Segment', 6, 13, 1, 9, 'samples', v => String(2 ** v)), R('a', 'Two tones, strength', 0, 0.5, 0.01, 0.2, '')], 1, (s, c) => {
      const fs = 1024, n = 16384, r = rng(21), x = range(n, i => r.n() + s.a * (Math.sin(TAU * 200 * i / fs) + Math.sin(TAU * 206 * i / fs))), w = D.welch(x, fs, 2 ** s.k), a = w.f.findIndex(v => v >= 100), b = w.f.findIndex(v => v >= 300), rest = Array.from(w.p).filter((_, i) => w.f[i] > 250 && w.f[i] < 480);
      plot(c[0], { series: [{ x: w.f.slice(a, b + 1), y: w.p.slice(a, b + 1).map(v => 10 * Math.log10(v)) }], xl: 'Frequency (Hz)', yl: 'Density (dB)', y0: -40, y1: -8 });
      return `${w.segments} segments, bins of ${num(fs / 2 ** s.k)} Hz, scatter ${(100 * D.std(rest) / D.mean(rest)).toFixed(0)} %. The tones are 6 Hz apart.`;
    }, ['tall']);
  },
  stft(h) {
    lab(h, 'One window length for everything', [R('k', 'Window', 4, 11, 1, 7, 'ms', v => num(2 ** v / 4))], 1, (s, c) => {
      const fs = 4000, n = 4000, x = range(n, i => { const t = i / fs; return Math.sin(TAU * (200 * t + 350 * t * t)) + 0.7 * Math.sin(TAU * 1400 * t) + 0.7 * Math.sin(TAU * 1440 * t) + (i === 1500 || i === 1540 ? 12 : 0); }), q = D.stft(x, fs, 2 ** s.k, 300);
      plot(c[0], { heat: heat(q.cols, { x0: q.t0, x1: q.t1, y1: fs / 2, span: 45 }), xl: 'Time (s)', yl: 'Frequency (Hz)' });
      const ms = 2 ** s.k / 4; return `Window ${num(ms)} ms, resolution about ${num(1000 / ms)} Hz. ${ms <= 8 ? 'The two clicks, 10 ms apart, are separate. The two tones, 40 Hz apart, are one band.' : ms >= 64 ? 'The two tones are separate lines. The two clicks have merged.' : 'In between: neither pair is fully separate.'}`;
    }, ['tall']);
  },
  wavelet(h) {
    lab(h, 'The same signal, two ways of looking', [R('w', 'Oscillations in the wavelet', 4, 20, 1, 6, ''), R('k', 'Window of the spectrogram', 5, 10, 1, 8, 'ms', v => num(2 ** v / 2))], 2, (s, c) => {
      const fs = 2000, n = 2048, x = range(n, i => { const t = i / fs; return Math.sin(TAU * 8 * t) + 0.8 * Math.sin(TAU * 32 * t) + (i > 1000 && i < 1012 || i > 1040 && i < 1052 ? 2 * Math.sin(TAU * 500 * t) : 0); }), F = range(90, i => 6 * 2 ** (i * 7.2 / 89)), W = D.cwt(x, fs, Array.from(F), s.w), cols = Array.from({ length: 512 }, (_, i) => range(90, j => W[j][i * 4])), q = D.stft(x, fs, 2 ** s.k, 300);
      plot(c[0], { heat: heat(cols, { x0: 0, x1: n / fs, y0: Math.log2(6), y1: Math.log2(6) + 7.2, span: 30 }), yl: 'Wavelet, log2 of frequency' }); const top = Math.ceil(q.cols[0].length * 0.62); plot(c[1], { heat: heat(q.cols.map(v => v.slice(0, top)), { x0: q.t0, x1: q.t1, y1: 0.62 * fs / 2, span: 45 }), yl: 'Spectrogram, frequency (Hz)' });
      return 'The signal has two slow tones (8 and 32 Hz) and two bursts at 500 Hz, 20 ms apart. Find a spectrogram window that shows all four. The wavelet picture does it at 6 oscillations.';
    });
  },
  envelope(h) {
    lab(h, 'Read the message from the carrier', [R('m', 'Message', 2, 40, 1, 8, 'Hz'), R('d', 'Depth', 0, 1, 0.05, 0.6, ''), R('n', 'Disturbing low tone', 0, 3, 0.1, 1, ''), { id: 'b', name: 'Band-pass first', value: 'yes', options: [['yes', 'Yes, 300 to 500 Hz'], ['no', 'No']] }], 2, (s, c) => {
      const fs = 4096, n = 4096, x = range(n, i => { const t = i / fs; return (1 + s.d * Math.cos(TAU * s.m * t)) * Math.sin(TAU * 400 * t) + s.n * Math.sin(TAU * 27 * t); }), y = s.b === 'yes' ? D.bandpass(x, fs, 300, 500, 4) : x, e = D.envelope(y), q = D.spectrum(e, fs, { pad: 2 }), k = D.argmax(q.a, 2, 200), m = 2400;
      plot(c[0], { series: [{ x: T(m, fs), y: y.slice(0, m), color: '--faint' }, { x: T(m, fs), y: e.slice(0, m), color: '--hue', width: 2, name: 'envelope' }] }); plot(c[1], { series: [{ x: q.f.slice(0, 200), y: q.a.slice(0, 200) }], xl: 'Frequency (Hz)', yl: 'Envelope spectrum', y0: 0 });
      return s.d === 0 && s.b === 'yes' ? 'No message, flat envelope.' : `Strongest line in the envelope: ${num(q.f[k])} Hz. The message is at ${s.m} Hz.`;
    });
  },
  kalman(h) {
    lab(h, 'Follow a moving target', [R('r', 'Sensor noise', 0.5, 10, 0.5, 4, 'm'), R('q', 'How much the filter expects change', -3, 2, 0.1, -0.5, '', v => num(10 ** v))], 1, (s, c) => {
      const n = 400, dt = 0.1, r = rng(31), Q = (10 ** s.q) ** 2, tr = range(n, i => { const t = i * dt; return t < 12 ? 2 * t : t < 25 ? 24 : 24 - 3 * (t - 25); }), z = tr.map(v => v + s.r * r.n()); let x = z[0], v = 0, a = 50, b = 0, d = 10; const o = [], R2 = s.r ** 2;
      for (let i = 0; i < n; i++) { x += v * dt; const A = a + 2 * dt * b + dt * dt * d + Q * dt ** 4 / 4, B = b + dt * d + Q * dt ** 3 / 2, C = d + Q * dt * dt, K = A / (A + R2), L = B / (A + R2), e = z[i] - x; x += K * e; v += L * e; a = (1 - K) * A; b = (1 - K) * B; d = C - L * B; o.push(x); }
      const t = range(n, i => i * dt), err = y => D.rms(range(n - 30, i => y[i + 30] - tr[i + 30]));
      plot(c[0], { series: [{ x: t, y: z, kind: 'dots', r: 1.6, color: '--faint' }, { x: t, y: tr, color: '--s2', name: 'true' }, { x: t, y: o, color: '--hue', width: 2, name: 'filter' }], yl: 'Position (m)' });
      return `Error of the sensor ${err(z).toFixed(2)} m, of the filter ${err(o).toFixed(2)} m. ${err(o) > err(z) ? 'The filter believes its own model too much and misses the turns.' : s.q > 1 ? 'The filter follows the noise.' : ''}`;
    }, ['tall']);
  },
  image2d(h) {
    const s = {}, N = 128, a = el('canvas'), b = el('canvas'), d = el('canvas'), say = el('p', { class: 'say', 'aria-live': 'polite' });
    const src = range(N * N, k => { const i = k % N, j = Math.floor(k / N), q = (x, y, r) => +((i - x) ** 2 + (j - y) ** 2 < r * r); return 0.15 + 0.5 * q(44, 52, 28) - 0.25 * q(44, 52, 10) + 0.6 * +(i > 78 && i < 112 && j > 18 && j < 60) + 0.35 * +(j > 84 && j < 116 && i > 14 && i < 114) * +(Math.floor(i * i / 500) % 2); });
    const run = () => { const re = Float64Array.from(src), im = new Float64Array(N * N), mag = new Float64Array(N * N); D.fft2(re, im, N, false); let kept = 0, tot = 0; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const u = i < N / 2 ? i : i - N, v = j < N / 2 ? j : j - N, r = Math.hypot(u, v), g = s.k === 'hardlow' ? +(r <= s.c) : s.k === 'low' ? Math.exp(-0.5 * (r / s.c) ** 2) : 1 - Math.exp(-0.5 * (r / s.c) ** 2), k = j * N + i, p = re[k] ** 2 + im[k] ** 2; if (r) { tot += p; kept += p * g * g; } re[k] *= g; im[k] *= g; mag[((v + N / 2) % N) * N + (u + N / 2) % N] = Math.log10(1 + Math.hypot(re[k], im[k])); } D.fft2(re, im, N, true);
      image(a, { n: N, data: src, lo: 0, hi: 1, label: 'Test image' }); image(d, { n: N, data: mag, lo: 0, hi: 3, label: 'Spectrum after the filter, zero in the middle' }); image(b, { n: N, data: s.k === 'high' ? re.map(v => v + 0.5) : re, lo: 0, hi: 1, label: 'Filtered image' }); say.textContent = `${(100 * kept / tot).toFixed(0)} % of the variation is kept. ${s.k === 'hardlow' ? 'The hard edge in frequency makes ripples beside every edge of the image.' : s.k === 'low' ? 'A soft edge blurs without ripples.' : 'Only edges remain. The level of the areas is a low frequency.'}`; };
    h.append(el('h3', {}, 'Filter an image'), controls([{ id: 'k', name: 'Filter', value: 'hardlow', options: [['hardlow', 'Low-pass, hard edge'], ['low', 'Low-pass, soft edge'], ['high', 'High-pass, soft edge']] }, R('c', 'Edge', 2, 60, 1, 14, 'cycles per image')], s, run), el('div', { class: 'imgs' }, el('figure', {}, a, el('figcaption', {}, 'Image')), el('figure', {}, d, el('figcaption', {}, 'Spectrum')), el('figure', {}, b, el('figcaption', {}, 'Result'))), say); run();
  },
  features(h) {
    lab(h, 'Which number notices the damage?', [R('f', 'Damage', 0, 2, 0.05, 1, ''), R('g', 'Gain of the sensor', 0.5, 2, 0.05, 1, ''), R('n', 'Noise', 0.2, 2, 0.05, 0.5, '')], 2, (s, c) => {
      const mk = (f, n, g) => { const o = SIG.machine.make({ rpm: 1800, fault: f, noise: n }); return o.x.slice(0, 8192).map(v => v * g); }, x = mk(s.f, s.n, s.g), y = mk(0, 0.5, 1), pick = ['rms', 'peak', 'kurt', 'crest', 'cent', 'flat', 'pe', 'envk'], F = FEATURES.flatMap(g => g.list).filter(f => pick.includes(f.id)), V = F.map(f => 100 * (f.fn(x, 12000) / f.fn(y, 12000) - 1));
      plot(c[0], { series: [{ x: T(4096, 12000), y: x.slice(0, 4096) }], yl: 'Acceleration (g)' }); const m = Math.max(60, ...V.map(Math.abs)); c[1].classList.add('hide');
      let t = h.querySelector('.fbars'); if (!t) { t = el('div', { class: 'fbars' }); c[1].after(t); } t.replaceChildren(...F.map((f, i) => el('div', {}, el('span', {}, f.name), el('i', {}, el('b', { style: `left:${V[i] < 0 ? 50 + 50 * V[i] / m : 50}%;width:${50 * Math.abs(V[i]) / m}%` })), el('output', {}, `${Math.round(V[i]) > 0 ? '+' : ''}${Math.round(V[i]) || 0} %`))));
      return 'Change against a healthy machine at gain 1 and noise 0.5. Set the damage to 0 and turn the gain: RMS and peak react although nothing broke. Ratios and entropies do not.';
    });
  },
  leak(h) {
    lab(h, 'Two ways to test the same classifier', [R('e', 'Real difference between the classes', 0, 3, 0.1, 0, ''), R('f', 'Fingerprint of each recording', 0, 2, 0.1, 1, ''), R('m', 'Recordings per class', 3, 12, 3, 6, '')], 2, (s, c) => {
      const W = 24, d = 6, K = 3, r = rng(41), X = [], y = [], g = []; let A = 0, B = 0; const reps = 6;
      for (let q = 0; q < reps; q++) { const P = [], Y = [], G = []; for (let k = 0; k < K; k++) for (let m = 0; m < s.m; m++) { const o = range(d, j => s.f * r.n() + (j === k ? s.e : 0)); for (let w = 0; w < W; w++) { P.push(o.map(v => v + 0.3 * r.n())); Y.push(k); G.push(m); } }
        const fold = P.map(() => Math.floor(r() * 3)), test = part => { let ok = 0; for (let i = 0; i < P.length; i++) { let b = Infinity, l = 0; for (let j = 0; j < P.length; j++) if (part(j) !== part(i)) { let z = 0; for (let k = 0; k < d && z < b; k++) z += (P[i][k] - P[j][k]) ** 2; if (z < b) { b = z; l = Y[j]; } } ok += l === Y[i]; } return ok / P.length; }; A += test(i => fold[i]); B += test(i => G[i] % 3); if (!q) { X.push(...P); y.push(...Y); g.push(...G); } }
      const a = 100 * A / reps, b = 100 * B / reps, S = [0, 1, 2].map(k => ({ x: X.filter((_, i) => y[i] === k).map(v => v[0]), y: X.filter((_, i) => y[i] === k).map(v => v[1]), name: 'class ' + 'ABC'[k] }));
      plot(c[0], { kind: 'dots', series: S, xl: 'Feature 1', yl: 'Feature 2' }); c[1].classList.add('hide'); let t = h.querySelector('.score'); if (!t) { t = el('div', { class: 'score' }); c[1].after(t); } t.replaceChildren(...[['Random split of windows', a], ['Split by recording', b], ['Guessing', 100 / 3]].map(([n, v]) => el('div', {}, el('span', {}, n), el('i', {}, el('b', { style: `left:0;width:${v}%` })), el('output', {}, v.toFixed(0) + ' %'))));
      return s.e === 0 && s.f > 0.3 ? `The classes do not differ at all. The random split still reports ${a.toFixed(0)} %, because it recognises the recordings.` : `The random split reports ${(a - b).toFixed(0)} points more than a new recording would give.`;
    });
  }
};

/* The lab of one field: signal, spectrum or spectrogram, and the specialist's answer. */
export function fieldLab(host, f, on) {
  const d = SIG[f.id], s = defaults(f.id); let view = 'line', cur;
  const c0 = cv('low'), c1 = cv('low'), c2 = cv(), ims = el('div', { class: 'imgs' }), ttl = el('h3'), say = el('p', { class: 'est', 'aria-live': 'polite' });
  const draw = () => {
    cur = d.make(s); const n = cur.x.length, t = range(n, i => i / cur.fs), show = Math.min(n, SHOW[f.id] || n);
    plot(c0, { series: [{ x: t.slice(0, show), y: cur.x.slice(0, show) }], kind: cur.dots ? 'dots' : 'line', xl: cur.xl || 'Time (s)', yl: cur.yl });
    if (!cur.nospec) { if (view === 'heat') { const q = D.stft(cur.x, cur.fs, D.pow2(Math.max(32, n / 40)), 260); plot(c1, { heat: heat(q.cols, { x0: q.t0, x1: q.t1, y1: q.fmax, span: 50 }), xl: cur.xl || 'Time (s)', yl: `Frequency (${cur.fu || 'Hz'})` }); } else { const q = D.spectrum(cur.x, cur.fs), m = Math.max(...q.a.slice(1)); plot(c1, { series: [{ x: q.f.slice(1), y: q.a.slice(1).map(v => Math.max(-90, 20 * Math.log10(v / m + 1e-9))) }], xl: `Frequency (${cur.fu || 'Hz'})`, yl: 'Spectrum (dB below the highest)' }); } }
    const a = cur.answer, e = a.est; ttl.textContent = a.title;
    if (a.kind === 'image') { ims.replaceChildren(...a.images.map(q => { const k = el('canvas'); image(k, q); return el('figure', {}, k, el('figcaption', {}, q.label)); })); } else plot(c2, a);
    say.replaceChildren(el('span', {}, e.label), el('b', {}, e.value.toLocaleString('en-US', { minimumFractionDigits: e.digits, maximumFractionDigits: e.digits }) + (e.unit ? ' ' + e.unit : '')), el('span', {}, e.note || (e.truth !== undefined ? `put in: ${e.truth.toLocaleString('en-US', { maximumFractionDigits: 3 })}${e.unit ? ' ' + e.unit : ''}` : ''))); on?.(cur);
  };
  const seg = cur => el('div', { class: 'seg', role: 'group', 'aria-label': 'View' }, [['line', 'Spectrum'], ['heat', 'Over time']].map(([v, t]) => el('button', { type: 'button', 'aria-pressed': String(v === view), onclick: e => { view = v; for (const b of e.target.parentNode.children) b.setAttribute('aria-pressed', String(b === e.target)); draw(); } }, t)));
  host.append(controls(d.params, s, draw), el('div', { class: 'fl' }, el('div', {}, el('div', { class: 'bar' }, el('h3', {}, 'The signal')), c0, ...(f.id === 'ct' ? [] : [el('div', { class: 'bar' }, el('h3', {}, 'Its frequencies'), seg()), c1])), el('div', { class: 'ans' }, ttl, d.make(s).answer.kind === 'image' ? ims : c2, say)));
  host.addEventListener('change', e => { if (e.target.type === 'range') fx.found(); });
  draw();
}
