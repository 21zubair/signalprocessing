"""Clean, measure, decide: count slow waves under strong mains hum."""
import numpy as np
fs = 1000
t = np.arange(2 * fs) / fs
slow = np.sin(2 * np.pi * 2 * t)            # what we want: 2 waves per second
y = slow + 1.5 * np.sin(2 * np.pi * 50 * t) # what the sensor gives
h = np.ones(20) / 20                        # mean over 20 ms, one period of the hum
z = np.convolve(y, h, mode="valid")         # clean
late = 9.5 / fs                             # the average looks back by 9.5 samples
tz = t[19:] - late
ups = lambda v: np.sum((v[:-1] < 0) & (v[1:] >= 0))   # crossings from below
print(f"error before {np.std(y - slow):.3f}, after {np.std(z - np.sin(2 * np.pi * 2 * tz)):.4f}")
print(f"upward crossings: true {ups(slow)}, before {ups(y)}, after {ups(z)}")
print(f"the slow wave keeps {100 * z.max():.1f} % of its height")
