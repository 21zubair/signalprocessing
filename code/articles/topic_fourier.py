"""Coefficients of a square wave, and the overshoot that never goes away."""
import numpy as np
M = 200000
t = (np.arange(M) + 0.5) / M                # one period, midpoints
x = np.where(t < 0.5, 1.0, -1.0)
for k in range(1, 6):
    c = np.mean(x * np.exp(-2j * np.pi * k * t))
    rule = 4 / (np.pi * k) if k % 2 else 0
    print(f"harmonic {k}: amplitude {2 * abs(c):.4f}, rule {rule:.4f}")
fine = np.linspace(0, 0.25, 50001)
for top in (9, 99, 999):
    s = sum(4 / (np.pi * k) * np.sin(2 * np.pi * k * fine) for k in range(1, top + 1, 2))
    print(f"up to harmonic {top:3d}: overshoot {100 * (s.max() - 1) / 2:.2f} % of the jump, at t = {fine[np.argmax(s)]:.5f}")
power = sum((4 / (np.pi * k)) ** 2 / 2 for k in range(1, 1000, 2))
print(f"power in the harmonics up to 999: {power:.4f} of 1")
