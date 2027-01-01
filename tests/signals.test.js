import test from 'node:test';
import assert from 'node:assert/strict';
import { SIG, defaults } from '../assets/js/signals.js';
import '../assets/js/signals2.js';
/* Every field must find the value that was put in. Tolerance in the field's own unit, over several settings. */
const CASES = {
  gw: [0.8, [{}, { mc: 18 }, { mc: 38 }]],
  climate: [0.05, [{}, { trend: 3.5 }]], tide: [0.06, [{}, { days: 60 }, { days: 20 }]], exo: [0.05, [{}, { period: 4.1 }, { period: 13.3, depth: 1500 }]], finance: [3, [{}, { mem: 0 }]],
  chrom: [0.05, [{}, { ratio: 1.8 }]], seis: [9, [{}, { dist: 50 }, { dist: 180 }]], bridge: [0.012, [{}, { loss: 20 }, { loss: 40 }]], ecg: [1.5, [{}, { rate: 48 }, { rate: 150 }, { mains: 0.4 }]], ppg: [0.6, [{}, { spo2: 84 }, { noise: 1 }]],
  eeg: [0.5, [{}, { alpha: 8.5 }, { alpha: 12 }]], emg: [0.05, [{}, { start: 0.7 }, { force: 1 }]], spike: [2, [{}, { noise: 4 }]], speech: [2, [{}, { f0: 220, vowel: 1 }, { f0: 90, vowel: 2 }, { f0: 300 }]], music: [1, [{}, { cents: -45 }, { cents: 0 }]],
  machine: [1.2, [{}, { rpm: 900 }, { rpm: 3300 }]], grid: [0.3, [{}, { h5: 15 }]], comms: [0.6, [{}, { snr: 5 }]], radar: [1, [{}, { r: 100 }]], lidar: [0.1, [{}, { r: 120, shots: 300 }]], sonar: [0.3, [{}, { depth: 20 }, { depth: 140 }]],
  ultra: [0.1, [{}, { thick: 2 }, { thick: 15 }]], mri: [3, [{}, { t2: 15 }, { t2: 110 }]], nuclear: [6, [{}, { rate: 200 }]], ct: [0.1, [{}]], qubit: [0.05, [{}, { det: 2.5 }, { shots: 20 }]], dna: [110, [{}, { start: 1600 }]], image: [0.4, [{}, { period: 5 }, { period: 12 }]], imu: [null, [{}]],
  weather: [0.05, [{}, { mem: 0.3 }, { mem: 0.93 }]], pulsar: [1.5, [{}, { dm: 10 }, { dm: 90 }]], crops: [3, [{}, { sick: 8 }, { sick: 55 }]], quiet: [0.13, [{}, { path: 0.5 }, { path: 4 }]], cell: [1, [{}, { cells: 5 }, { cells: 34 }]], protein: [0.12, [{}, { turn: 3.1 }, { turn: 4.4 }]], motor: [0.12, [{}, { slip: 1.5 }, { slip: 6 }]],
  wind: [0.1, [{}, { teeth: 17, vary: 30 }, { teeth: 35 }]], battery: [3, [{}, { r0: 110 }, { noise: 8 }]], pipe: [0.3, [{}, { place: 5 }, { place: 95 }, { place: 50, noise: 3 }]], gnss: [1.1, [{}, { delay: 20, noise: 20 }, { delay: 980 }]], fibre: [0.5, [{}, { end: 8 }, { end: 55, att: 0.18 }]], collider: [1, [{}, { mass: 114 }, { mass: 146, sig: 1000 }]],
  codec: [1e-6, [{}, { keep: 1 }, { keep: 64 }]], cyber: [0.6, [{}, { beat: 24 }, { beat: 83, jit: 8 }]], digits: [null, [{}]], language: [0.06, [{ train: 20000 }, { train: 20000, free: 1.6 }]], recsys: [0.12, [{}, { noise: 0.6, seen: 60 }]], robot: [6, [{}, { best: 60 }]], drive: [0.06, [{}, { off: -0.8 }, { off: 0.9, noise: 1 }]]
};
for (const id of Object.keys(SIG)) test(id, () => {
  assert.ok(CASES[id], 'no test case');
  for (const q of CASES[id][1]) {
    const o = SIG[id].make({ ...defaults(id), ...q }), e = o.answer.est;
    assert.ok(o.x.every(Number.isFinite), 'signal has a value that is not a number');
    if (CASES[id][0] !== null) assert.ok(Math.abs(e.value - e.truth) <= CASES[id][0], `${id} ${JSON.stringify(q)}: found ${e.value}, true ${e.truth}`);
    else assert.ok(e.value < (id === 'digits' ? 12 : 2), String(e.value));
  }
});
