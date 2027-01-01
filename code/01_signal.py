"""A sine in noise: power, RMS and signal-to-noise ratio."""
import numpy as np
rng = np.random.default_rng(0)
fs = 1000
t = np.arange(0, 10, 1 / fs)
signal = 2 * np.sin(2 * np.pi * 5 * t)
noise = rng.normal(0, 0.5, t.size)
print("RMS of the signal:", round(np.sqrt(np.mean(signal**2)), 3), "V")
print("RMS of the noise: ", round(np.sqrt(np.mean(noise**2)), 3), "V")
print("SNR:", round(10 * np.log10(np.mean(signal**2) / np.mean(noise**2)), 1), "dB")
