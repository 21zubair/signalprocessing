/* What a visitor keeps: saved things, followed topics, finished chapter quizzes. In this browser, and with an account on every device. */
import * as api from './api.js';
const KEY = 'se-keep', EMPTY = () => ({ saved: {}, follow: {}, quiz: {}, seen: '' });
const fine = d => { const e = EMPTY(); if (!d || typeof d !== 'object') return e; for (const k of ['saved', 'follow', 'quiz']) if (d[k] && typeof d[k] === 'object' && !Array.isArray(d[k])) e[k] = d[k]; if (typeof d.seen === 'string') e.seen = d.seen; return e; };
let mem = null; const read = () => { if (!mem) try { mem = fine(JSON.parse(localStorage.getItem(KEY))); } catch { mem = EMPTY(); } return mem; };
const write = (push = true) => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch { /* lasts until the page is closed */ } globalThis.dispatchEvent?.(new Event('se-keep')); if (push) later(); };
/* the newer change of each entry wins; a removed entry stays as a mark (x), so that it does not come back from another device */
export const join = (a, b) => { const o = EMPTY(); for (const k of ['saved', 'follow']) for (const s of [a[k], b[k]]) for (const [h, v] of Object.entries(s)) if (v && typeof v === 'object' && !(o[k][h]?.at >= (v.at || 0))) o[k][h] = v; for (const s of [a.quiz, b.quiz]) for (const [c, v] of Object.entries(s)) o.quiz[c] = Math.max(o.quiz[c] || 0, +v || 0); o.seen = a.seen > b.seen ? a.seen : b.seen; const old = Date.now() - 1e3 * 86400 * 200; for (const k of ['saved', 'follow']) for (const h in o[k]) if (o[k][h].x && o[k][h].at < old) delete o[k][h]; return o; };
let wait = 0; const later = () => { if (!api.signed()) return; clearTimeout(wait); wait = setTimeout(() => sync().catch(() => { /* tried again with the next change */ }), 1500); };
export async function sync() { if (!api.signed()) return; const there = fine(await api.rpc('sp_note')), both = join(read(), there); mem = both; write(false); if (JSON.stringify(both) !== JSON.stringify(there)) await api.rpc('sp_note', { p_data: both }); }
export const saved = () => Object.entries(read().saved).filter(([, v]) => !v.x).map(([h, v]) => ({ h, ...v })).sort((a, b) => b.at - a.at);
export const isSaved = h => { const v = read().saved[h]; return !!v && !v.x; };
export const toggle = (h, t, g) => { const on = !isSaved(h); read().saved[h] = on ? { t: String(t).slice(0, 220), g, at: Date.now() } : { x: 1, at: Date.now() }; write(); return on; };
export const follows = () => Object.entries(read().follow).filter(([, v]) => !v.x).map(([k]) => k);
export const follow = (id, on) => { read().follow[id] = on ? { at: Date.now() } : { x: 1, at: Date.now() }; write(); };
export const quiz = () => read().quiz;
export const passed = (c, n) => { if (!((read().quiz[c] || 0) >= n)) { read().quiz[c] = n; write(); } };
export const seen = d => { if (d === undefined) return read().seen; if (d > read().seen) { read().seen = d; write(); } };
/* after signing out nothing of this person stays in the browser */
export const leave = () => { clearTimeout(wait); mem = EMPTY(); write(false); try { localStorage.removeItem('se-last'); } catch { /* nothing to remove */ } };
/* the last pages, only in this browser */
export const last = () => { try { const L = JSON.parse(localStorage.getItem('se-last')); return Array.isArray(L) ? L.filter(x => Array.isArray(x) && /^[\w-]+$/.test(x[0])) : []; } catch { return []; } };
export const visit = (h, t) => { if (!/^(topic|course|field|body|e|learn|lab|library|methods)-[\w-]+$/.test(h)) return; try { localStorage.setItem('se-last', JSON.stringify([[h, t], ...last().filter(x => x[0] !== h)].slice(0, 12))); } catch { /* not kept */ } };
