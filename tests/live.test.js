// What the daily robot wrote must be safe to show: known topics, plain https links, sensible dates.
import test from 'node:test'; import assert from 'node:assert'; import fs from 'node:fs';
const J = n => fs.existsSync(`data/live/${n}.json`) ? JSON.parse(fs.readFileSync(`data/live/${n}.json`, 'utf8')) : null, ids = new Set(JSON.parse(fs.readFileSync('data/topics.json', 'utf8')).map(t => t.id));
const link = u => { assert.match(u, /^https:\/\/[\w.-]+\/[^\s"<>]*$/, u); }, day = d => assert.match(d, /^20\d\d-\d\d-\d\d$/);
test('papers', () => { const d = J('papers'); if (!d) return; day(d.updated); for (const p of d.papers) { link(p.u); day(p.d); assert.ok(p.t.length > 5 && p.k.length && p.k.every(k => ids.has(k)), p.t); } });
test('datasets and programs', () => { for (const n of ['datasets', 'code']) for (const p of J(n)?.items || []) { link(p.u); day(p.d); assert.ok(p.k.every(k => ids.has(k))); } });
test('contests', () => { for (const c of J('contests')?.items || []) { link(c.u); day(c.end); } });
test('classics', () => { const d = J('classics'); if (!d) return; for (const v of Object.values(d.links)) if (v) link(v.u); for (const [k, L] of Object.entries(d.top)) { assert.ok(ids.has(k)); L.forEach(p => link(p.u)); } });
