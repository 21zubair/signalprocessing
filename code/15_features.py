"""Features of a healthy and a faulty vibration signal (simulated)."""
import numpy as np
from scipy.stats import kurtosis
rng = np.random.default_rng(6)
fs, N = 12_000, 12_000
healthy = rng.normal(0, 1, N)
faulty = rng.normal(0, 1, N)
for start in range(50, N - 60, 400):
    u = np.arange(60) / fs
    faulty[start:start + 60] += 8 * np.exp(-900 * u) * np.sin(2 * np.pi * 3100 * u)
def features(x):
    rms = np.sqrt(np.mean(x**2))
    return {"RMS": rms, "crest factor": abs(x).max() / rms, "kurtosis": kurtosis(x, fisher=False)}
a, b = features(healthy), features(faulty)
for name in a:
    print(f"{name:13s} healthy {a[name]:5.2f}   faulty {b[name]:5.2f}   change {100 * (b[name] / a[name] - 1):+.0f} %")
