"""Amplitude spectrum with correct heights."""
import numpy as np
fs, N = 1000, 1000
t = np.arange(N) / fs
x = 3 * np.sin(2 * np.pi * 50 * t) + 1 * np.sin(2 * np.pi * 120 * t)
amplitude = 2 * np.abs(np.fft.rfft(x)) / N
f = np.fft.rfftfreq(N, 1 / fs)
for k in np.argsort(amplitude)[::-1][:2]:
    print(f"{f[k]:.0f} Hz has amplitude {amplitude[k]:.2f}")
print("distance between bins:", f[1], "Hz")
