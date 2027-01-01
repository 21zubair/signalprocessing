import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { LEVELS, WORLDS } from '../assets/js/levels.js';
const J = n => JSON.parse(fs.readFileSync(new URL(`../data/${n}.json`, import.meta.url))), F = J('fields').map(f => f.id), C = J('course').map(c => c.id);
test('24 levels, four in each world, every one leads to a chapter and a field', () => { assert.equal(LEVELS.length, 24); assert.equal(WORLDS.length * 4, 24); for (const l of LEVELS) { assert.ok(F.includes(l.gives) && F.includes(l.order) && C.includes(l.ch), l.title); } assert.equal(new Set(LEVELS.map(l => l.gives)).size, 24); });
test('every quiz has three questions with different answers', () => { for (const l of LEVELS) { assert.equal(l.quiz.length, 3, l.title); for (const [q, a, w] of l.quiz) { assert.equal(new Set(a).size, 3, q); assert.ok(w.length > 10); } } });
LEVELS.forEach((l, i) => test(`level ${i + 1} can be solved, and is not solved at the start`, () => {
  const start = Object.fromEntries(l.task.params.map(p => [p.id, p.value])), a = l.task.make({ ...start }), b = l.task.make({ ...start, ...l.task.sol });
  assert.equal(a.ok, false, 'solved from the start'); assert.equal(b.ok, true, `${l.title}: ${b.read} ${b.value}`); assert.ok(b.near >= 0.85, 'near ' + b.near); assert.ok(a.near < b.near);
  let n = 0, ok = 0; const P = l.task.params; if (P.length === 1 && !P[0].options) { for (let v = P[0].min; v <= P[0].max + 1e-9; v += P[0].step) { n++; ok += l.task.make({ [P[0].id]: +v.toFixed(6) }).ok; } assert.ok(ok / n < 0.5, `${ok} of ${n} settings solve it`); }
}));
