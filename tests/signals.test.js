import test from 'node:test';
import assert from 'node:assert/strict';
import { SIG, defaults } from '../assets/js/signals.js';
/* Every field must find the value that was put in. Tolerance in the field's own unit, over several settings. */
const CASES = {
  gw: [0.8, [{}, { mc: 18 }, { mc: 38 }]],
  climate: [0.05, [{}, { trend: 3.5 }]], tide: [0.06, [{}, { days: 60 }, { days: 20 }]], exo: [0.05, [{}, { period: 4.1 }, { period: 13.3, depth: 1500 }]], finance: [3, [{}, { mem: 0 }]],
  chrom: [0.05, [{}, { ratio: 1.8 }]], seis: [9, [{}, { dist: 50 }, { dist: 180 }]], bridge: [0.012, [{}, { loss: 20 }, { loss: 40 }]], ecg: [1.5, [{}, { rate: 48 }, { rate: 150 }, { mains: 0.4 }]], ppg: [0.6, [{}, { spo2: 84 }, { noise: 1 }]],
  eeg: [0.5, [{}, { alpha: 8.5 }, { alpha: 12 }]], emg: [0.05, [{}, { start: 0.7 }, { force: 1 }]], spike: [2, [{}, { noise: 4 }]], speech: [2, [{}, { f0: 220, vowel: 1 }, { f0: 90, vowel: 2 }, { f0: 300 }]], music: [1, [{}, { cents: -45 }, { cents: 0 }]],
  machine: [1.2, [{}, { rpm: 900 }, { rpm: 3300 }]], grid: [0.3, [{}, { h5: 15 }]], comms: [0.6, [{}, { snr: 5 }]], radar: [1, [{}, { r: 100 }]], lidar: [0.1, [{}, { r: 120, shots: 300 }]], sonar: [0.3, [{}, { depth: 20 }, { depth: 140 }]],
  ultra: [0.1, [{}, { thick: 2 }, { thick: 15 }]], mri: [3, [{}, { t2: 15 }, { t2: 110 }]], nuclear: [6, [{}, { rate: 200 }]], ct: [0.1, [{}]], qubit: [0.05, [{}, { det: 2.5 }, { shots: 20 }]], dna: [110, [{}, { start: 1600 }]], image: [0.4, [{}, { period: 5 }, { period: 12 }]], imu: [null, [{}]]
};
for (const id of Object.keys(SIG)) test(id, () => {
  assert.ok(CASES[id], 'no test case');
  for (const q of CASES[id][1]) {
    const o = SIG[id].make({ ...defaults(id), ...q }), e = o.answer.est;
    assert.ok(o.x.every(Number.isFinite), 'signal has a value that is not a number');
    if (CASES[id][0] !== null) assert.ok(Math.abs(e.value - e.truth) <= CASES[id][0], `${id} ${JSON.stringify(q)}: found ${e.value}, true ${e.truth}`);
    else assert.ok(e.value < 2);
  }
});
