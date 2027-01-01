// Draws the holograms: one object on a field page (Stage), or all of them on a ring (Ring).
import { THREE, Machine, surf } from './kit.js';
import { smooth, studio, holo, floor } from './concept.js';
import { colours, STUFF } from './colours.js';
import { models } from './models.js';
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, { Vector3, Color } = THREE, AX = { x: new Vector3(1, 0, 0), y: new Vector3(0, 1, 0), z: new Vector3(0, 0, 1) };
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
export const palette = () => ({ body: new Color(css('--h-body')), part: new Color(css('--h-part')), hot: new Color(css('--h-hot')), fill: new Color(css('--h-fill')), low: new Color(css('--h-low')), mid: new Color(css('--h-mid')), sig: new Color(css('--h-sig')), line: new Color(css('--h-floor')), dark: document.documentElement.dataset.theme === 'dark' || document.documentElement.dataset.theme === 'blue' });
const SHELL = new Set(['Air', 'Waves', 'Skin', 'Shield can', 'Shield', 'Earth']);      // what lies around the rest is drawn faintly
/* four ways to draw: concept = coloured materials in studio light, design = the same with edges, wire = coloured lines, holo = light */
export const MODES = [['concept', 'Concept'], ['design', '3D design'], ['wire', 'Wireframe'], ['holo', 'Hologram']];
export const kept = () => { try { const v = localStorage.getItem('se-view'); return MODES.some(m => m[0] === v) ? v : 'concept'; } catch { return 'concept'; } }, keep = m => { try { localStorage.setItem('se-view', m); } catch { /* private mode */ } };

/* mountains: dark blue below, light above, the highest peaks in the accent colour; solid, so that near ridges hide far ones */
const relief = () => new THREE.ShaderMaterial({ side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, uniforms: { a: { value: new Color() }, b: { value: new Color() }, c: { value: new Color() }, g: { value: 1 } }, vertexShader: 'varying float y;void main(){y=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 a;uniform vec3 b;uniform vec3 c;uniform float g;varying float y;void main(){float h=clamp(y/.8,0.,1.);vec3 q=mix(a,b,smoothstep(0.,.72,h));q=mix(q,c,smoothstep(.72,.95,h));gl_FragColor=vec4(q,1.);\n#include <colorspace_fragment>\n}' });
/* One machine with its materials. Fits into a ball of radius 1. */
export class Model {
  constructor(build, mode = kept(), wide = 0.86) {
    const m = this.m = new Machine(); typeof build === 'string' ? models[build](m) : build(m); this.root = new THREE.Group(); this.mode = mode; this.fade = 1; this.movers = []; this.spins = []; this.open = 0;
    m.root.traverse(o => { if (o.userData.spin) this.spins.push(o); if (o.userData.move) { this.movers.push(o); o.userData.move(o, 0); } }); m.root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(m.root), mid = box.getCenter(new Vector3()), half = box.getSize(new Vector3()).multiplyScalar(0.5); this.scale = 1 / Math.max(half.y * 1.12, Math.hypot(half.x, half.z) * wide); this.half = half.multiplyScalar(this.scale); m.root.position.copy(mid).negate(); const g = new THREE.Group(); g.add(m.root); g.scale.setScalar(this.scale); this.root.add(g);
    for (const i of m.items.values()) {
      i.holo = holo(); const [hex, kind] = (typeof build === 'string' && colours[build][i.id] || '#1f6feb p').split(' '), [metalness, roughness, op, light] = STUFF[kind]; i.col = new Color(hex); i.op = op; i.glow = light; i.solid = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, metalness, roughness, transparent: op < 1, depthWrite: op > 0.45, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 1.5, envMapIntensity: kind === 'm' ? 1.1 : 0.38 }); i.line = new THREE.LineBasicMaterial({ transparent: true, depthWrite: false }); i.meshes = []; let far = -1e9;
      for (const h of i.objs) { const b = new THREE.Box3().setFromObject(h), c = b.getCenter(new Vector3()); h.userData.home = h.position.clone(); h.userData.out = c.clone().sub(mid); const q = c.z + b.getSize(new Vector3()).length() * 0.01; if (q > far) { far = q; i.lead = h; i.local = c.clone(); } h.traverse(o => { if (o.isMesh) { o.geometry = smooth(o.geometry); i.meshes.push(o); } else if (o.isLineSegments) o.material = i.line; }); }
    }
    this.paint();
  }
  paint(mode = this.mode, hot = null) {
    this.mode = mode; const P = palette(), f = this.fade; this.hot = hot; const ink = new Color(), q = {};
    for (const i of this.m.items.values()) {
      const on = hot === i.key, p = i.kind === 'part', off = hot && !on, c = on ? P.hot : p ? P.part : P.body, dim = (off ? 0.5 : 1) * (SHELL.has(i.id) && !on ? 0.34 : 1);
      if (mode === 'holo' || i.skin) ink.copy(c); else { ink.copy(on ? P.hot : i.col).getHSL(q); ink.setHSL(q.h, q.s, P.dark ? Math.max(0.62, q.l) : Math.min(mode === 'design' ? 0.3 : 0.44, q.l)); }
      i.line.color.copy(ink); if (!i.skin) { i.holo.uniforms.c.value.copy(c); i.solid.color.copy(on ? P.hot : i.col); i.solid.emissive.copy(i.solid.color); i.solid.emissiveIntensity = on ? 0.5 : i.glow; }
      i.base = { k: (on ? 1.7 : p ? 1.45 : 1.1) * dim, l: mode === 'concept' ? (on ? 0.5 : 0) : mode === 'design' ? (i.op < 0.3 ? 0.35 : 0.55) * (off ? 0.5 : 1) : mode === 'wire' ? (on ? 1 : p ? 0.95 : 0.6) * dim : (on ? 0.95 : p ? 0.62 : 0.3) * dim, s: i.op * (off ? (i.op < 1 ? 0.5 : 1) : 1) };
      for (const o of i.meshes) { o.visible = mode !== 'wire' || !!i.skin; o.material = mode === 'holo' || i.skin ? i.holo : i.solid; }
    }
    this.setFade(f);
  }
  setFade(f) { this.fade = f; for (const i of this.m.items.values()) { const l = i.skin ? 0.45 : i.base.l; i.line.opacity = l * f; i.line.visible = l > 0; if (i.skin) continue; i.holo.uniforms.k.value = i.base.k * f; const o = i.base.s * f; if (i.solid.transparent !== o < 0.99) { i.solid.transparent = o < 0.99; i.solid.needsUpdate = true; } i.solid.opacity = o; } }
  tick(t, dt) { for (const o of this.spins) { const [a, w] = o.userData.spin; o.rotateOnAxis(AX[a], w * dt); } for (const o of this.movers) o.userData.move(o, t); for (const i of this.m.items.values()) if (!i.skin) i.holo.uniforms.t.value = t; }
  apart(v) { if (v === this.open) return; this.open = v; for (const i of this.m.items.values()) for (const h of i.objs) h.position.copy(h.userData.home).addScaledVector(h.userData.out, v * 0.75); }
  dispose() { this.root.traverse(o => o.geometry?.dispose()); for (const i of this.m.items.values()) { i.holo.dispose(); i.solid.dispose(); i.line.dispose(); } }
}

class View {
  constructor(host, label) {
    this.host = host; const c = this.canvas = document.createElement('canvas'); c.className = 'gl'; c.tabIndex = 0; c.setAttribute('role', 'img'); c.setAttribute('aria-label', label); host.prepend(c);
    this.gl = new THREE.WebGLRenderer({ canvas: c, antialias: true, alpha: true }); this.gl.setPixelRatio(Math.min(2, devicePixelRatio || 1)); this.scene = new THREE.Scene(); this.eye = new THREE.PerspectiveCamera(30, 1, 0.1, 100); this.scene.add(new THREE.HemisphereLight('#ffffff', '#b4bcc8', 1.05)); const s = new THREE.DirectionalLight('#fff', 1.75); s.position.set(-3, 6, 7); this.scene.add(s); this.room();
    this.time = 0; this.last = 0; this.seen = true; this.ro = new ResizeObserver(() => this.size()); this.ro.observe(host); this.io = new IntersectionObserver(e => { this.seen = e.at(-1).isIntersecting; if (this.seen) this.kick(); }); this.io.observe(host); this.size();
  }
  /* a room with soft lamps, so that metal and glass have something to reflect */
  room() { this.scene.environment?.dispose(); this.scene.environment = studio(this.gl, palette().dark, '#cfe0ff'); }
  size() { const w = this.w = this.canvas.clientWidth, h = this.h = this.canvas.clientHeight; if (!w || !h) return; this.gl.setSize(w, h, false); this.eye.aspect = w / h; this.fit?.(); this.eye.updateProjectionMatrix(); this.kick(); }
  kick() { if (!this.raf && this.seen && !this.dead) this.raf = requestAnimationFrame(n => { this.raf = 0; if (!this.host.isConnected) return this.dispose(); const dt = Math.min(0.05, (n - (this.last || n)) / 1000); this.last = n; if (!calm) this.time += dt; this.frame(calm ? 0 : dt); this.gl.render(this.scene, this.eye); if (this.over?.any) this.over.render(this.gl, n / 1000, this.col ||= palette()); if (!calm || this.busy) this.kick(); }); }
  dispose() { this.dead = true; cancelAnimationFrame(this.raf); this.ro.disconnect(); this.io.disconnect(); this.scene.environment?.dispose(); this.scene.traverse(o => { o.geometry?.dispose(); }); this.gl.dispose(); this.gl.forceContextLoss(); }
}
/* A light ring under the object, and the beam that carries it. */
function projector(r = 1) {
  const g = new THREE.Group(), f = floor(); f.scale.setScalar(1.9 * r); f.material.uniforms.sh.value = 0; g.add(f);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(1.25 * r, 0.75 * r, 2.3, 48, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { c: { value: new Color() }, k: { value: 1 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 c;uniform float k;varying vec2 u;void main(){gl_FragColor=vec4(c,k*.2*pow(1.-u.y,2.2));}' })); b.position.y = 1.15; g.add(b);
  const T = [1, 1.09].map((q, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(q * r, i ? 0.006 : 0.014, 8, 96), new THREE.MeshBasicMaterial({ transparent: true, opacity: i ? 0.5 : 0.95 })); m.rotation.x = Math.PI / 2; g.add(m); return m; });
  g.paint = (P, mode) => { const h = mode === 'holo', u = f.material.uniforms; u.sh.value = h ? 0 : 0.34; u.el.value.set(0.34, 0.34); b.visible = h; T.forEach((m, i) => { m.material.opacity = h ? [0.95, 0.5][i] : [0.35, 0.2][i]; }); f.material.uniforms.c.value.copy(h ? P.part : P.line); b.material.uniforms.c.value.copy(P.part); T.forEach(m => m.material.color.copy(h ? P.part : P.line)); }; return g;
}
/* The signal as a band of light that runs through the scene: a bright edge and a faint curtain below it. */
class Ribbon {
  constructor(n = 560) { this.n = n; const g = this.g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 9), 3)); const a = [], b = []; for (let i = 0; i < n - 1; i++) { const q = 3 * i; a.push(q, q + 1, q + 3, q + 1, q + 4, q + 3); b.push(q + 1, q + 2, q + 4, q + 2, q + 5, q + 4); } g.setIndex(a); const f = new THREE.BufferGeometry(); f.setAttribute('position', g.attributes.position); f.setIndex(b); const M = o => new THREE.MeshBasicMaterial({ transparent: true, opacity: o, side: THREE.DoubleSide, depthWrite: false }); this.edge = M(0.95); this.fill = M(0.13); this.o = new THREE.Group(); for (const m of [new THREE.Mesh(g, this.edge), new THREE.Mesh(f, this.fill)]) { m.frustumCulled = false; this.o.add(m); } this.y = new Float32Array(2); }
  set(x, show) { const N = Math.min(x.length, show || x.length), K = 900, y = new Float32Array(K); let m = 0, s = 0; for (let i = 0; i < N; i++) s += x[i]; s /= N; for (let k = 0; k < K; k++) { const p = k / K * (N - 1), i0 = Math.floor(p), w = Math.ceil(N / K); let a; if (w < 2) a = x[i0] + (x[i0 + 1] - x[i0]) * (p - i0) - s; else { a = 0; for (let i = i0; i < Math.min(N, i0 + w); i++) if (Math.abs(x[i] - s) > Math.abs(a)) a = x[i] - s; } y[k] = a; m = Math.max(m, Math.abs(a)); } this.y = y.map((v, k) => v / (m || 1) * Math.min(1, k / 22, (K - 1 - k) / 22)); }
  paint(P) { this.fill.color.copy(P.sig); this.edge.color.copy(P.sig); }
  run(t, at, thick = 0.022) { const p = this.g.attributes.position, K = this.y.length, n = this.n; for (let i = 0; i < n; i++) { const u = i / (n - 1), q = ((u * 640 - t * 70) % K + K) % K, j = Math.floor(q), e = Math.min(1, 7 * u, 7 * (1 - u)), v = (this.y[j] + (this.y[(j + 1) % K] - this.y[j]) * (q - j)) * e, a = at(u, v), b = at(u, -1.1); p.setXYZ(3 * i, a[0], a[1] + thick, a[2]); p.setXYZ(3 * i + 1, a[0], a[1] - thick, a[2]); p.setXYZ(3 * i + 2, b[0], b[1], b[2]); } p.needsUpdate = true; }
}

export class Stage extends View {
  constructor(host, id, name, opt = {}) {
    super(host, `3D hologram: ${name}`); this.opt = opt; this.id = id; this.rig = new THREE.Group(); this.turn = new THREE.Group(); this.rig.add(this.turn); this.scene.add(this.rig); this.base = projector(); this.base.position.y = -1.08; this.rig.add(this.base); this.ribbon = new Ribbon(); this.rig.add(this.ribbon.o); this.yaw = 0.5; this.pitch = 0.16; this.zoom = 1; this.spin = !calm; this.vy = 0; this.openTo = 0; this.names = true; this.view = 'object';
    this.tags = document.createElement('div'); this.tags.className = 'tags'; this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); this.tags.append(this.svg); host.append(this.tags); this.model = new Model(id, kept(), 0.6); this.turn.add(this.model.root); this.label(); this.paint(); this.pointer(); this.grow = calm ? 1 : 0; this.fit();
  }
  /* what hands, eyes and voice may do with this view */
  get steer() {
    const s = this; return this.hand ||= { get W() { return s.w; }, get H() { return s.h; }, kick: () => s.kick(), get over() { return s.over; }, set over(v) { s.over = v; s.kick(); }, set busy(v) { s.held = v; }, get busy() { return s.held; }, set v(a) { s.vy = a[0]; }, leanTo: [0, 0],
      turn(x, y = 0, z = 0) { s.yaw += x; s.pitch = Math.min(1.2, Math.max(-0.35, s.pitch + y)); s.tilt = (s.tilt || 0) + z; s.kick(); }, zoom(f) { s.zoom = Math.min(2.4, Math.max(0.6, s.zoom * f)); s.kick(); },
      aim(x, y) { let best = null, d = 130; if (x !== null) for (const q of s.lab) { const e = Math.hypot(q.px - x * s.w, q.py - y * s.h); if (e < d) { d = e; best = q.i.key; } } if (best !== s.model.hot) s.mark(best); } };
  }
  fit() { if (!this.rig) return; const a = this.w / this.h, d = a < 1 ? 5.6 / Math.max(0.62, a) : 5.6; this.dist = d; }
  paint() { const P = this.col = palette(); this.tint(); this.model.paint(); this.land?.paint(); this.base.paint(P, this.model.mode); this.ribbon.paint(P); this.kick(); }
  mode(m) { keep(m); this.model.paint(m); this.land?.paint(m); this.base.paint(palette(), m); this.kick(); }
  signal(x, show) { this.ribbon.set(x, show); this.kick(); }
  /* grid[time][frequency] with values 0..1 becomes mountains of light */
  landscape(grid) { const open = this.view === 'land'; if (this.land) { this.turn.remove(this.land.root); this.land.dispose(); } const W = grid.length, H = grid[0].length; this.land = new Model(m => { const pt = (u, v) => { const a = u * (W - 1), b = v * (H - 1), i = Math.min(W - 2, Math.floor(a)), j = Math.min(H - 2, Math.floor(b)), f = a - i, g = b - j, q = (1 - f) * ((1 - g) * grid[i][j] + g * grid[i][j + 1]) + f * ((1 - g) * grid[i + 1][j] + g * grid[i + 1][j + 1]); return [(u - 0.5) * 3, q * 0.8, (v - 0.5) * 2.1]; }; m.p('Signal', surf(pt, W - 1, H - 1, { lu: 2, lv: 400 })); }, this.model.mode, 0.56); this.land.root.position.y = 0.06; const R = this.relief ||= relief(); this.tint(); for (const i of this.land.m.items.values()) { i.holo.dispose(); i.holo = R; i.solid = R; i.skin = true; } this.land.paint(); this.land.root.visible = open; this.turn.add(this.land.root); this.kick(); }
  tint() { const P = palette(), u = this.relief?.uniforms; if (u) { u.a.value.copy(P.low); u.b.value.copy(P.mid); u.c.value.copy(P.hot); } }
  show(v) { this.view = v; this.model.root.visible = v === 'object'; this.ribbon.o.visible = v === 'object'; if (this.land) this.land.root.visible = v === 'land'; this.tags.hidden = v !== 'object'; this.grow = calm ? 1 : 0; if (v === 'land') { this.yaw = -0.4; this.pitch = 0.46; } else this.pitch = 0.16; this.kick(); }
  label() { this.lab = [...this.model.m.items.values()].slice(0, 9).map(i => { const e = document.createElement('button'); e.type = 'button'; e.textContent = i.id; e.className = i.kind; e.addEventListener('pointerenter', () => this.mark(i.key)); e.addEventListener('pointerleave', () => this.mark(null)); e.addEventListener('focus', () => this.mark(i.key)); e.addEventListener('blur', () => this.mark(null)); const l = document.createElementNS('http://www.w3.org/2000/svg', 'path'); this.svg.append(l); this.tags.append(e); return { i, e, l, side: 0, y: 0 }; }); }
  mark(k) { this.model.paint(this.model.mode, k); for (const q of this.lab) q.e.classList.toggle('on', q.i.key === k); this.kick(); }
  place() {
    const v = new Vector3(), on = this.names && this.w > 620 && this.view === 'object'; this.tags.classList.toggle('off', !on); if (!on) return;
    for (const q of this.lab) { v.copy(q.i.local); q.i.lead.updateWorldMatrix(true, false); v.sub(q.i.lead.userData.home).applyMatrix4(q.i.lead.matrixWorld).project(this.eye); q.px = (v.x + 1) / 2 * this.w; q.py = (1 - v.y) / 2 * this.h; if (!q.side) q.side = q.px < this.w / 2 ? -1 : 1; else if (q.side < 0 && q.px > this.w / 2 + 50) q.side = 1; else if (q.side > 0 && q.px < this.w / 2 - 50) q.side = -1; }
    const top = this.opt.top || 120, low = this.h - (this.opt.low || 120);
    for (const s of [-1, 1]) { const L = this.lab.filter(q => q.side === s).sort((a, b) => a.py - b.py); let y = top; L.forEach((q, k) => { q.ty = Math.max(y, Math.min(low - (L.length - 1 - k) * 32, q.py)); y = q.ty + 32; if (!q.y) q.y = q.ty; else if (!this.model.hot) { const e = q.ty - q.y; if (Math.abs(e) > 16) q.move = true; if (q.move) { q.y += e * 0.14; if (Math.abs(e) < 0.6) q.move = false; } } const w = q.e.offsetWidth, x = s < 0 ? 22 : this.w - 22 - w; q.e.style.transform = `translate(${x}px,${q.y - 14}px)`; const a = s < 0 ? x + w + 6 : x - 6; q.l.setAttribute('d', `M${a} ${q.y}H${a - s * 20}L${q.px.toFixed(1)} ${q.py.toFixed(1)}`); }); }
  }
  pointer() {
    const c = this.canvas, T = new Map(); let pinch = 0;
    c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); T.set(e.pointerId, [e.clientX, e.clientY]); this.held = true; this.opt.grab?.(); });
    c.addEventListener('pointermove', e => { const p = T.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; T.set(e.pointerId, [e.clientX, e.clientY]); if (T.size === 2) { const [a, b] = [...T.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) this.zoom = Math.min(2.4, Math.max(0.6, this.zoom * d / pinch)); pinch = d; } else { this.yaw += dx * 0.008; this.vy = dx * 0.008 * 30; if (e.pointerType === 'mouse') this.pitch = Math.min(1.2, Math.max(-0.35, this.pitch + dy * 0.006)); } this.kick(); });
    const up = e => { T.delete(e.pointerId); pinch = 0; if (!T.size) this.held = false; }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    c.addEventListener('wheel', e => { if (!e.ctrlKey && document.activeElement !== c) return; e.preventDefault(); this.zoom = Math.min(2.4, Math.max(0.6, this.zoom * Math.exp(-e.deltaY * 0.0014))); this.kick(); }, { passive: false });
    c.addEventListener('keydown', e => { const k = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[e.key]; if (k) { this.yaw += k[0]; this.pitch = Math.min(1.2, Math.max(-0.35, this.pitch + k[1])); } else if (e.key === '+' || e.key === '=') this.zoom = Math.min(2.4, this.zoom * 1.12); else if (e.key === '-') this.zoom = Math.max(0.6, this.zoom / 1.12); else return; e.preventDefault(); this.kick(); });
  }
  reset() { this.yaw = 0.5; this.pitch = 0.16; this.zoom = 1; this.openTo = 0; this.tilt = 0; this.kick(); }
  frame(dt) {
    const k = calm ? 1 : Math.min(1, dt * 5); if (!this.held) { this.yaw += this.vy * dt; this.vy *= Math.exp(-3 * dt); if (this.spin && this.view === 'object') this.yaw += 0.22 * dt; } this.grow += (1 - this.grow) * Math.min(1, dt * 3.5); const o = this.model.open + (this.openTo - this.model.open) * k; this.model.apart(Math.abs(o - this.openTo) < 0.002 ? this.openTo : o);
    this.turn.rotation.y = this.yaw; this.turn.rotation.z = this.tilt || 0; const L = this.hand?.leanTo || [0, 0]; this.lean ||= [0, 0]; this.lean = this.lean.map((v, i) => v + (L[i] - v) * Math.min(1, dt * 6)); this.turn.scale.set(1, 0.02 + 0.98 * this.grow, 1); const d = this.dist / this.zoom * (1 + 0.3 * this.model.open); this.eye.position.set(this.lean[0] * 2.2, Math.sin(this.pitch) * d - this.lean[1] * 1.6, Math.cos(this.pitch) * d); this.eye.lookAt(0, this.w < 620 ? -0.42 : -0.06, 0);
    (this.view === 'land' ? this.land : this.model)?.tick(this.time, dt); const W = 2.1 * Math.max(0.8, this.w / this.h); if (this.view === 'object') this.ribbon.run(this.time, (u, v) => [(u - 0.5) * 2 * W, -0.84 + 0.25 * v, -1.5]); this.scene.updateMatrixWorld(); this.eye.updateMatrixWorld(); this.place();
  }
}

/* All fields stand on a ring. `pos` is the place on the dial, 0 to n − 1. */
export class Ring extends View {
  constructor(host, ids, opt) {
    super(host, 'A ring of holograms, one for each field. Use the dial below to turn it.'); this.ids = ids; this.opt = opt; this.n = ids.length; this.pos = this.to = opt.start; this.step = 0.3; this.R = 7.4; this.items = ids.map(() => null); this.mode0 = kept(); this.ring = new THREE.Group(); this.scene.add(this.ring); this.floor = floor(); this.floor.material.uniforms.sh.value = 0; this.floor.scale.setScalar(11); this.floor.position.y = -1.1; this.scene.add(this.floor); this.base = projector(1.05); this.base.position.set(0, -1.09, this.R); this.scene.add(this.base); this.ribbon = new Ribbon(700); this.scene.add(this.ribbon.o); this.drift = !calm; this.paint(); this.pointer(); this.fit();
  }
  get steer() {
    const s = this; return this.hand ||= { get W() { return s.w; }, get H() { return s.h; }, kick: () => s.kick(), get over() { return s.over; }, set over(v) { s.over = v; s.kick(); }, set busy(v) { if (s.held && !v) s.go(Math.round(s.to)); s.held = v; if (v) s.drift = false; }, get busy() { return s.held; }, set v(a) { /* the ring has no swing */ }, leanTo: [0, 0],
      turn(x) { s.drift = false; s.to = Math.min(s.n - 1, Math.max(0, s.to - x * 0.9)); s.opt.turn?.(s.to, Math.abs(x) * 60); s.kick(); }, zoom() { /* nothing to enlarge here */ },
      aim(x, y) { const k = x === null ? null : s.pick({ offsetX: x * s.w, offsetY: y * s.h }); if (k !== s.aimed) { s.aimed = k; s.since = performance.now(); } else if (k !== null && performance.now() - s.since > 700 && k !== Math.round(s.to)) s.go(k); } };
  }
  fit() { if (!this.ring) return; const wide = this.w > 900; this.shift = wide ? 0.17 : 0; this.eye.setViewOffset(this.w, this.h, -this.shift * this.w, wide ? -this.h * 0.0 : 0, this.w, this.h); this.cam = wide ? 7.6 : 6.9; }
  paint() { const P = this.col = palette(); this.items.forEach(m => m?.paint()); this.base.paint(P, this.mode0); this.floor.material.uniforms.c.value.copy(this.mode0 === 'holo' ? P.body : P.line); this.ribbon.paint(P); this.kick(); }
  signal(x, show) { this.ribbon.set(x, show); }
  mode(m) { keep(this.mode0 = m); this.items.forEach(q => q?.paint(m)); this.paint(); }
  pointer() {
    const c = this.canvas; let x0 = null, moved = 0; c.addEventListener('pointerdown', e => { x0 = e.clientX; moved = 0; c.setPointerCapture(e.pointerId); this.drift = false; });
    c.addEventListener('pointermove', e => { if (x0 === null) { c.style.cursor = this.pick(e) === null ? 'grab' : 'pointer'; return; } const d = e.clientX - x0; x0 = e.clientX; moved += Math.abs(d); this.to = Math.min(this.n - 1, Math.max(0, this.to - d / Math.min(330, this.w * 0.45))); this.opt.turn?.(this.to, Math.abs(d)); this.kick(); });
    c.addEventListener('pointerup', e => { x0 = null; if (moved < 6) { const k = this.pick(e); if (k !== null) { if (k === Math.round(this.to)) this.opt.open(k); else this.go(k); } } else this.go(Math.round(this.to)); }); c.addEventListener('pointercancel', () => { x0 = null; this.go(Math.round(this.to)); });
    c.addEventListener('keydown', e => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k) { e.preventDefault(); this.drift = false; this.go(Math.round(this.to) + k); } else if (e.key === 'Enter') this.opt.open(Math.round(this.to)); });
  }
  pick(e) { let best = null, d = 1e9; for (const k of this.near || []) { const m = this.items[k]; if (!m) continue; const s = m.root.scale.x * 0.2 * this.h; const q = Math.hypot(e.offsetX - m.px, e.offsetY - m.py); if (q < Math.max(38, s) && q < d) { d = q; best = k; } } return best; }
  go(k) { this.to = Math.min(this.n - 1, Math.max(0, k)); this.opt.turn?.(this.to, 0); this.kick(); }
  frame(dt) {
    if (this.drift && this.opt.drift) { this.wait = (this.wait || 0) + dt; if (this.wait > 4.5) { this.wait = 0; this.go((Math.round(this.to) + 1) % this.n); } }
    this.pos += (this.to - this.pos) * (calm ? 1 : Math.min(1, dt * 6)); const a0 = this.pos * this.step, mid = Math.round(this.pos); this.near = []; const v = new Vector3();
    this.items.forEach((m, k) => { const d = Math.abs(k - this.pos); if (d > 6.5) { if (m) { m.root.visible = false; if (d > 11) { this.ring.remove(m.root); m.dispose(); this.items[k] = null; } } return; } this.near.push(k); });
    const need = this.near.filter(k => !this.items[k]).sort((a, b) => Math.abs(a - this.pos) - Math.abs(b - this.pos)); for (const k of need.slice(0, this.ready ? 1 : 3)) { const m = this.items[k] = new Model(this.ids[k], this.mode0); m.born = this.ready ? 0 : 0.3; this.ring.add(m.root); } this.ready = true;
    for (const k of this.near) { const m = this.items[k]; if (!m) continue; m.born = calm ? 1 : Math.min(1, m.born + dt * 1.8); m.root.visible = true; const a = k * this.step - a0, f = Math.max(0, 1 - Math.abs(k - this.pos)), s = (0.56 + 0.44 * f * f * (3 - 2 * f)) * (0.3 + 0.7 * m.born); m.root.position.set(this.R * Math.sin(a) * (1 + 0.06 * (1 - f)), -1.08 + 1.08 * s - 0.0, this.R * Math.cos(a)); m.root.scale.setScalar(s); m.root.rotation.y = 0.35 + this.time * 0.22 + k;  m.tick(this.time, dt); v.copy(m.root.position).project(this.eye); m.px = (v.x + 1) / 2 * this.w; m.py = (1 - v.y) / 2 * this.h; const e = this.w > 900 ? Math.min(1, Math.max(0, (m.px / this.w - 0.33) / 0.08)) : 1; m.setFade(Math.max(0.14, 1 - 0.11 * Math.abs(k - this.pos)) * m.born * (0.0 + e)); m.root.visible = e > 0; }
    const far = this.cam * (this.w / this.h < 0.9 ? 1.05 : 1); this.eye.position.set(0, 1.15, this.R + far); this.eye.lookAt(0, this.w > 900 ? -0.1 : 0.34, this.R);
    this.ribbon.run(this.time, (u, q) => { const a = (u - 0.5) * 2.2; return [(this.R + 1.3) * Math.sin(a), -0.86 + 0.24 * q, (this.R + 1.3) * Math.cos(a)]; }); if (mid !== this.mid) { this.mid = mid; this.opt.tuned(mid); } this.busy = Math.abs(this.to - this.pos) > 0.002 || need.length > 0;
  }
}
