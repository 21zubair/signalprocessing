import numpy as np

rng = np.random.default_rng(3)
c, f, M, d = 343.0, 3000.0, 8, 0.04
true = 25.0                                       # degrees
steer = lambda deg: np.exp(-2j * np.pi * f * d * np.arange(M) * np.sin(np.radians(deg)) / c)

s = rng.normal(size=400) + 1j * rng.normal(size=400)
v = rng.normal(size=(M, 400)) + 1j * rng.normal(size=(M, 400))
x = np.outer(steer(true), s) + v

angles = np.arange(-90, 90.5, 0.5)
power = [np.mean(np.abs(steer(a).conj() @ x / M) ** 2) for a in angles]
print("found direction:", angles[int(np.argmax(power))], "degrees")

w = steer(true) / M
gain = (np.abs(w.conj() @ steer(true)) ** 2) / np.sum(np.abs(w) ** 2)
print(f"gain against independent noise: {10 * np.log10(gain):.1f} dB")
print(f"largest distance without aliasing: {1000 * c / f / 2:.0f} mm")
