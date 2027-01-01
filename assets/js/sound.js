/* Sound effects, and every signal turned into something you can hear. Nothing is loaded: all sounds are calculated here. */
import { SIG, defaults } from './signals.js';
import { mean } from './dsp.js';
const get = k => { try { return localStorage.getItem(k); } catch { return null; } }, put = (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } };
let ac, out, hiss, src, busy = 0; export const sound = { on: get('se-sound') !== 'off' };
/* a browser allows sound only after a first click or key */
const wake = () => { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return false; ac = new A(); out = ac.createDynamicsCompressor(); const g = ac.createGain(); g.gain.value = 0.9; out.connect(g).connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); return true; };
for (const e of ['pointerup', 'keydown']) addEventListener(e, () => { if (sound.on) wake(); }, { capture: true });
const ready = () => sound.on && ac && ac.state === 'running';
function tone(f0, f1, dur, vol, type = 'sine', when = 0) { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + when; o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.012, dur / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.02); }
export const fx = {
  tick(f = 1500) { if (ready()) tone(f, f * 0.6, 0.05, 0.04, 'triangle'); },
  click() { if (ready()) { tone(1900, 1100, 0.06, 0.07, 'triangle'); tone(2850, 2400, 0.09, 0.025, 'sine', 0.02); } },
  slide(u) { if (!ready() || ac.currentTime - (fx.t || 0) < 0.045) return; fx.t = ac.currentTime; const f = 320 * 4 ** u; tone(f, f * 1.02, 0.05, 0.045); },
  /* the hologram lights up: a rising sweep with a shimmer */
  open() { if (!ready()) return; tone(140, 1250, 0.55, 0.06, 'sawtooth'); [0, 1, 2, 3].forEach(i => tone(880 * [1, 1.5, 2, 3][i], 880 * [1, 1.5, 2, 3][i] * 1.01, 0.7 - 0.1 * i, 0.03, 'sine', 0.18 + 0.07 * i)); },
  apart(v) { if (ready()) v ? tone(240, 980, 0.35, 0.06) : tone(980, 240, 0.35, 0.06); },
  /* a sign was understood: two soft notes, upwards or downwards */
  sign(up) { if (ready()) { const [a, b] = up ? [520, 780] : [780, 520]; tone(a, a, 0.2, 0.07); tone(b, b, 0.24, 0.07, 'sine', 0.09); } },
  found() { if (ready()) { tone(784, 788, 0.16, 0.06); tone(1175, 1180, 0.3, 0.06, 'sine', 0.1); } },
  /* static between two stations, louder the faster you turn */
  noise(v) { if (!ready()) return; if (!hiss) { const n = ac.sampleRate, b = ac.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; s.loop = true; f.type = 'bandpass'; f.frequency.value = 1400; f.Q.value = 0.8; g.gain.value = 0; s.connect(f).connect(g).connect(out); s.start(); hiss = { f, g }; } const t = ac.currentTime; hiss.f.frequency.setTargetAtTime(700 + 2200 * Math.random(), t, 0.05); hiss.g.gain.cancelScheduledValues(t); hiss.g.gain.setTargetAtTime(Math.min(0.09, v * 0.01), t, 0.02); hiss.g.gain.setTargetAtTime(0, t + 0.12, 0.09); },
  toggle() { sound.on = !sound.on; put('se-sound', sound.on ? 'on' : 'off'); if (sound.on) { if (wake()) ac.resume().then(() => fx.found()); } else fx.stop(); dispatchEvent(new Event('se-sound')); return sound.on; },
  stop() { busy = 0; if (src) { const s = src; src = null; try { s.g.gain.setTargetAtTime(0, ac.currentTime, 0.03); s.stop(ac.currentTime + 0.15); } catch { /* already over */ } } }
};
const YEAR = 31557600, UNIT = { climate: YEAR, finance: YEAR, tide: 86400, exo: 86400, qubit: 1e-6 }, PLAIN = { ct: 1, dna: 1, image: 1 }, REAL = ['gw', 'speech', 'music', 'sonar', 'machine'];
const big = v => v >= 1e9 ? `${+(v / 1e9).toPrecision(2)} billion` : v >= 1e6 ? `${+(v / 1e6).toPrecision(2)} million` : v >= 1000 ? Math.round(+v.toPrecision(2)).toLocaleString('en-US') : v >= 10 ? String(Math.round(v)) : String(+v.toPrecision(2));
/* true while a signal is being played, so that the microphone does not take it for a command */
export const playing = () => performance.now() < busy;
/* How to make a signal audible: its strongest changes are moved to the middle of our hearing. */
export function audible(id, o) {
  if (REAL.includes(id)) return { rate: o.fs, text: 'played as it is' }; if (id === 'ecg') return { beep: true, rate: 0, text: 'one beep for each beat that was found, in real time' };
  const x = o.x, m = mean(x); let a = 0, b = 0; for (let i = 1; i < x.length; i++) { a += (x[i] - x[i - 1]) ** 2; b += (x[i] - m) ** 2; } const fc = Math.max(0.004, Math.min(0.25, Math.sqrt(a / (b || 1)) / (2 * Math.PI))), rate = Math.min(44100, Math.max(1800, 420 / fc));
  if (PLAIN[id]) return { rate, text: 'position read out as time' }; const k = rate / o.fs * (UNIT[id] || 1); return { rate, text: k >= 1 ? `played ${big(k)} times faster` : `played ${big(1 / k)} times slower` };
}
export function play(id, o, { sec = 3, vol = 0.32 } = {}) {
  if (!sound.on) fx.toggle(); if (!wake()) return null; fx.stop(); const A = audible(id, o || (o = SIG[id].make(defaults(id)))), t = ac.currentTime + 0.03, g = ac.createGain(); g.connect(out);
  if (A.beep) { const M = o.answer.marks.filter(k => k.x < 6), first = M[0]?.x || 0; for (const k of M) tone(880, 880, 0.11, 0.16, 'sine', k.x - first + 0.05); g.disconnect(); const sec = Math.min(6, (M.at(-1)?.x || 1) - first + 0.3); busy = performance.now() + 1000 * sec; return { text: A.text, sec }; }
  const x = o.x, m = mean(x), fs = ac.sampleRate, full = x.length / A.rate, dur = REAL.includes(id) ? Math.min(4, full) : Math.min(sec, Math.max(1.2, Math.min(sec, full * 4))), n = Math.floor(dur * fs), b = ac.createBuffer(1, n, fs), d = b.getChannelData(0); let p = 1e-9;
  for (let i = 0; i < n; i++) { const q = (i / fs * A.rate) % (x.length - 1), j = Math.floor(q); d[i] = x[j] + (x[j + 1] - x[j]) * (q - j) - m; p = Math.max(p, Math.abs(d[i])); } for (let i = 0; i < n; i++) d[i] = d[i] / p * Math.min(1, i / 600, (n - i) / 2400);
  src = ac.createBufferSource(); src.buffer = b; src.g = g; g.gain.value = vol * (sound.soft ? 0.5 : 1); src.connect(g); src.start(t); busy = performance.now() + 1000 * dur + 250; return { text: A.text, sec: dur };
}
const HOT = 'a,button,summary,select,[data-hot]'; let last = null;
document.addEventListener('pointerover', e => { const h = e.pointerType === 'mouse' && e.target.closest?.(HOT); if (h && h !== last) fx.tick(+h.dataset.hz || 1500); last = h; });
document.addEventListener('click', e => { if (e.target.closest?.('a,button')) fx.click(); });
document.addEventListener('input', e => { const i = e.target; if (i.type === 'range' && !i.dataset.own) fx.slide((i.value - i.min) / (i.max - i.min)); });
/* quiet music, made by a program; started only when it is switched on */
export const music = { on: get('se-music') === 'on', id: get('se-track') || 'calm', async start() { if (!window.Music) await import('./music.js'); return window.Music; }, async set(v, id = music.id) { music.on = v; music.id = id; put('se-music', v ? 'on' : 'off'); put('se-track', id); if (!v) return window.Music?.pause(); const M = await music.start(); if (!music.on) return; M.volume(0.45); M.track(id); M.play(); } };
if (music.on) addEventListener('pointerup', () => music.set(true), { once: true });
