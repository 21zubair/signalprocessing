/* Features: one signal in, one number out. Formula, meaning and code stand together. */
import { mean, std, rms, spectrum, envelope, bandpass } from './dsp.js';
const central = (x, k) => { const m = mean(x); let s = 0; for (const v of x) s += (v - m) ** k; return s / x.length; };
const absmax = x => { let p = 0; for (const v of x) p = Math.max(p, Math.abs(v)); return p; };
const absmean = x => { let s = 0; for (const v of x) s += Math.abs(v); return s / x.length; };
const diff = x => x.slice(1).map((v, i) => v - x[i]);
const pw = (x, fs) => { const { f, a } = spectrum(x, fs), p = a.map(v => v * v); p[0] = 0; const s = p.reduce((a, b) => a + b, 0) || 1; return { f, p: p.map(v => v / s) }; };
const sum = (p, g) => p.reduce((s, v, i) => s + g(v, i), 0);
const roll = (x, fs, q) => { const { f, p } = pw(x, fs); let c = 0; for (let i = 0; i < p.length; i++) { c += p[i]; if (c >= q) return f[i]; } return f[f.length - 1]; };
const centroid = (x, fs) => { const { f, p } = pw(x, fs); return sum(p, (v, i) => v * f[i]); };

export function permEntropy(x, m = 3) {
  const c = {}; let n = 0;
  for (let i = 0; i + m <= x.length; i++, n++) { const k = Array.from({ length: m }, (_, j) => j).sort((a, b) => x[i + a] - x[i + b] || a - b).join(''); c[k] = (c[k] || 0) + 1; }
  let f = 1; for (let i = 2; i <= m; i++) f *= i;
  return -Object.values(c).reduce((s, v) => s + v / n * Math.log(v / n), 0) / Math.log(f);
}
export function dispEntropy(x, m = 2, c = 6) {
  const u = mean(x), s = std(x) || 1, z = Array.from(x, v => Math.min(c, Math.max(1, Math.round(c * ncdf((v - u) / s) + 0.5)))), q = {}; let n = 0;
  for (let i = 0; i + m <= z.length; i++, n++) { const k = z.slice(i, i + m).join(','); q[k] = (q[k] || 0) + 1; }
  return -Object.values(q).reduce((a, v) => a + v / n * Math.log(v / n), 0) / Math.log(c ** m);
}
const ncdf = z => { const t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2), e = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-z * z / 2); return z >= 0 ? (1 + e) / 2 : (1 - e) / 2; };
export function sampEntropy(x, m = 2, r = 0.2) {
  const y = x.slice(0, 1200), n = y.length, e = r * std(y); let A = 0, B = 0;
  for (let i = 0; i < n - m; i++) for (let j = i + 1; j < n - m; j++) { let k = 0; while (k < m && Math.abs(y[i + k] - y[j + k]) <= e) k++; if (k === m) { B++; if (Math.abs(y[i + m] - y[j + m]) <= e) A++; } }
  return A && B ? Math.log(B / A) : NaN;
}
export const FEATURES = [
  ['Level and shape', [
    ['mean', 'Mean', '\\mu=\\frac1N\\sum_n x_n', 'The resting level. Often only the sensor offset, so check whether it means anything before you use it.', mean],
    ['std', 'Standard deviation', '\\sigma=\\sqrt{\\tfrac1N\\sum_n (x_n-\\mu)^2}', 'How far the signal swings about its mean.', std],
    ['rms', 'Root mean square', '\\sqrt{\\tfrac1N\\sum_n x_n^2}', 'Overall strength, the square root of mean power. Follows load and gain as well as the event you look for.', rms],
    ['peak', 'Peak', '\\max_n |x_n|', 'The single largest value. One bad sample decides it.', absmax],
    ['p2p', 'Peak to peak', '\\max x-\\min x', 'Full travel, used for displacement and for evoked responses.', x => { let a = Infinity, b = -Infinity; for (const v of x) { a = Math.min(a, v); b = Math.max(b, v); } return b - a; }],
    ['mav', 'Mean absolute value', '\\frac1N\\sum_n |x_n|', 'The usual measure of effort in muscle signals.', absmean],
    ['skew', 'Skewness', '\\frac{1}{N\\sigma^3}\\sum_n (x_n-\\mu)^3', 'Zero for a symmetric signal. An ECG has a large positive value because of its R peaks.', x => central(x, 3) / std(x) ** 3],
    ['kurt', 'Kurtosis', '\\frac{1}{N\\sigma^4}\\sum_n (x_n-\\mu)^4', '3 for Gaussian noise, 1.5 for a sine, much higher for rare sharp events.', x => central(x, 4) / std(x) ** 4]]],
  ['Ratios without units', [
    ['crest', 'Crest factor', '\\max|x|\\,/\\,\\mathrm{RMS}', '1.41 for a sine. Rises with isolated peaks and falls again when they become frequent.', x => absmax(x) / rms(x)],
    ['impulse', 'Impulse factor', '\\max|x|\\,/\\,\\overline{|x|}', 'Like the crest factor, with the mean absolute value below.', x => absmax(x) / absmean(x)],
    ['shape', 'Shape factor', '\\mathrm{RMS}\\,/\\,\\overline{|x|}', '1.11 for a sine and 1.25 for Gaussian noise.', x => rms(x) / absmean(x)],
    ['margin', 'Clearance factor', '\\max|x|\\,/\\,\\big(\\overline{\\sqrt{|x|}}\\big)^2', 'The most sensitive of these ratios to the first small shocks.', x => absmax(x) / mean(x.map(v => Math.sqrt(Math.abs(v)))) ** 2]]],
  ['Change in time', [
    ['zcr', 'Zero-crossing rate', '\\frac{f_s}{N}\\,\\#\\{n: y_n y_{n+1}<0\\},\\; y=x-\\mu', 'Crossings per second. Twice the frequency for a pure tone.', (x, fs) => { const m = mean(x); let c = 0; for (let i = 1; i < x.length; i++) c += (x[i] - m) * (x[i - 1] - m) < 0; return c * fs / x.length; }],
    ['mob', 'Hjorth mobility', '\\sqrt{\\mathrm{var}(\\Delta x)/\\mathrm{var}(x)}', 'An average frequency without a Fourier transform, in radians per sample. Common for EEG.', x => std(diff(x)) / std(x)],
    ['comp', 'Hjorth complexity', '\\mathrm{mob}(\\Delta x)/\\mathrm{mob}(x)', 'Near 1 for a pure sine, larger when the shape is less regular.', x => { const d = diff(x); return (std(diff(d)) / std(d)) / (std(d) / std(x)); }],
    ['ll', 'Line length', '\\frac1{N-1}\\sum_n |x_{n+1}-x_n|', 'The path that the pen travels per step. Used to find seizures.', x => absmean(diff(x))],
    ['ac1', 'Autocorrelation at lag 1', '\\frac{\\sum_n y_n y_{n+1}}{\\sum_n y_n^2}', 'Near 1 for slow signals, near 0 for white noise.', x => { const m = mean(x); let a = 0, b = 0; for (let i = 0; i < x.length; i++) { b += (x[i] - m) ** 2; if (i) a += (x[i] - m) * (x[i - 1] - m); } return a / b; }]]],
  ['Spectrum', [
    ['fdom', 'Dominant frequency', '\\arg\\max_f P(f)', 'Where the largest peak stands, in Hz.', (x, fs) => { const { f, p } = pw(x, fs); return f[p.indexOf(Math.max(...p))]; }],
    ['cent', 'Spectral centroid', '\\sum_k f_k p_k,\\quad p_k=P_k/\\textstyle\\sum P', 'The centre of gravity of the spectrum. In music it goes with brightness.', centroid],
    ['bw', 'Spectral spread', '\\sqrt{\\sum_k (f_k-f_c)^2 p_k}', 'Width about the centroid.', (x, fs) => { const c = centroid(x, fs), { f, p } = pw(x, fs); return Math.sqrt(sum(p, (v, i) => v * (f[i] - c) ** 2)); }],
    ['medf', 'Median frequency', '\\sum_{f\\le f_m} p_k=\\tfrac12', 'Half of the power lies below. It falls when a muscle tires.', (x, fs) => roll(x, fs, 0.5)],
    ['roll', 'Roll-off at 85 %', '\\sum_{f\\le f_r} p_k=0.85', 'The edge below which 85 % of the power lies.', (x, fs) => roll(x, fs, 0.85)],
    ['flat', 'Spectral flatness', '\\frac{\\exp(\\frac1K\\sum\\ln P_k)}{\\frac1K\\sum P_k}', 'High for noise (about 0.56 from one spectrum of white noise), near 0 for a tone.', (x, fs) => { const p = pw(x, fs).p.slice(1, -1); return Math.exp(mean(p.map(v => Math.log(v + 1e-300)))) / mean(p); }]]],
  ['Entropy', [
    ['sent', 'Spectral entropy', '-\\frac{1}{\\ln K}\\sum_k p_k\\ln p_k', '0 when all power is in one line, near 1 when it is spread evenly.', (x, fs) => { const p = pw(x, fs).p; return -sum(p, v => v > 0 ? v * Math.log(v) : 0) / Math.log(p.length - 1); }],
    ['pe', 'Permutation entropy', '-\\frac{1}{\\ln m!}\\sum_\\pi p_\\pi\\ln p_\\pi', 'Order patterns of three neighbours (m = 3). Blind to amplitude, so a change of gain does not matter.', x => permEntropy(x)],
    ['de', 'Dispersion entropy', '-\\frac{1}{\\ln c^m}\\sum_\\pi p_\\pi\\ln p_\\pi', 'Patterns of amplitude classes (m = 2, c = 6), with the classes set by the normal distribution.', x => dispEntropy(x)],
    ['se', 'Sample entropy', '-\\ln\\frac{A}{B}', 'How often patterns that match for 2 points also match for 3, with a tolerance of 0.2 σ. Uses the first 1,200 samples here.', x => sampEntropy(x)]]],
  ['Envelope', [
    ['envk', 'Envelope kurtosis', '\\mathrm{kurt}\\big(|x+j\\mathcal H x|\\big)', 'Shows bursts, in whatever frequency band they ring.', x => { const e = envelope(x); return central(e, 4) / std(e) ** 4; }],
    ['envd', 'Modulation depth', '\\sigma_{env}/\\mu_{env}', '0.52 for Gaussian noise and 0 for a steady tone.', x => { const e = envelope(x); return std(e) / mean(e); }]]]
].map(([group, list]) => ({ group, list: list.map(([id, name, tex, note, fn]) => ({ id, name, tex, note, fn })) }));
export const featureRow = (x, fs) => Object.fromEntries(FEATURES.flatMap(g => g.list).map(f => [f.id, f.fn(Float64Array.from(x), fs)]));
