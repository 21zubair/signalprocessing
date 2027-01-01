import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { SIG } from '../assets/js/signals.js';
const J = n => JSON.parse(fs.readFileSync(new URL(`../data/${n}.json`, import.meta.url))), F = J('fields'), M = J('methods'), D = J('datasets'), C = J('course'), has = (L, id) => L.some(x => x.id === id);
const labs = fs.readFileSync(new URL('../assets/js/labs.js', import.meta.url), 'utf8');
test('fields point to things that exist', () => { for (const f of F) { assert.ok(SIG[f.id], f.id); for (const m of f.methods) assert.ok(has(M, m), m); for (const d of f.data) assert.ok(has(D, d), d); if (f.lo) assert.ok(f.lo < f.hi); } assert.equal(F.length, Object.keys(SIG).length); });
test('methods and datasets point to things that exist', () => { for (const m of M) assert.ok(has(C, m.chapter), m.id); for (const d of D) { assert.ok(has(F, d.field), d.id); assert.match(d.url, /^https:/); } });
test('chapters have their lab and program', () => { C.forEach((c, i) => { const t = fs.readFileSync(new URL(`../content/${String(i + 1).padStart(2, '0')}-${c.id}.md`, import.meta.url), 'utf8'); for (const [, k, v] of t.matchAll(/^\[(lab|code):(\w+)\]$/gm)) assert.ok(k === 'lab' ? labs.includes(`  ${v}(h) {`) : fs.existsSync(new URL(`../code/output/${v}.txt`, import.meta.url)), v); assert.match(t, /\[lab:/); assert.match(t, /\[code:/); }); });
