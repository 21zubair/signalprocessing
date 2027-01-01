/* Which levels are done. Guests: in this browser only. With an account: also in the database, and the better result counts. */
import * as api from './api.js';
import { LEVELS } from './levels.js';
const KEY = 'se-game'; let mem = { u: null, l: {} };
const clean = l => Object.fromEntries(Object.entries(l || {}).filter(([k, v]) => +k >= 1 && +k <= LEVELS.length && [1, 2, 3].includes(v)));
const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && typeof v === 'object') mem = { u: typeof v.u === 'string' ? v.u : null, l: clean(v.l) }; } catch { /* stays in memory */ } return mem; };
const write = v => { mem = v; try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* lasts until the page is closed */ } globalThis.dispatchEvent?.(new Event('se-player')); };
export const done = () => read().l;
export const player = () => api.signed() ? read().u : null;
export const next = () => { const l = done(); let n = 1; while (l[n]) n++; return Math.min(n, LEVELS.length); };
export const open = n => n === 1 || !!done()[n - 1];
export const stars = () => Object.values(done()).reduce((a, b) => a + b, 0);
/* bring this browser and the account to the same state; another person's results on a shared computer are not mixed in */
export async function sync() {
  if (!api.signed()) return null; let me = await api.rpc('sp_me'); if (!me.username) return me; const v = read(), mine = v.u === null || v.u === me.username ? v.l : {};
  if (Object.entries(mine).some(([k, s]) => s > (me.levels[k] || 0))) me = await api.rpc('sp_save_levels', { p_levels: mine }); write({ u: me.username, l: clean(me.levels) }); return me;
}
export function save(n, s) { const v = read(); if (!(v.l[n] >= s)) write({ ...v, l: { ...v.l, [n]: s } }); return api.signed() ? sync() : Promise.resolve(null); }
export const leave = () => { if (read().u !== null) write({ u: null, l: {} }); };
