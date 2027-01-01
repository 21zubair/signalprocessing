"""One long FFT against Welch's average, on white noise with a known level."""
import numpy as np
from scipy.signal import periodogram, welch
rng = np.random.default_rng(2)
fs = 256
x = rng.normal(0, 1, 60 * fs)  # true density: 2 / fs
print("true density:", 2 / fs)
for name, (f, p) in {"one FFT": periodogram(x, fs), "Welch, 2 s": welch(x, fs, nperseg=2 * fs)}.items():
    p = p[5:-5]
    print(f"{name:11s} mean {p.mean():.5f}, scatter {100 * p.std() / p.mean():.0f} %")
