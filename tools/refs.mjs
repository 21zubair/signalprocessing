// Compares every DOI in data/refs.json with the Crossref register: title and year must fit. Run: node tools/refs.mjs
import fs from 'node:fs';
const R = JSON.parse(fs.readFileSync(new URL('../data/refs.json', import.meta.url))), plain = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/<[^>]+>/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim().split(' ');
let bad = 0, none = 0, ok = 0;
for (const [k, r] of Object.entries(R)) {
  if (!r.doi) continue; let m = null, why = '';
  for (let i = 0; i < 3 && !m; i++) try { const q = await fetch('https://api.crossref.org/works/' + encodeURIComponent(r.doi), { headers: { 'User-Agent': 'SignalEncyclopedia/1.0 (https://github.com/21zubair/signalprocessing)' }, signal: AbortSignal.timeout(20000) }); if (q.status === 404) { why = 'unknown DOI'; break; } if (!q.ok) throw new Error(q.status); m = (await q.json()).message; } catch (e) { why = 'no answer ' + e.message; await new Promise(f => setTimeout(f, 3000)); }
  if (!m) { if (why === 'unknown DOI') { bad++; console.log('WRONG', k, r.doi, why); } else { none++; console.log('?', k, why); } continue; }
  const a = plain(r.t), b = new Set(plain([...(m.title || []), ...(m.subtitle || [])].join(' '))), hit = a.filter(w => b.has(w)).length / a.length, years = ['issued', 'published-print', 'published-online', 'published'].map(f => m[f]?.['date-parts']?.[0]?.[0]).filter(Boolean), y = years.some(v => Math.abs(v - r.y) <= 1), who = plain(r.a)[0], A = plain((m.author || []).map(x => x.family || x.name || '').join(' ')), name = !m.author || A.includes(who);
  if (hit < 0.7 || !y || !name) { bad++; console.log('WRONG', k, r.doi, '| here:', r.a, r.y, r.t, '| there:', (m.author || []).map(x => x.family).join(', '), years.join('/'), m.title?.[0]); } else ok++;
  await new Promise(f => setTimeout(f, 150));
}
console.log(`${ok} references agree with Crossref, ${bad} do not, ${none} without an answer.`); process.exitCode = bad ? 1 : 0;
