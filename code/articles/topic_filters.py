"""An FIR low-pass from its formula beside the simplest IIR low-pass."""
import numpy as np
fs, fc, M = 1000, 50, 100                   # rate, edge, order
n = np.arange(M + 1)
h = 2 * fc / fs * np.sinc(2 * fc / fs * (n - M / 2)) * (0.54 - 0.46 * np.cos(2 * np.pi * n / M))
h /= h.sum()                                # gain 1 at 0 Hz
a = np.exp(-2 * np.pi * fc / fs)            # y[n] = a y[n-1] + (1 - a) x[n]
gain_fir = lambda f: abs(np.sum(h * np.exp(-2j * np.pi * f / fs * n)))
gain_iir = lambda f: abs((1 - a) / (1 - a * np.exp(-2j * np.pi * f / fs)))
for f in (10, 50, 70, 100, 200):
    print(f"{f:3d} Hz: FIR {20 * np.log10(gain_fir(f)):7.1f} dB, IIR {20 * np.log10(gain_iir(f)):6.1f} dB")
t = np.arange(fs) / fs
x = np.sin(2 * np.pi * 10 * t) + np.sin(2 * np.pi * 100 * t)
y = np.convolve(x, h)[:fs]
z = np.zeros(fs)
for i in range(fs):
    z[i] = a * (z[i - 1] if i else 0) + (1 - a) * x[i]
clean = np.sin(2 * np.pi * 10 * (t - M / 2 / fs))
print(f"delay of the FIR filter: {M / 2 / fs * 1000:.0f} ms")
print(f"error after settling: FIR {np.std((y - clean)[M:]):.4f}, IIR against the input wave {np.std((z - np.sin(2 * np.pi * 10 * t))[M:]):.4f}")
print(f"products per sample: FIR {M + 1}, IIR 2")
