"""Envelope spectrum: how often does a resonance get struck?"""
import numpy as np
from scipy.signal import butter, hilbert, sosfiltfilt
rng = np.random.default_rng(3)
fs, N, rate = 12_000, 24_000, 108
x = rng.normal(0, 0.5, N) + 0.5 * np.sin(2 * np.pi * 30 * np.arange(N) / fs)  # noise and shaft speed
for t0 in np.arange(0.002, N / fs, 1 / rate):
    i = np.arange(int(np.ceil(t0 * fs)), min(N, int(t0 * fs) + 100))
    u = i / fs - t0
    x[i] += 2 * np.exp(-900 * u) * np.sin(2 * np.pi * 3100 * u)
band = sosfiltfilt(butter(4, [2000, 4200], btype="bandpass", fs=fs, output="sos"), x)
env = abs(hilbert(band))
f = np.fft.rfftfreq(N, 1 / fs)
def top(v, limit=500):
    a = abs(np.fft.rfft((v - v.mean()) * np.hanning(N)))
    return f[np.argmax(np.where((f > 5) & (f < limit), a, 0))]
print("plain spectrum, highest line below 500 Hz:   ", top(x), "Hz")
print("envelope spectrum, highest line below 500 Hz:", top(env), "Hz - true rate", rate, "Hz")
