"""Three questions: does it repeat, is the energy finite, is it even or odd?"""
import numpy as np
n = np.arange(2000)
def period(x, longest=1000):                # smallest shift that changes nothing
    for N in range(1, longest):
        if np.max(np.abs(x[N:] - x[:-N])) < 1e-9:
            return N
    return 0                                # 0 means: none found
print("period of cos(0.2 pi n):", period(np.cos(0.2 * np.pi * n)))
print("period of cos(n):       ", period(np.cos(n)))
dt = 0.001
t = np.arange(0, 20, dt)
decay, sine = np.exp(-2 * t), np.sin(2 * np.pi * t)
for T in (5, 10, 20):
    k = t < T
    print(f"first {T:2d} s: energy of decay {np.sum(decay[k]**2) * dt:.3f}, of sine {np.sum(sine[k]**2) * dt:.3f}")
s = np.arange(-1000, 1001) / 1000
x = np.exp(s)
even, odd = (x + x[::-1]) / 2, (x - x[::-1]) / 2
print(f"energy {np.sum(x**2):.2f} = even {np.sum(even**2):.2f} + odd {np.sum(odd**2):.2f}")
