// Brain, heart, arm and whole body from real anatomy (see anatomy.js). A name with ~ is the small version for the start page.
import { THREE, ball, cyl, torus, tube, at } from './kit.js';
import { organ, has, parts, need } from './anatomy.js';
import { models, mv } from './models.js';
import { colours } from './colours.js';
const { exp, sin, cos, max, PI, hypot } = Math, old = { ecg: models.ecg, eeg: models.eeg, emg: models.emg };
export const PACK = { ecg: 'heart', eeg: 'brain', emg: 'arm', body: 'body', 'ecg~': 'miniheart', 'eeg~': 'minibrain', 'emg~': 'miniarm' };
/* load what a model needs; without it the simple model is drawn */
export const prepare = id => PACK[id] ? need(PACK[id]).catch(e => { console.warn(e.message); }) : Promise.resolve();
export const lite = id => models[id + '~'] && has(PACK[id + '~']) ? id + '~' : id;
/* where the surface lies in a direction */
const reach = (obj, d) => { let best = 0; for (const o of obj) { const p = o.children[0].geometry.attributes.position; for (let i = 0; i < p.count; i += 2) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = hypot(x, y, z); if (r > best && (x * d[0] + y * d[1] + z * d[2]) / r > 0.985) best = r; } } return d.map(v => v * best * 1.03); };
const pulse = (o, t) => { const u = (t * 1.2) % 1, k = 1 + 0.045 * exp(-(((u - 0.12) / 0.06) ** 2)) - 0.02 * exp(-(((u - 0.34) / 0.1) ** 2)); o.scale.setScalar(k); };
const heart = pack => m => {
  if (!has(pack)) return old.ecg(m); for (const id of parts(pack)) m.s(id, mv(organ(pack, id), pulse));
  m.p('Sinus node', at(ball(0.045, { n: 8, seg: 12 }), -0.52, 0.3, 0.06)); if (pack !== 'heart') return;
  m.p('Conduction paths', mv([tube([[-0.52, 0.3, 0.06], [-0.35, 0.1, 0.1], [-0.12, -0.05, 0.05]], 0.014, { n: 14 }), tube([[-0.12, -0.05, 0.05], [0, -0.3, 0.1], [0.12, -0.62, 0.12]], 0.02, { n: 14 }), tube([[0.12, -0.62, 0.12], [0.36, -0.55, 0.02], [0.52, -0.25, -0.05]], 0.012, { n: 14 }), tube([[0, -0.3, 0.1], [-0.2, -0.5, 0.2], [-0.42, -0.35, 0.25]], 0.012, { n: 14 })], pulse));
  m.p('Electrodes', [[-1.05, 0.7], [1.05, 0.7], [-1.05, -0.9], [1.05, -0.9]].map(([x, y]) => at([cyl('z', 0.09, 0, 0.03, { seg: 24, lines: 8 }), cyl('z', 0.035, 0.03, 0.08, { seg: 12, lines: 6 })], x, y, 0.35)));
};
const brain = pack => m => {
  if (!has(pack)) return old.eeg(m); const O = parts(pack).map(id => [id, organ(pack, id)]); for (const [id, o] of O) m.s(id, o);
  const top = O.filter(([id]) => /lobe|strip|half/.test(id)).map(o => o[1]), S = []; for (let i = 0; i < 4; i++) { const a = [0.06, 0.55, 0.98, 1.36][i], n = [1, 6, 8, 10][i]; for (let k = 0; k < n; k++) { const b = (k + 0.5) / n * 2 * PI; S.push(reach(top, [sin(a) * sin(b), cos(a), sin(a) * cos(b)])); } }
  const few = pack === 'brain' ? S : S.filter((_, i) => i % 3 === 0), up = new THREE.Vector3(0, 1, 0);
  m.p('Electrodes', few.map(p => { const g = at([cyl('y', 0.03, 0, 0.016, { seg: 20, lines: 5 }), torus('y', 0.03, 0.006, { n: 20, lu: 20 }), cyl('y', 0.012, 0.016, 0.034, { seg: 12, lines: 4 })], ...p); g.quaternion.setFromUnitVectors(up, new THREE.Vector3(...p).normalize()); return g; }));
  if (pack === 'brain') m.p('Cables', few.map(p => { const o = p.map(v => v * 1.03); return tube([o, [o[0] * 0.75, max(o[1], 0.4) + 0.3, o[2] * 0.7 - 0.1], [0, 1.12, -0.55]], 0.0035, { n: 16, lines: 2 }); }));
};
const arm = pack => m => {
  if (!has(pack)) return old.emg(m); for (const id of parts(pack)) { const on = id !== 'Bones', k = id.length; m.s(id, on ? mv(organ(pack, id, 0.025), (o, t) => { const a = 1 + 0.02 * max(0, sin(t * 0.9 + k)) ** 2; o.scale.set(a, 1, a); }) : organ(pack, id, 0.025)); }
  const F = [...parts(pack)].filter(id => /flexors|Muscles/.test(id)).map(id => organ(pack, id, 0.025).children[0].geometry.attributes.position), on = y => { let q = [0, y, 0], z = -9; for (const p of F) for (let i = 0; i < p.count; i++) if (Math.abs(p.getY(i) - y) < 0.02 && p.getZ(i) > z) { z = p.getZ(i); q = [p.getX(i), y, z]; } return q; };
  m.p('Electrodes', [0, -0.11, -0.22].map(y => at([cyl('z', 0.026, -0.006, 0.014, { seg: 20, lines: 5 }), tube([[0, 0, 0.014], [0.05, 0.02, 0.08], [0.2, 0.1 - y / 3, 0.12]], 0.004, { n: 12, lines: 2 })], ...on(y))));
};
models.ecg = heart('heart'); models['ecg~'] = heart('miniheart'); models.eeg = brain('brain'); models['eeg~'] = brain('minibrain'); models.emg = arm('arm'); models['emg~'] = arm('miniarm');
models.body = m => { for (const id of parts('body')) { const o = organ('body', id, 0.03); m.s(id, id === 'Heart' ? mv(o, (g, t) => { /* beats in its own place */ const c = o.userData.mid ||= new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()), u = (t * 1.2) % 1, k = 1 + 0.06 * exp(-(((u - 0.12) / 0.06) ** 2)); g.scale.setScalar(k); g.position.copy(c).multiplyScalar(1 - k); }) : o); } };
Object.assign(colours, {
  ecg: { ...colours.ecg, 'Heart wall': '#b8323a t', Aorta: '#e0564c t', 'Pulmonary artery': '#4a76c9 t', 'Pulmonary veins': '#d9776e t', 'Vena cava': '#3559a8 t', 'Coronary arteries': '#ff8a5c t', 'Heart veins': '#5b7fd6 t', Valves: '#f3e3c6 t', 'Papillary muscles': '#d98a80 t' },
  eeg: { ...colours.eeg, 'Frontal lobe': '#e8a59f t', 'Movement strip': '#e0796f t', 'Touch strip': '#dd9a5b t', 'Parietal lobe': '#d9b06c t', 'Temporal lobe': '#8fb58a t', 'Occipital lobe': '#7f9ccf t', 'Cingulate gyrus': '#c58ab8 t', Insula: '#b594d8 t', Hippocampus: '#e6c84f t', Amygdala: '#d9534f t', Thalamus: '#5fb3b3 t', 'Basal ganglia': '#9a6fc4 t', 'Corpus callosum': '#f0e6d8 t', Ventricles: '#58b7e8 t', 'Hypothalamus and pituitary': '#f2994a t', 'Optic nerves': '#f5e28a t', Cerebellum: '#c97f7b t', 'Brain stem': '#e3b79a t' },
  emg: { ...colours.emg, 'Biceps and brachialis': '#c2423f t', Triceps: '#a93a3e t', 'Finger flexors': '#d0574f t', 'Finger extensors': '#b54a5a t', 'Hand muscles': '#dd7a68 t' },
  body: { Skull: '#efe3c8 x', Spine: '#eadcbc x', 'Ribs and breastbone': '#e9dcc0 x', 'Arms and shoulders': '#efe3c8 x', 'Hips and legs': '#efe3c8 x', Brain: '#e8a59f t', Eyes: '#eef3f7 p', Ears: '#e6b79a t', 'Throat and windpipe': '#9fc6d8 t', Lungs: '#e79a9a t', Diaphragm: '#a8484a t', Heart: '#b8323a t', Arteries: '#e0463c t', Veins: '#3b62b5 t', 'Lung vessels': '#8f6fc0 t', Liver: '#8e3b2f t', Gallbladder: '#5f9a4a t', Stomach: '#dd9a86 t', Pancreas: '#e8c07a t', Spleen: '#7a3550 t', 'Small intestine': '#e5a58f t', 'Large intestine': '#c98a78 t', Kidneys: '#9c3f3a t', 'Ureters and bladder': '#e6cf7a t', 'Adrenal glands': '#f0a93c t', Thymus: '#e9c6b4 t', 'Face muscles': '#c9534b t', 'Neck and back muscles': '#b8443f t', 'Chest and belly muscles': '#c44f48 t', 'Arm muscles': '#bd4a45 t', 'Leg muscles': '#b34541 t', Skin: '#eab898 g' }
});
for (const k of ['ecg', 'eeg', 'emg']) colours[k + '~'] = { ...colours[k], 'Left half': '#e9a8a2 t', 'Right half': '#df9790 t', Muscles: '#c2423f t' };
