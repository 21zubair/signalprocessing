/* Prints results of the JavaScript core for a fixed signal; tests/test_reference.py compares them with SciPy. */
import * as D from '../assets/js/dsp.js';
import { featureRow } from '../assets/js/features.js';
const r = D.rng(5), fs = 1000, x = D.range(1024, i => Math.sin(D.TAU * 60 * i / fs) + 0.4 * Math.sin(D.TAU * 211 * i / fs + 1) + 0.5 * r.n() + 0.3);
const a = v => Array.from(v);
console.log(JSON.stringify({ x: a(x), spectrum: a(D.spectrum(x, fs).a), welch: a(D.welch(x, fs, 256).p), low: a(D.sosfilt(D.butter('low', 100, fs, 4), x)), high: a(D.sosfilt(D.butter('high', 50, fs, 6), x)), gain: [10, 100, 300].map(f => D.gain(D.butter('low', 100, fs, 4), f, fs)), env: a(D.envelope(x)), acf: a(D.autocorr(x, 20)), features: featureRow(x, fs) }));
