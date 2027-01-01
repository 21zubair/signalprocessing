// One hologram for each field. Shapes come from kit.js; x runs to the right, y is up. s = body, p = the part that senses or carries the signal.
// userData.move(o, t) moves a shape with the time t in seconds.
import { THREE, TAU, surf, lathe, cyl, pipe, ball, torus, disc, body, at, rot, arr, box, tube, rod, plate, wing, hull, wheel } from './kit.js';
const { sin, cos, abs, max, min, PI, sqrt, hypot, exp } = Math;
export const mv = (o, f) => { const g = at(o); g.userData.move = f; return g; }, B = (r, k = 6) => ball(r, { n: k, seg: k * 2, lu: k / 2 | 0 || 1, lv: k / 2 | 0 || 1 });
export const sc = (o, x, y = x, z = x) => { const g = at(o); g.scale.set(x, y, z); return g; }, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
/* rings that run outward from a source along an axis */
export const waves = (a, n, r0, r1, x0, x1, w = .5) => arr(n, i => { const g = mv(torus(a, 1, .008, { n: 40, lu: 40 }), (o, t) => { const u = ((still ? 0 : t * w) + i / n) % 1, r = r0 + (r1 - r0) * u; o.scale.setScalar(r); o.position[a] = x0 + (x1 - x0) * u; o.visible = u < .94; }); return g; });
export const lattice = (h, w0, w1, n = 7) => { const P = (i, k) => { const u = i / n, w = w0 + (w1 - w0) * u, a = k * PI / 2 + PI / 4; return [w * cos(a), h * u, w * sin(a)]; }; return arr(n, i => arr(4, k => [rod(P(i, k), P(i + 1, k), .018), rod(P(i, k), P(i + 1, (k + 1) % 4), .01), rod(P(i + 1, k), P(i + 1, (k + 1) % 4), .01)])); };
export const seeded = s => () => { s = s * 16807 % 2147483647; return s / 2147483647; };
const folds = (x, y, z) => .5 * sin(7 * x + 3 * sin(4 * y)) * cos(6 * z + 2 * sin(5 * x)) + .5 * sin(8 * y + 3 * sin(4 * z) + 1);

export const models = {
  climate(m) {
    m.s('Earth', rot(ball(1, { n: 16, seg: 32, lu: 2, lv: 2 }), 'y', .15)); const r = seeded(7);
    m.s('Land', rot(arr(5, i => { const a = i * 1.3, b = [.5, -.2, .1, .6, -.5][i], k = [.5, .42, .55, .35, .3][i]; return surf((u, v) => { const w = v * TAU, q = k * u * (1 + .22 * sin(3 * w + i) + .12 * sin(5 * w)), la = b + q * sin(w), lo = a + q * cos(w) / cos(b); return [1.015 * cos(la) * cos(lo), 1.015 * sin(la), 1.015 * cos(la) * sin(lo)]; }, 5, 28, { cv: true, lv: 2 }); }), 'y', .15));
    m.p('Air', [1.18, 1.3].map(q => ball(q, { n: 8, seg: 16, lu: 4, lv: 8 }))); m.p('Carbon dioxide', rot(arr(14, i => { const a = r() * TAU, b = (r() - .5) * 2.2, R = 1.24; return at([B(.05, 4), at(B(.035, 4), .08), at(B(.035, 4), -.08)], R * cos(b) * cos(a), R * sin(b), R * cos(b) * sin(a), r() * 3, r() * 3, r() * 3); }), 'y', -.3));
  },
  tide(m) {
    m.s('Sea', surf((u, v) => { const x = (u - .5) * 4, z = (v - .5) * 2.6; return [x, .1 * sin(2.6 * x + z) + .05 * sin(5 * z), z]; }, 30, 18, { lu: 2, lv: 2 }));
    m.p('Tide gauge', mv([cyl('y', .34, -.15, .15, { seg: 24, lines: 8 }), lattice(.95, .24, .1, 4).map(o => at(o, 0, .15)), at(B(.1), 0, 1.18), cyl('y', .05, -.7, -.15, { seg: 8, lines: 4 })], (o, t) => { o.position.y = .1 + .16 * sin(t * .9); o.rotation.z = .07 * sin(t * 1.3); }));
    m.s('Moon', mv(ball(.3, { n: 10, seg: 20, lu: 2, lv: 2 }), (o, t) => o.position.set(1.9 * cos(t * .25 + .6), 1.75, 1.1 * sin(t * .25 + .6)))); m.s('Mooring', rod([0, -.7, 0], [.3, -1.3, 0], .015));
  },
  exo(m) {
    m.s('Star', rot(ball(.72, { n: 14, seg: 28, lu: 2, lv: 2 }), 'y', .2)); m.s('Corona', arr(3, i => mv(torus('z', .86 + .1 * i, .006, { n: 48, lu: 48 }), (o, t) => o.scale.setScalar(1 + .03 * sin(t * 1.5 + i)))));
    m.s('Orbit', torus('y', 1.5, .006, { n: 72, lu: 72 })); m.p('Planet', rot([at(B(.15, 10), 1.5), at(torus('y', .24, .006, { n: 32, lu: 32 }), 1.5, 0, 0, .3)], 'y', .8));
    m.p('Telescope', at([cyl('x', .14, 0, .55, { open: 1, seg: 20, lines: 10 }), box(.2, .22, .22, .62), [-1, 1].map(s => box(.28, .01, .5, .62, 0, s * .42, .1))], -2.7, -.1, .2, 0, PI, 0));
  },
  gw(m) {
    const f = (x, z) => { const r = hypot(x, z), a = Math.atan2(z, x); return -.3 / (hypot(x - .42, z) + .22) - .3 / (hypot(x + .42, z) + .22) + .13 * cos(2 * a + 5.5 * r) * min(1, r * .8) * exp(-.25 * r) * 1.6; };
    m.p('Spacetime', rot(surf((u, v) => { const r = .05 + 2.1 * u, a = v * TAU; return [r * cos(a), f(r * cos(a), r * sin(a)), r * sin(a)]; }, 30, 56, { lu: 2, lv: 2, cv: true }), 'y', 1.1)); m.s('Black holes', rot([at(ball(.19, { n: 10, seg: 20, lu: 2, lv: 2 }), .42, -.42), at(ball(.16, { n: 10, seg: 20, lu: 2, lv: 2 }), -.42, -.42)], 'y', 1.1));
  },
  seis(m) {
    const layer = (y0, y1, k) => surf((u, v) => { const x = (u - .5) * 3.2, t = v * 4, i = Math.floor(min(3.999, t)), q = [[0, 1], [1, 1], [1, 0], [0, 0], [0, 1]], a = q[i], b = q[i + 1], f = t - i, Y = a[0] + (b[0] - a[0]) * f, Z = a[1] + (b[1] - a[1]) * f; return [x, y0 + (y1 - y0) * (1 - Y) + .05 * sin(2.4 * x + k), (Z - .5) * 1.7]; }, 16, 12, { lu: 2, lv: 3 });
    m.s('Rock layers', layer(-.35, 0, 0), layer(-.8, -.4, 1), layer(-1.3, -.85, 2)); m.s('Fault', surf((u, v) => [.25 + .5 * u, -1.3 + 1.3 * u, (v - .5) * 1.72], 6, 6));
    m.s('Focus', at(B(.09), .42, -.95)); m.p('Waves', arr(4, i => mv(at(ball(1, { n: 8, seg: 16, lu: 2, lv: 4 }), 0), (o, t) => { const u = ((still ? .3 : t * .28) + i / 4) % 1; o.scale.setScalar(.08 + 1.25 * u); o.position.set(.42, -.95, 0); o.visible = u < .9; })));
    m.p('Seismometer', at([cyl('y', .12, 0, .22, { seg: 16, lines: 8 }), rod([0, .22, 0], [0, .6, 0], .012), at(B(.04, 4), 0, .62)], -1.1, .02)); m.s('House', at([box(.34, .26, .3, 0, .13), plate([[-.22, .26], [.22, .26], [0, .48]], .34)], .95, .02, .2));
  },
  ecg(m) {
    const beat = o => mv(o, (g, t) => { const u = (t * 1.2) % 1, k = 1 + .07 * exp(-(((u - .12) / .06) ** 2)) - .03 * exp(-(((u - .34) / .1) ** 2)); g.scale.setScalar(k); });
    const S = surf((u, v) => { const a = u * PI, b = v * TAU, x = .82 * sin(a) * cos(b), z = .66 * sin(a) * sin(b), y = -cos(a); const dip = .34 * exp(-(x * x + z * z) / .09) * (y > 0 ? 1 : 0), pin = y < 0 ? 1 + .55 * y * abs(y) : 1; return [x * pin + .16 * (y < 0 ? -y * y * .9 + .0 : 0) * -1, y * (y < 0 ? 1.15 : .8) - dip, z * pin]; }, 22, 36, { lu: 2, lv: 2, cv: true });
    m.s('Ventricles', beat(S)); m.s('Aorta', beat(tube([[.05, .45, 0], [.05, 1, 0], [.3, 1.32, -.05], [.68, 1.18, -.15], [.74, .8, -.25]], .15, { n: 20, lines: 8 }))); m.s('Pulmonary artery', beat(tube([[-.14, .42, .22], [-.16, .85, .25], [-.48, 1.1, .05], [-.85, 1.05, -.1]], .13, { n: 16, lines: 8 }))); m.s('Vena cava', beat(cyl('y', .12, .35, 1.3, { open: 1, seg: 16, lines: 8 })).translateX(-.42).translateZ(-.25));
    m.p('Sinus node', at(B(.08), -.44, .5, .3)); m.p('Conduction paths', beat([tube([[-.4, .48, .3], [-.1, .1, .5], [0, -.3, .62], [.1, -.75, .42]], .018, { n: 16 }), tube([[-.1, .1, .5], [-.35, -.2, .55], [-.25, -.6, .45]], .014, { n: 12 }), tube([[0, -.3, .62], [.4, -.1, .55], [.5, .15, .42]], .014, { n: 12 })]));
    m.p('Electrodes', [[-1.25, .9], [1.25, .9], [-1.1, -1], [1.1, -1]].map(([x, y]) => at([cyl('z', .13, 0, .04, { seg: 16, lines: 8 }), cyl('z', .05, .04, .1, { seg: 10, lines: 5 })], x, y, .4)));
  },
  ppg(m) {
    m.s('Finger', body([[-1.3, 0, .36, .34], [-.6, .02, .37, .35], [0, 0, .35, .33], [.5, -.01, .33, .31], [.85, -.03, .24, .21], [1, -.05, .03, .03]], { smooth: 6, lines: 16 })); m.s('Nail', surf((u, v) => [.45 + .4 * u, .3 - .1 * u * u - .1 * (2 * v - 1) ** 2, (v - .5) * .36], 6, 6));
    m.s('Clip', box(1, .12, .8, .4, .52, 0, .2), box(1, .12, .8, .4, -.52, 0, .2), cyl('z', .1, -.4, .4, { seg: 12, lines: 6 }).translateX(-.2)); m.p('Red and infrared light', at([B(.06), cyl('y', .09, .08, .12, { seg: 12, lines: 6 })], .5, .42), arr(5, i => mv(torus('y', .1 + .02 * i, .006, { n: 24, lu: 24 }), (o, t) => { const u = ((still ? 0 : t * .8) + i / 5) % 1; o.position.set(.5, .4 - .8 * u, 0); })));
    m.p('Light sensor', box(.24, .05, .24, .5, -.44, 0, .08)); m.p('Artery', mv(tube([[-1.3, -.1, .1], [-.5, -.06, .12], [.2, -.1, .08], [.8, -.06, 0]], .05, { n: 20, lines: 6 }), (o, t) => o.scale.set(1, 1 + .35 * max(0, sin(t * 7)) ** 3, 1)));
  },
  eeg(m) {
    const H = s => surf((u, v) => { const a = u * PI, b = v * TAU, x = cos(a), y = sin(a) * cos(b), z = sin(a) * sin(b), k = 1 + .075 * folds(x * 1.1, y, z * s + 3 * s); let Z = .46 * z * k; if (Z * s < -.3) Z = -.3 * s; return [1.02 * x * k, .72 * y * k * (y < 0 ? .72 : 1), s * .4 + Z]; }, 40, 48, { lu: 2, lv: 2, cv: true });
    m.s('Left half', H(1)); m.s('Right half', H(-1)); m.s('Cerebellum', at(sc(ball(.36, { n: 14, seg: 20, lu: 1, lv: 5 }), 1, .7, 1.3), .72, -.55)); m.s('Brain stem', tube([[.35, -.4, 0], [.42, -.8, 0], [.5, -1.15, 0]], .12, { n: 10, lines: 8 }));
    const E = arr(3, i => arr(6, k => { const a = .35 + i * .42, b = k / 6 * TAU + i * .5; return [1.12 * sin(a) * cos(b), .92 * cos(a), 1.02 * sin(a) * sin(b)]; }).map((_, q, L) => q % 3 ? null : [L[q], L[q + 1], L[q + 2]])).filter(Boolean);
    m.p('Electrodes', E.map(p => at([B(.055, 4), torus('y', .085, .008, { n: 16, lu: 16 })], ...p))); m.s('Cables', E.filter((_, i) => i % 2).map(p => tube([p, [p[0] * .7 + .3, 1.15, p[2] * .5], [1.1, 1.3, 0]], .006, { n: 8, lines: 2 })));
  },
  emg(m) {
    m.s('Bones', tube([[-1.6, .05, .05], [0, 0, .07], [1.5, 0, .05]], .09, { n: 12, lines: 6 }), tube([[-1.6, -.05, -.16], [0, -.1, -.14], [1.5, -.04, -.08]], .07, { n: 12, lines: 6 }));
    const M = (y, z, r, L, p) => mv(body([[-L, 0, .03, .03], [-L * .6, 0, r * .8, r * .8], [0, 0, r, r], [L * .6, 0, r * .55, r * .55], [L, 0, .03, .03]], { smooth: 5, lines: 16 }).translateY(y).translateZ(z), (o, t) => { const k = 1 + .2 * max(0, sin(t * .9 + p)) ** 2; o.scale.set(1 / sqrt(k), k, k); });
    m.p('Muscles', M(.28, .1, .25, 1.25, 0), M(-.3, 0, .24, 1.15, 2.6), M(.05, -.34, .2, 1.1, .8)); m.p('Electrodes', [-.28, 0, .28].map(x => at([cyl('y', .09, 0, .03, { seg: 14, lines: 7 }), tube([[0, .03, 0], [.1, .35, .1], [.5 - x, .6, .2]], .008, { n: 8, lines: 2 })], x, .56, .1))); m.s('Skin', body([[-1.5, 0, .58, .6], [-.5, 0, .64, .66], [.6, 0, .48, .48], [1.45, 0, .3, .3]], { smooth: 5, lines: 8 }));
  },
  spike(m) {
    const r = seeded(21), D = []; const grow = (p, d, L, w, k) => { const q = p.map((v, i) => v + d[i] * L); D.push(tube([p, p.map((v, i) => (v + q[i]) / 2 + (r() - .5) * .12), q], w, { n: 6, lines: 3 })); if (k) for (let i = 0; i < 2; i++) { const e = d.map(v => v + (r() - .5) * 1.1), h = hypot(...e); grow(q, e.map(v => v / h), L * .72, w * .62, k - 1); } };
    for (let i = 0; i < 6; i++) { const a = PI * .45 + i / 6 * PI * 1.25, z = (r() - .5) * 1.2, d = [cos(a), sin(a), z], h = hypot(...d); grow(d.map(v => v / h * .28 - 0), d.map(v => v / h), .42, .045, 2); }
    m.s('Dendrites', D.map(o => at(o, -.9))); m.s('Cell body', at(sc(ball(.33, { n: 12, seg: 20, lu: 2, lv: 2 }), 1.05, .9, .9), -.9), at(B(.13), -.9)); const P = u => [-.6 + 2.5 * u, -.12 * sin(u * 4), .1 * sin(u * 5)];
    m.s('Axon', tube(arr(7, i => [P(i / 6)]), .03, { n: 24, lines: 4 })); m.s('Insulating sheath', arr(6, i => tube([P((i + .12) / 6), P((i + .5) / 6), P((i + .88) / 6)], .085, { n: 6, lines: 8 })));
    m.p('Travelling spike', mv(torus('x', .17, .025, { n: 24, lu: 3 }), (o, t) => { const u = still ? .4 : (t * .55) % 1; o.position.set(...P(u)); o.scale.setScalar(1 + .3 * sin(u * PI)); })); m.p('Electrode', at(lathe('y', [[0, .005], [.5, .05], [1.3, .09], [1.5, .09]], { seg: 16, lines: 8 }), -.5, .28, .3, 0, 0, -.35));
  },
  speech(m) {
    m.s('Stand', cyl('y', .5, -1.45, -1.38, { lines: 16 }), rod([0, -1.38, 0], [0, -.55, 0], .035)); m.s('Microphone body', at([lathe('y', [[-.9, .1], [-.2, .2], [0, .28], [.06, .28]], { smooth: 3, lines: 12 }), torus('y', .3, .03, { n: 32, lu: 4 })], 0, .25, 0, 0, 0, -.35));
    m.p('Grille', at(sc(ball(.36, { n: 14, seg: 28, lu: 1, lv: 1 }), 1, 1.1, 1), .17, .68, 0, 0, 0, -.35)); m.p('Membrane', at(mv(disc('y', .24, 0, { lines: 12 }), (o, t) => { o.position.y = .03 * sin(t * 14); }), .14, .6, 0, 0, 0, -.35)); m.p('Sound waves', at(waves('x', 6, .9, .2, 1.9, .5, .45), 0, .8));
  },
  music(m) {
    const P = []; for (let i = 0; i < 56; i++) { const t = i / 56 * TAU, x = -.55 + .98 * cos(t), c = cos(t); P.push([x, sin(t) * (.5 + .13 * -c - .2 * exp(-(((c - .12) / .32) ** 2)))]); }
    m.s('Body', plate(P, .3)); m.s('Sound hole', at([torus('z', .2, .012, { n: 32, lu: 2 }), torus('z', .25, .006, { n: 32, lu: 32 })], -.3, 0, .155)); m.s('Neck', box(1.5, .17, .08, 1.1, 0, .14), arr(11, i => box(.012, .17, .03, .5 + 1.25 * (1 - .87 ** i) * 1.1, 0, .2))); m.s('Head', plate([[1.85, -.09], [2.3, -.15], [2.36, 0], [2.3, .15], [1.85, .09]], .06, .12), arr(6, i => at(cyl('y', .035, -.05, .05, { seg: 8, lines: 4 }), 1.95 + .14 * (i % 3), i < 3 ? .2 : -.2, .12))); m.s('Bridge', box(.07, .42, .05, -.95, 0, .18));
    m.p('Strings', arr(6, i => mv(tube(arr(9, k => [[-.95 + 2.82 * k / 8, 0, .025 * sin(k / 8 * PI)]]), .005, { n: 16, lines: 2 }), (o, t) => { o.position.set(0, -.065 + .026 * i, .2); o.scale.z = 1.6 * sin(t * (11 + 3 * i)) * exp(-((t * .6 + i * .07) % 1) * 2.4); }))); m.p('Sound waves', at(waves('z', 4, .22, .95, .2, 1.2, .4), -.3));
  },
  sonar(m) {
    m.s('Ship', at(hull(1.5, .36, .24, { n: 16 }), -1.5, .75, 0), at([box(.26, .2, .22, 0, .1), box(.06, .22, .06, .1, .3)], -.35, 1)); m.s('Sea surface', surf((u, v) => [(u - .5) * 4, .84 + .03 * sin(u * 22 + v * 6), (v - .5) * 1.8], 24, 10, { lu: 3, lv: 2 }));
    m.p('Sound beam', at(waves('y', 6, .06, .62, -.02, -1.75, .32), -.8, .72)); m.s('Sea floor', surf((u, v) => { const x = (u - .5) * 4, z = (v - .5) * 1.8; return [x, -1.15 + .12 * sin(2 * x) + .07 * sin(5 * z + x), z]; }, 20, 10));
    const W = body([[-1, 0, .02, .02], [-.85, .0, .2, .18], [-.45, .02, .3, .3], [.1, .03, .27, .28], [.6, .05, .13, .14], [1, .1, .04, .05]], { smooth: 6, lines: 16 }), t = s => wing([1, .1, 0], [1.25, .14, s * .42], .2, .06, { tc: .12 });
    m.p('Whale', at(mv([W, t(1), t(-1), [1, -1].map(s => wing([-.5, -.12, s * .22], [-.15, -.42, s * .6], .22, .08)), wing([.35, .26, 0], [.55, .42, 0], .16, .05)], (o, q) => { o.position.y = .05 * sin(q * .8); o.rotation.z = .05 * sin(q * .8 + 1); }), .75, -.25, .1));
  },
  machine(m) {
    const w = .7, wc = w * .341, pol = (r, t, z = 0) => [r * cos(t), r * sin(t), z], ring = P => lathe('z', [...P, P[0]], { seg: 48, lines: 16 });
    m.s('Outer ring', ring([[-.32, 1], [.32, 1], [.32, .8], [.17, .8], [.12, .845], [0, .87], [-.12, .845], [-.17, .8], [-.32, .8]])); m.s('Inner ring', rot(ring([[-.32, .3], [.32, .3], [.32, .52], [.17, .52], [.12, .475], [0, .45], [-.12, .475], [-.17, .52], [-.32, .52]]), 'z', w));
    m.p('Balls', rot(arr(9, (i, q) => at(ball(.21, { n: 10, seg: 20, lu: 2, lv: 2 }), ...pol(.66, q * TAU))), 'z', wc)); m.s('Cage', rot([-1, 1].map(s => surf((u, v) => { const t = u * TAU, k = max(0, cos(9 * t)); return pol(.6 + .12 * v, t, s * (.025 + .21 * k ** .6)); }, 108, 1, { lu: 6, cu: true })), 'z', wc));
    m.s('Shaft', rot(cyl('z', .29, -1, 1, { seg: 24, lines: 8 }), 'z', w)); m.p('Damage', at(mv(B(.07), (o, t) => o.scale.setScalar(1 + .8 * max(0, sin(t * 2.2)) ** 6)), ...pol(.86, -PI / 2, .05))); m.p('Accelerometer', at([cyl('y', .12, 0, .2, { seg: 12, lines: 6 }), tube([[0, .2, 0], [.1, .45, 0], [.5, .55, 0]], .015, { n: 8 })], 0, 1.01));
  },
  bridge(m) {
    const X = .95, y = x => abs(x) <= X ? .2 + .62 * (x / X) ** 2 : .82 - .82 * (abs(x) - X) / (2.1 - X);
    m.s('Deck', box(4.2, .07, .5, 0, .08, 0, .35)); m.s('Towers', [-X, X].map(x => [-1, 1].map(s => box(.1, 1.6, .09, x, .1, s * .27)).concat([.45, .8].map(h => box(.07, .07, .5, x, h, 0))))); m.s('Cables', [-1, 1].map(s => tube(arr(29, i => { const x = -2.1 + 4.2 * i / 28; return [[x, y(x), s * .27]]; }), .018, { n: 56, lines: 3 })));
    m.s('Hangers', [-1, 1].map(s => arr(25, i => { const x = -1.92 + 3.84 * i / 24; return rod([x, .1, s * .27], [x, y(x), s * .27], .005); }))); m.p('Sensors', [-1.5, -.5, 0, .5, 1.5].map(x => at([box(.1, .08, .1, 0, 0), mv(torus('y', .12, .006, { n: 20, lu: 20 }), (o, t) => o.scale.setScalar(1 + .5 * abs(sin(t * 2 + x))))], x, .17)));
    m.s('Water', surf((u, v) => [(u - .5) * 4.2, -.68 + .025 * sin(u * 30 + v * 8), (v - .5) * 1.5], 26, 8, { lu: 2, lv: 2 }));
  },
  grid(m) {
    const T = [-1.35, 1.35], A = [[1.05, .5], [1.35, .38], [1.62, .26]]; m.s('Pylons', T.map(x => at([lattice(1.85, .3, .05, 7), A.map(([y, w]) => [rod([0, y, -w], [0, y, w], .02), rod([0, y + .12, 0], [0, y, w], .01), rod([0, y + .12, 0], [0, y, -w], .01)])], x, -.9)));
    const I = A.flatMap(([y, w]) => [-w, w].map(z => [y - 1, z])); m.p('Insulators', T.flatMap(x => I.map(([y, z]) => at(arr(4, i => cyl('y', .035, -.03 * i, -.03 * i + .015, { seg: 8, lines: 4 })), x, y + .08, z)))); m.p('Conductors', I.map(([y, z]) => tube(arr(13, i => { const u = i / 12 * 2 - 1; return [[1.35 * u, y - .04 - .3 * (1 - u * u), z]]; }), .01, { n: 24, lines: 3 })));
    m.p('Current', I.map(([y, z], k) => mv(B(.04, 4), (o, t) => { const u = sin(t * 1.6 + k * TAU / 3); o.position.set(1.3 * u, y - .04 - .3 * (1 - u * u * .927), z); }))); m.s('Ground', surf((u, v) => [(u - .5) * 4, -.92, (v - .5) * 1.8], 12, 6));
  },
  comms(m) {
    m.s('Mast', at(lattice(2.3, .32, .09, 9), 0, -1.3)); const dish = r => lathe('x', [[0, 0], [.02 * r * 5, r * .4], [.08 * r * 5, r * .8], [.13 * r * 5, r]], { smooth: 3, lines: 12 });
    m.s('Dishes', at([dish(.3), rod([0, 0, 0], [.34, 0, 0], .01)], .16, .15), at([dish(.24), rod([0, 0, 0], [.28, 0, 0], .01)], -.14, -.25, 0, 0, PI)); m.p('Panel antennas', arr(3, i => at([-.14, .14].map(z => box(.05, .5, .12, .2, 0, z)), 0, .85, 0, 0, i * TAU / 3)));
    m.p('Radio waves', at(arr(5, i => mv(torus('y', 1, .008, { n: 56, lu: 56 }), (o, t) => { const u = ((still ? .2 : t * .35) + i / 5) % 1; o.scale.setScalar(.25 + 1.5 * u); o.visible = u < .94; })), 0, .9)); m.s('Equipment hut', box(.5, .34, .36, .55, -1.12, .2, .18)); m.p('Phone', at([plate([[-.1, -.2], [.1, -.2], [.1, .2], [-.1, .2]], .03), box(.14, .28, .005, 0, 0, .02)], -1.15, -.95, .5, 0, .4, .1));
  },
  radar(m) {
    const car = x0 => { const G = body([[-.95, -.02, .02, .05, 5], [-.9, 0, .36, .15, 5], [-.4, .03, .42, .2, 5], [.5, .04, .42, .21, 5], [.9, .04, .38, .18, 5], [.96, .03, .1, .08, 5]], { smooth: 5, lines: 16 }), R = body([[-.42, .2, .34, .01, 4], [-.18, .32, .32, .13, 4], [.25, .34, .32, .14, 4], [.66, .22, .32, .02, 4]], { smooth: 5, lines: 12 }); return [at(G, x0), at(R, x0)]; }, W = x0 => [-.58, .58].flatMap(x => [-1, 1].map(s => at(rot(wheel(.17, .1), 'z', -3), x0 + x, -.16, s * .38)));
    const A = car(1.35), D = car(-1.55), go = o => mv(o, (g, t) => { g.position.x = .18 * sin(t * .5); }); m.s('Your car', A[0]); m.s('Car ahead', go(D[0])); m.s('Windows', A[1], go(D[1])); m.s('Wheels', W(1.35), go(W(-1.55))); m.p('Radar sensor', box(.05, .09, .2, .41, .02, 0, .05)); m.p('Radar waves', at(waves('x', 6, .05, .42, .4, -.55, .55), 0, .04)); m.s('Road', surf((u, v) => [(u - .5) * 5.2, -.34, (v - .5) * 1.8], 20, 6, { lu: 2, lv: 3 }));
  },
  lidar(m) {
    m.s('Base', cyl('y', .5, -.75, -.5, { lines: 16 })); m.p('Turning head', rot([cyl('y', .42, -.46, .2, { seg: 36, lines: 12 }), box(.06, .44, .42, .41, -.12)], 'y', 1.6)); m.p('Laser beams', rot(arr(7, i => rod([.44, -.12 + .03 * (i - 3), 0], [2, -.12 + .19 * (i - 3), 0], .006)), 'y', 1.6));
    const r = seeded(5); m.s('Measured points', arr(150, i => { const a = r() * TAU, R = 1.75 + .25 * sin(3 * a), y = -.75 + 1.1 * r() * (.5 + .5 * sin(5 * a) ** 2); return at(ball(.018, { n: 2, seg: 4, lu: 1, lv: 1 }), R * cos(a), y, R * sin(a)); }));
  },
  ultra(m) {
    m.s('Probe', at(body([[0, 0, .18, .46, 3], [.25, 0, .2, .46, 3], [.55, 0, .14, .24, 3], [1.1, 0, .12, .16, 2], [1.25, 0, .08, .1]], { smooth: 5, lines: 16 }), 0, .55, 0, 0, 0, PI / 2), tube([[0, 1.8, 0], [.1, 2.1, 0], [.5, 2.25, 0]], .05, { n: 12 })); const sec = (R, a) => [R * sin(a), .9 - R * cos(a), 0];
    m.p('Crystals', arr(15, i => at(box(.045, .05, .26), ...sec(.4, (i - 7) * .145), 0, 0, (i - 7) * .145))); m.p('Sound beams', surf((u, v) => sec(.42 + 1.75 * u, (v - .5) * 1.7), 10, 16, { lu: 2 })); m.s('Tissue layers', [1.1, 1.45].map(R => surf((u, v) => { const p = sec(R + .05 * sin(6 * u), (u - .5) * 1.8); return [p[0], p[1], (v - .5) * .6]; }, 20, 4, { lu: 2 })));
    m.p('Echo', arr(3, i => mv(surf((u, v) => { const a = (u - .5) * 1.5; return [sin(a), -cos(a), (v - .5) * .05]; }, 20, 1, { lu: 20 }), (o, t) => { const u = ((still ? .3 : t * .5) + i / 3) % 1, R = .42 + 1.7 * (u < .5 ? 2 * u : 2 - 2 * u); o.scale.set(R, R, 1); o.position.y = .9; }))); m.s('Heart valve', at(torus('z', .2, .05, { n: 24, lu: 3 }), .1, -.85));
  },
  mri(m) {
    m.s('Magnet', lathe('z', [[-.75, .62], [-.85, .8], [-.8, 1.2], [-.6, 1.32], [.6, 1.32], [.8, 1.2], [.85, .8], [.75, .62], [-.75, .62]], { seg: 48, lines: 24 })); m.p('Gradient coils', arr(7, i => at(torus('z', .7, .02, { n: 48, lu: 4 }), 0, 0, -.6 + .2 * i))); m.p('Receiver coil', at(arr(3, i => at(torus('z', .27, .02, { n: 28, lu: 4 }), 0, 0, i * .14)), 0, -.12, -.12));
    m.s('Table', box(.5, .07, 2.4, 0, -.46, .75, .25), box(.4, .8, .5, 0, -.92, 1.6)); m.s('Person', at(sc(B(.17, 10), 1, 1.1, 1.15), 0, -.2, .02), at(body([[0, 0, .1, .07], [.12, 0, .24, .12], [.6, 0, .2, .12], [.95, 0, .21, .11], [1.5, 0, .14, .07], [1.9, 0, .1, .05]], { smooth: 4, lines: 12 }), 0, -.28, .2, 0, -PI / 2)); m.p('Spinning protons', arr(9, i => at(rot([B(.03, 4), rod([0, -.1, 0], [.03, .11, 0], .008)], 'y', 5 + i * .3), .42 * cos(i * 2.4), .36 * sin(i * 2.4) - .04, -.5 + .12 * i)));
  },
  ct(m) {
    m.s('Gantry', lathe('z', [[-.3, .62], [-.34, .75], [-.3, 1.25], [.3, 1.25], [.34, .75], [.3, .62], [-.3, .62]], { seg: 48, lines: 24 })); const w = .9, det = surf((u, v) => { const a = PI * 1.5 - .62 + 1.24 * u; return [1.02 * cos(a) * 1.0, .55 + 1.62 * sin(a), (v - .5) * .24]; }, 24, 3);
    m.p('X-ray tube', rot([box(.28, .2, .26, 0, 1.0), cyl('y', .05, .84, .92, { seg: 10, lines: 5 })], 'z', w)); m.p('Detector', rot(det, 'z', w)); m.p('X-ray fan', rot(arr(13, i => { const a = PI * 1.5 - .62 + 1.24 * i / 12; return rod([0, .86, 0], [1.02 * cos(a), .55 + 1.62 * sin(a), 0], .004); }), 'z', w));
    m.s('Table', box(.5, .06, 2.6, 0, -.3, .7, .25), box(.36, .9, .5, 0, -.82, 1.55)); m.s('Person', at(sc(B(.16, 10), 1, 1.1, 1.15), 0, -.08, -.45), at(body([[0, 0, .1, .07], [.12, 0, .24, .13], [.6, 0, .2, .12], [1, 0, .21, .11], [1.6, 0, .13, .07], [2, 0, .1, .05]], { smooth: 4, lines: 12 }), 0, -.15, -.28, 0, -PI / 2));
  },
  nuclear(m) {
    const r = seeded(11); m.s('Nucleus', at(rot(arr(20, i => { const a = TAU * r(), b = Math.acos(2 * r() - 1), R = .25 * Math.cbrt(r()); return at(B(.1, 6), R * sin(b) * cos(a), R * cos(b), R * sin(b) * sin(a)); }), 'y', .4), -1.45)); m.s('Electron shells', at(arr(3, i => at(rot([torus('y', .62, .006, { n: 48, lu: 48 }), at(B(.045, 4), .62)], 'y', 1.6 + .4 * i), 0, 0, 0, i * 1.05, 0, .5)), -1.45));
    m.p('Gamma photon', mv(tube(arr(25, i => [[i / 24 * .6 - .3, .07 * sin(i * 1.3), 0]]), .012, { n: 48, lines: 3 }), (o, t) => { const u = still ? .5 : (t * .7) % 1; o.position.set(-1.1 + 1.35 * u, 0, 0); o.visible = u < .92; })); m.p('Crystal', cyl('x', .46, .32, .9, { lines: 16 })); m.p('Flash of light', at(mv(B(.16, 6), (o, t) => o.scale.setScalar(.2 + 1.3 * max(0, sin(((t * .7) % 1) * TAU - 1.1)) ** 8)), .6));
    m.s('Light amplifier', cyl('x', .38, .92, 1.9, { lines: 12 }), arr(5, i => at(surf((u, v) => [.12 * sin(u * PI), (u - .5) * .4, (v - .5) * .4], 5, 2), 1.1 + .15 * i, i % 2 ? .1 : -.1))); m.s('Shield', pipe('x', .52, .62, .25, 1.5, { lines: 12 }));
  },
  chrom(m) {
    m.s('Glass column', cyl('y', .24, -.55, 1.15, { open: 1, lines: 12 }), lathe('y', [[1.15, .24], [1.35, .4], [1.5, .4]], { lines: 12 }), lathe('y', [[-.85, .04], [-.72, .05], [-.55, .24]], { smooth: 3, lines: 12 })); m.s('Packing', arr(9, i => at(torus('y', .22, .004, { n: 32, lu: 32 }), 0, -.45 + .18 * i)));
    m.p('Substance A', mv(cyl('y', .215, -.05, .05, { lines: 12 }), (o, t) => { o.position.y = .95 - 1.4 * (still ? .6 : (t * .12) % 1); })); m.p('Substance B', mv(cyl('y', .215, -.07, .07, { lines: 8 }), (o, t) => { o.position.y = .95 - 1.4 * .6 * (still ? .6 : (t * .12) % 1); }));
    m.p('Detector', at([box(.34, .2, .24, .32, 0), box(.2, .16, .2, -.3, 0), rod([.14, 0, 0], [-.2, 0, 0], .012)], 0, -.72)); m.s('Flask', at(lathe('y', [[-.5, .36], [-.48, .4], [-.1, .14], [.08, .12], [.1, .15]], { lines: 12 }), 0, -1.05)); m.p('Drops', arr(2, i => mv(B(.03, 4), (o, t) => { const u = ((still ? .3 : t * .8) + i / 2) % 1; o.position.y = -.88 - .5 * u * u; }))); m.s('Stand', box(.9, .05, .6, -.3, -1.58), rod([-.7, -1.55, 0], [-.7, 1.3, 0], .025), rod([-.7, .8, 0], [-.24, .8, 0], .02));
  },
  qubit(m) {
    const Y = [1.35, .9, .42, -.02, -.4], R = [.95, .82, .66, .52, .42]; m.s('Cooling plates', Y.map((y, i) => pipe('y', .12, R[i], y - .025, y + .025, { seg: 40, lines: 20 }))); m.s('Posts', Y.slice(0, 4).map((y, i) => arr(6, k => { const a = k / 6 * TAU, r = R[i + 1] * .86; return rod([r * cos(a), y, r * sin(a)], [r * cos(a), Y[i + 1], r * sin(a)], .016); })));
    m.p('Microwave lines', Y.slice(0, 4).map((y, i) => arr(7, k => { const a = (k + .5) / 7 * TAU, r = R[i + 1] * .55, h = y - Y[i + 1]; return tube(arr(9, q => [[r * cos(a) + .03 * sin(q * 1.6) * (q % 8 ? 1 : 0), y - h * q / 8, r * sin(a) + .03 * cos(q * 1.6) * (q % 8 ? 1 : 0)]]), .008, { n: 16, lines: 2 }); })));
    m.s('Mixing chamber', cyl('y', .18, -.72, -.43, { seg: 24, lines: 12 })); m.p('Chip', at([box(.34, .05, .34, 0, 0, 0, .085), arr(4, i => at(rot(torus('x', .05, .012, { n: 16, lu: 4 }), 'y', 2), (i % 2 - .5) * .17, .08, ((i >> 1) - .5) * .17))], 0, -.95)); m.s('Shield can', cyl('y', .3, -1.25, -.45, { open: 1, seg: 32, lines: 8 }));
  },
  imu(m) {
    const ring = (r, a) => pipe(a, r - .05, r, -.045, .045, { seg: 48, lines: 24 }); m.s('Outer ring', rot(ring(1.2, 'z'), 'y', .5)); m.s('Middle ring', at(rot(ring(1.02, 'y'), 'x', .8), 0, 0, 0)); m.s('Inner ring', at(rot(ring(.84, 'x'), 'z', -.7)));
    m.p('Gyro wheel', at(rot([pipe('y', .42, .6, -.1, .1, { seg: 40, lines: 20 }), disc('y', .42, 0, { lines: 8 }), cyl('y', .05, -.72, .72, { seg: 12, lines: 6 })], 'y', 5), 0, 0, 0, .25, 0, .2)); m.p('Down', at([rod([0, -1.25, 0], [0, -1.7, 0], .02), lathe('y', [[-1.9, 0], [-1.7, .08], [-1.7, 0]], { lines: 8 })])); m.s('Base', cyl('y', .4, -2.05, -1.98, { lines: 12 }));
  },
  finance(m) {
    const r = seeded(33), N = 16; let v = .5; const P = arr(N, i => { v = max(.15, v + (r() - .44) * .34); return [[v]]; }).map(q => q[0]); m.s('Trading days', P.map((h, i) => { const x = (i - N / 2 + .5) * .24; return box(.15, h, .15, x, h / 2 - .6, 0, .18); })); m.s('Volume', P.map((h, i) => { const x = (i - N / 2 + .5) * .24, k = .15 + .4 * r(); return box(.15, k, .15, x, k / 2 - .6, .42); }));
    m.p('Price', tube(P.map((h, i) => [(i - N / 2 + .5) * .24, h - .45, 0]), .02, { n: 60, lines: 4 }), P.map((h, i) => at(B(.035, 4), (i - N / 2 + .5) * .24, h - .45))); m.p('Range of risk', [1, -1].map(s => tube(P.map((h, i) => [(i - N / 2 + .5) * .24, h - .45 + s * (.12 + .016 * i), 0]), .007, { n: 60, lines: 2 }))); m.s('Floor', surf((u, v) => [(u - .5) * 4.2, -.6, (v - .35) * 1.3], 16, 5));
  },
  dna(m) {
    const H = 1.7, n = 2.2, P = (u, k) => { const a = u * n * TAU + k; return [.5 * cos(a), (u - .5) * 2 * H * .95, .5 * sin(a)]; }; const s = k => tube(arr(41, i => [P(i / 40, k)]), .05, { n: 80, lines: 6 }); m.s('Backbone', rot([s(0), s(2.4)], 'y', .5));
    const pair = f => arr(22, i => { if (!f(i)) return []; const u = (i + .5) / 22, a = P(u, 0), b = P(u, 2.4), c = a.map((v, q) => (v + b[q]) / 2); return [rod(a, c.map((v, q) => v * .96 + a[q] * .04), .028), rod(b, c.map((v, q) => v * .96 + b[q] * .04), .028)]; }); m.s('Base pairs', rot(pair(i => i % 3), 'y', .5)); m.p('Every third base', rot(pair(i => !(i % 3)), 'y', .5));
    m.p('Sliding window', mv([-1, 1].map(s => at(torus('y', .78, .014, { n: 48, lu: 6 }), 0, s * .3)).concat(arr(8, i => rod([.78 * cos(i * PI / 4), -.3, .78 * sin(i * PI / 4)], [.78 * cos(i * PI / 4), .3, .78 * sin(i * PI / 4)], .005))), (o, t) => { o.position.y = 1.15 * sin(t * .45); }));
  },
  image(m) {
    m.s('Satellite', at([box(.36, .44, .36, 0, 0, 0, .18), cyl('y', .1, -.36, -.22, { seg: 16, lines: 8 })], 0, 1)); m.s('Solar panels', [-1, 1].map(s => at([box(.9, .02, .42, s * .78, 0, 0, .15), rod([s * .18, 0, 0], [s * .33, 0, 0], .02)], 0, 1, 0, .4)));
    const g = (x, z) => .16 * sin(2.3 * x + 1) * cos(2.1 * z) + .1 * sin(4.3 * x + 2 * z); m.s('Ground', surf((u, v) => { const x = (u - .5) * 2.8, z = (v - .5) * 2; return [x, -.95 + g(x, z), z]; }, 36, 26, { lu: 2, lv: 2 }));
    m.p('Scan line', mv(surf((u, v) => { const x = (u - .5) * 2.8; return [x, -.9 + .02 * v, 0]; }, 20, 1), (o, t) => { o.position.z = .9 * sin(t * .5); })); m.p('View', mv(surf((u, v) => [(v - .5) * 2.8 * u, .66 - 1.56 * u, 0], 6, 14, { lu: 6 }), (o, t) => { o.rotation.x = -Math.atan2(.9 * sin(t * .5), 1.56); o.position.set(0, .66 - .66 * cos(o.rotation.x), .66 * -sin(o.rotation.x)); }));
  }
};
