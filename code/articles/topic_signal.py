"""A ringing bell: one signal, and the numbers that describe it."""
import numpy as np
fs = 1000                                   # samples per second
t = np.arange(fs) / fs                      # one second of time
x = 2 * np.exp(-3 * t) * np.cos(2 * np.pi * 50 * t)
energy = np.sum(x**2) / fs                  # sum times the sampling interval
exact = 2**2 / 2 * (1 - np.exp(-6)) / 6     # integral of the envelope, mean of cos^2 is 1/2
print(f"samples {x.size}, largest value {x.max():.3f}")
print(f"mean {x.mean():.4f}, RMS {np.sqrt(np.mean(x**2)):.4f}")
print(f"energy from the samples  {energy:.3f}")
print(f"energy from the integral {exact:.3f}")
