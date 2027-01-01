"""Compare the JavaScript core with SciPy and with independent NumPy code. Run: python -m unittest discover tests"""
import json, pathlib, subprocess, sys, unittest
import numpy as np
from scipy import signal, stats
ROOT = pathlib.Path(__file__).resolve().parent.parent
J = json.loads(subprocess.check_output(["node", ROOT / "tests/reference.mjs"]))
x, fs, N = np.array(J["x"]), 1000, 1024

def patterns(keys, size):
    _, c = np.unique(keys, axis=0, return_counts=True)
    p = c / c.sum()
    return -(p * np.log(p)).sum() / np.log(size)

class Core(unittest.TestCase):
    def near(self, a, b, tol=1e-8): np.testing.assert_allclose(a, b, atol=tol, rtol=tol)
    def test_spectrum(self):
        w = signal.get_window("hann", N)
        a = 2 * abs(np.fft.rfft((x - x.mean()) * w)) / w.sum(); a[[0, -1]] /= 2
        self.near(J["spectrum"], a)
    def test_welch(self): self.near(J["welch"], signal.welch(x, fs, nperseg=256)[1])
    def test_filters(self):
        self.near(J["low"], signal.sosfilt(signal.butter(4, 100, fs=fs, output="sos"), x))
        self.near(J["high"], signal.sosfilt(signal.butter(6, 50, "high", fs=fs, output="sos"), x))
        self.near(J["gain"], abs(signal.sosfreqz(signal.butter(4, 100, fs=fs, output="sos"), [10, 100, 300], fs=fs)[1]))
    def test_envelope(self): self.near(J["env"], abs(signal.hilbert(x - x.mean())))
    def test_autocorrelation(self):
        y = x - x.mean(); self.near(J["acf"], [np.dot(y[:N - k], y[k:]) / np.dot(y, y) for k in range(20)])
    def test_features(self):
        f, d, d2 = J["features"], np.diff(x), np.diff(x, 2)
        self.near(f["rms"], np.sqrt(np.mean(x**2))); self.near(f["kurt"], stats.kurtosis(x, fisher=False)); self.near(f["skew"], stats.skew(x))
        self.near(f["crest"], abs(x).max() / np.sqrt(np.mean(x**2))); self.near(f["margin"], abs(x).max() / np.mean(np.sqrt(abs(x))) ** 2)
        self.near(f["mob"], d.std() / x.std()); self.near(f["comp"], (d2.std() / d.std()) / (d.std() / x.std()))
        p = np.array(J["spectrum"]) ** 2; p[0] = 0; p /= p.sum(); fr = np.fft.rfftfreq(N, 1 / fs)
        self.near(f["cent"], (fr * p).sum()); self.near(f["fdom"], fr[p.argmax()]); self.near(f["medf"], fr[np.searchsorted(p.cumsum(), 0.5)])
        q = p[p > 0]; self.near(f["sent"], -(q * np.log(q)).sum() / np.log(N / 2))
    def test_entropies(self):
        f = J["features"]; sw = np.lib.stride_tricks.sliding_window_view
        self.near(f["pe"], patterns(np.argsort(sw(x, 3), axis=1, kind="stable"), 6))
        z = np.clip(np.floor(6 * stats.norm.cdf((x - x.mean()) / x.std()) + 1), 1, 6)
        self.near(f["de"], patterns(sw(z, 2), 36), 2e-3)
        r, n, A, B = 0.2 * x.std(), N, 0, 0
        for i in range(n - 2):
            m = np.maximum(abs(x[i + 1:n - 2] - x[i]), abs(x[i + 2:n - 1] - x[i + 1])) <= r
            B += m.sum(); A += (m & (abs(x[i + 3:] - x[i + 2]) <= r)).sum()
        self.near(f["se"], np.log(B / A))

class Programs(unittest.TestCase):
    def test_output(self):
        for p in sorted((ROOT / "code").glob("*.py")):
            with self.subTest(p.name):
                out = subprocess.check_output([sys.executable, p], text=True)
                self.assertEqual(out.split(), (ROOT / "code/output" / (p.stem + ".txt")).read_text().split())

if __name__ == "__main__": unittest.main()
