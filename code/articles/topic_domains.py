"""The same signal seen twice. Energy is equal, and a delay changes only the phase."""
import numpy as np
fs, N = 500, 1000
t = np.arange(N) / fs
x = 2 * np.sin(2 * np.pi * 24 * t) + 0.5 * np.sin(2 * np.pi * 50 * t)
X = np.fft.fft(x)
A = 2 * np.abs(X[:N // 2]) / N
f = np.arange(N // 2) * fs / N
for k in np.flatnonzero(A > 0.1):
    print(f"line at {f[k]:.1f} Hz, height {A[k]:.3f}")
print(f"energy in time {np.sum(x**2):.3f}, in frequency {np.sum(np.abs(X)**2) / N:.3f}")
late = np.roll(x, 7)                        # seven samples later
Y = np.fft.fft(late)
k = 48                                      # the bin of 24 Hz
print(f"height at 24 Hz after the delay {2 * abs(Y[k]) / N:.3f}")
print(f"phase turned by {np.angle(Y[k] / X[k]):.4f} rad, rule says {-2 * np.pi * 24 * 7 / fs:.4f} rad")
