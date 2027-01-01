"""Three different tones that give the same samples."""
import numpy as np
fs = 1000
n = np.arange(8)
for f in (200, 1200, 2200):
    print(f, "Hz:", np.round(np.cos(2 * np.pi * f * n / fs), 3))

def seen(f, fs):
    return abs(f - fs * round(f / fs))

for f in (200, 800, 1200, 1900):
    print(f"{f} Hz sampled at {fs} Hz is seen at {seen(f, fs)} Hz")
