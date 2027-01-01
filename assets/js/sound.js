/* Small sound effects for buttons and sliders, silent until you switch them on. Nothing is loaded: all sounds are calculated here. */
const get = k => { try { return localStorage.getItem(k); } catch { return null; } }, put = (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } };
let ac, out; export const sound = { on: get('se-sound') === 'on' };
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
  toggle() { sound.on = !sound.on; put('se-sound', sound.on ? 'on' : 'off'); if (sound.on) { if (wake()) ac.resume().then(() => fx.found()); } dispatchEvent(new Event('se-sound')); return sound.on; }
};
const HOT = 'a,button,summary,select,[data-hot]'; let last = null;
document.addEventListener('pointerover', e => { const h = e.pointerType === 'mouse' && e.target.closest?.(HOT); if (h && h !== last) fx.tick(); last = h; });
document.addEventListener('click', e => { if (e.target.closest?.('a,button')) fx.click(); });
document.addEventListener('input', e => { const i = e.target; if (i.type === 'range' && !i.dataset.own) fx.slide((i.value - i.min) / (i.max - i.min)); });
/* quiet music, made by a program; started only when it is switched on */
export const music = { on: get('se-music') === 'on', id: get('se-track') || 'calm', async start() { if (!window.Music) await import('./music.js'); return window.Music; }, async set(v, id = music.id) { music.on = v; music.id = id; put('se-music', v ? 'on' : 'off'); put('se-track', id); if (!v) return window.Music?.pause(); const M = await music.start(); if (!music.on) return; M.volume(0.45); M.track(id); M.play(); } };
if (music.on) addEventListener('pointerup', () => music.set(true), { once: true });
