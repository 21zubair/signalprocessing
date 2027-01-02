"""Find amplitude, frequency and phase of a wave, then its strength."""
import numpy as np
fs = 1000
t = np.arange(fs) / fs
x = 0.5 + 1.8 * np.cos(2 * np.pi * 7 * t + 0.6)
y = x - x.mean()                                       # 1. remove the mean
f = np.argmax(np.abs(np.fft.rfft(y))) * fs / y.size    # 2. highest line of the spectrum
w = 2 * np.pi * f
a = 2 * np.mean(y * np.cos(w * t))                     # 3. compare with cosine and sine
b = 2 * np.mean(y * np.sin(w * t))
A, phase = np.hypot(a, b), np.arctan2(-b, a)
rms = np.sqrt(np.mean(y**2))
print(f"frequency {f:.0f} Hz, period {1000 / f:.1f} ms")
print(f"amplitude {A:.3f}, phase {phase:.3f} rad, mean {x.mean():.3f}")
print(f"RMS {rms:.4f}, amplitude / sqrt(2) {A / np.sqrt(2):.4f}")
print(f"crest factor {np.abs(y).max() / rms:.3f}")
print(f"level against an RMS value of 1: {20 * np.log10(rms):.2f} dB")
