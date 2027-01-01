"""Convolution by hand, with NumPy and through the Fourier transform."""
import numpy as np
x, h = np.array([1.0, 2, 1]), np.array([1.0, 1])
by_hand = [sum(x[k] * h[n - k] for k in range(3) if 0 <= n - k < 2) for n in range(4)]
print("by hand:", [float(v) for v in by_hand])
print("numpy:  ", np.convolve(x, h))
N = 4  # at least len(x) + len(h) - 1
print("by FFT: ", np.round(np.fft.irfft(np.fft.rfft(x, N) * np.fft.rfft(h, N), N), 6))
