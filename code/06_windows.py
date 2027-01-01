"""A tone 60 dB below its neighbour: visible only with the right window."""
import numpy as np
from scipy.signal import get_window
fs, N = 1000, 1000
t = np.arange(N) / fs
x = np.sin(2 * np.pi * 100.5 * t) + 0.001 * np.sin(2 * np.pi * 140 * t)
for name in ("boxcar", "hann", "blackman"):
    w = get_window(name, N)
    a = 2 * np.abs(np.fft.rfft(x * w)) / w.sum()
    print(f"{name:9s} at 140 Hz: {20*np.log10(a[140]):6.1f} dB, beside it at 146 Hz: {20*np.log10(a[146]):6.1f} dB")
