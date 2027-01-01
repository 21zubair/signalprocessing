// Real anatomy for the models: brain, heart, arm and the whole body.
// Shapes: BodyParts3D, © The Database Center for Life Science, licensed under CC Attribution-Share Alike 2.1 Japan; made smaller with tools/anatomy/pack.py.
import { THREE } from './kit.js';
const packs = new Map(), wait = new Map(), fill = new THREE.MeshBasicMaterial(), line = new THREE.LineBasicMaterial();
/* file: packed with gzip; length of the head, head (JSON), then for each item x, y, z (int16, differences; x to the left hand, y to the back, z up) and the corners (differences) */
async function read(name) {
  const r = await fetch(new URL(`./anatomy/${name}.bin`, import.meta.url)); if (!r.ok) throw new Error(`The model ${name} did not load`);
  const b = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), v = new DataView(b), h = v.getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, h))), P = new Map(); let o = 4 + h;
  for (const [id, n, f, wide] of head.items) {
    const X = new Float32Array(n * 3); for (let d = 0; d < 3; d++) { const q = new Int16Array(b.slice(o, o + 2 * n)); o += 2 * n; let s = 0; for (let i = 0; i < n; i++) { s = (s + q[i]) << 16 >> 16; X[3 * i + [0, 2, 1][d]] = (d === 1 ? -1 : 1) * s / 32000; } }
    const I = n > 65535 ? new Uint32Array(3 * f) : new Uint16Array(3 * f), w = wide ? 4 : 2, q = wide ? new Int32Array(b.slice(o, o + 12 * f)) : new Int16Array(b.slice(o, o + 6 * f)); o += 3 * f * w; let s = 0; for (let i = 0; i < 3 * f; i++) { s += q[i]; I[i] = s; }
    P.set(id, { X, I });
  }
  return P;
}
export const need = name => { if (!wait.has(name)) wait.set(name, read(name).then(p => { packs.set(name, p); return p; }).catch(e => { wait.delete(name); throw e; })); return wait.get(name); };
export const has = name => packs.has(name);
export const parts = name => [...packs.get(name).keys()];
/* level lines, like the slices of a scanner, for the views with lines */
function slices(X, I, step) { const out = [], p = [0, 0, 0]; for (let i = 0; i < I.length; i += 3) { const a = 3 * I[i], b = 3 * I[i + 1], c = 3 * I[i + 2], lo = Math.min(X[a + 1], X[b + 1], X[c + 1]), hi = Math.max(X[a + 1], X[b + 1], X[c + 1]); for (let y = Math.ceil(lo / step) * step; y < hi; y += step) { const q = []; for (const [m, n] of [[a, b], [b, c], [c, a]]) { const s = X[m + 1], t = X[n + 1]; if (s < y !== t < y) { const u = (y - s) / (t - s); q.push(X[m] + u * (X[n] - X[m]), y, X[m + 2] + u * (X[n + 2] - X[m + 2])); } } if (q.length === 6) out.push(...q); } } return out; }
const made = new Map();
/* one named organ as an object for a Machine; lines: distance of the level lines */
export function organ(pack, id, lines = 0.035) {
  const k = pack + id; if (!made.has(k)) { const { X, I } = packs.get(pack).get(id), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(X, 3)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeVertexNormals(); g.userData.smooth = g; const l = new THREE.BufferGeometry(); l.setAttribute('position', new THREE.Float32BufferAttribute(slices(X, I, lines), 3)); made.set(k, [g, l]); }
  const [g, l] = made.get(k), o = new THREE.Group(), copy = q => { const c = q.clone(); if (q.userData.smooth) c.userData = { smooth: c }; return c; }; o.add(new THREE.Mesh(copy(g), fill), new THREE.LineSegments(copy(l), line)); return o;
}
