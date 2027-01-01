"""Morlet wavelet transform in a few lines: a slow tone and one fast click."""
import numpy as np

def cwt(x, fs, freqs, w0=6):
    X, f = np.fft.fft(x - x.mean()), np.fft.fftfreq(x.size, 1 / fs)
    return np.array([np.fft.ifft(X * 2 * np.exp(-0.5 * (w0 * f / q - w0) ** 2) * (f > 0)) for q in freqs])

fs = 1000
t = np.arange(0, 2, 1 / fs)
x = np.sin(2 * np.pi * 10 * t)
x[1200:1206] += 2
W = abs(cwt(x, fs, [10, 200]))
print("10 Hz row, middle of the record:", round(W[0, 800], 2), "(the amplitude of the tone is 1)")
print("200 Hz row is largest at", t[W[1].argmax()], "s (click from 1.200 to 1.205 s)")
