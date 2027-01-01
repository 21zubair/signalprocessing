"""Remove drift and hum, with no shift in time."""
import numpy as np
from scipy.signal import butter, sosfiltfilt, sosfreqz
fs = 500
t = np.arange(0, 10, 1 / fs)
wanted = np.sin(2 * np.pi * 5 * t)
x = wanted + 2 * np.sin(2 * np.pi * 0.1 * t) + 0.5 * np.sin(2 * np.pi * 50 * t)
sos = butter(4, [1, 20], btype="bandpass", fs=fs, output="sos")
y = sosfiltfilt(sos, x)
middle = slice(fs, -fs)
print("error before:", round(np.std((x - wanted)[middle]), 3))
print("error after: ", round(np.std((y - wanted)[middle]), 4))
f, H = sosfreqz(sos, worN=[5, 50], fs=fs)
print("gain at 5 and 50 Hz, one pass:", np.round(20 * np.log10(abs(H)), 1), "dB")
