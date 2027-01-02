"""A fast tone wears a mask, and a slow one can be rebuilt between its samples."""
import numpy as np
seen = lambda f, fs: abs(f - fs * np.round(f / fs))
n = np.arange(40)
ten, thirty = np.cos(2 * np.pi * 10 * n / 40), np.cos(2 * np.pi * 30 * n / 40)
print(f"at 40 Hz: largest difference between 10 and 30 Hz {np.abs(ten - thirty).max():.6f}")
for f in (10, 30, 45, 90):
    print(f"{f} Hz sampled at 40 Hz is seen at {seen(f, 40):.0f} Hz")
fs = 50                                     # rebuild 9 Hz from 50 samples a second
k = np.arange(-2000, 2001)                  # 80 seconds of samples
x = np.sin(2 * np.pi * 9 * k / fs)
t = np.linspace(0, 1, 11) + 0.007           # moments between the samples
rebuilt = np.array([np.sum(x * np.sinc(v * fs - k)) for v in t])
true = np.sin(2 * np.pi * 9 * t)
straight = np.interp(t, k / fs, x)
print(f"largest error with sinc {np.abs(rebuilt - true).max():.4f}, with straight lines {np.abs(straight - true).max():.4f}")
