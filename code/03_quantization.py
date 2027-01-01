"""Signal-to-noise ratio of an ideal converter, measured and by formula."""
import numpy as np
t = np.arange(100_000)
x = np.sin(2 * np.pi * np.sqrt(2) / 50 * t)
for bits in (4, 8, 12, 16):
    step = 2 / 2**bits
    error = np.round(x / step) * step - x
    snr = 10 * np.log10(np.mean(x**2) / np.mean(error**2))
    print(f"{bits:2d} bits: measured {snr:5.1f} dB, formula {6.02 * bits + 1.76:5.1f} dB")
