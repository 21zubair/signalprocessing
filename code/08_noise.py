"""Find a chirp that is weaker than the noise."""
import numpy as np
from scipy.signal import chirp, correlate
rng = np.random.default_rng(1)
fs = 10_000
t = np.arange(0, 0.1, 1 / fs)
pulse = chirp(t, 500, t[-1], 3000)
x = rng.normal(0, 1.5, 20_000)
x[12_345:12_345 + pulse.size] += pulse
r = correlate(x, pulse, mode="valid")
print("pulse power / noise power:", round(np.mean(pulse**2) / 1.5**2, 2))
print("found at sample", int(np.argmax(r)), "- true position 12345")
print("peak stands", round(r.max() / np.std(r), 1), "standard deviations high")
