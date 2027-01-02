"""Impulse, step and ramp are relatives; clicks build every signal."""
import numpy as np
n = np.arange(-3, 7)
d = (n == 0).astype(int)
u = (n >= 0).astype(int)
r = n * u
show = lambda name, v: print(f"{name:8s}" + "".join(f"{q:4d}" for q in v))
show("n", n); show("impulse", d); show("step", u); show("ramp", r)
print("running sum of the impulse is the step:", np.array_equal(np.cumsum(d), u))
print("running sum of the step is the next ramp value:", np.array_equal(np.cumsum(u), r + u))
x = np.array([3, -1, 4, 1, -5, 9, 2, -6, 5, 3])
built = sum(x[k] * (n == n[k]) for k in range(n.size))
print("sum of shifted clicks gives the signal back:", np.array_equal(built, x))
w = 0.7
print(f"Euler: |exp(jw) - (cos w + j sin w)| = {abs(np.exp(1j * w) - (np.cos(w) + 1j * np.sin(w))):.1f}")
print(f"capacitor after one time constant: {5 * np.exp(-0.01 / 0.1) ** 10:.3f} V")
