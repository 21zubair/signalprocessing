import numpy as np

rng = np.random.default_rng(4)
n, m, k = 256, 80, 5
x = np.zeros(n)
x[rng.choice(n, k, replace=False)] = rng.choice([-1, 1], k) * (1 + rng.random(k))
A = rng.normal(size=(m, n)) / np.sqrt(m)
y = A @ x + 0.01 * rng.normal(size=m)

L = np.linalg.norm(A, 2) ** 2
lam, z = 0.03, np.zeros(n)
for _ in range(1500):                             # ISTA
    g = z + A.T @ (y - A @ z) / L
    z = np.sign(g) * np.maximum(np.abs(g) - lam / L, 0)

old = np.linalg.pinv(A) @ y                       # smallest energy instead of fewest values
err = lambda v: np.linalg.norm(v - x) / np.linalg.norm(x)
print(f"{m} measurements for {n} unknowns, {k} of them not zero")
print(f"error, least energy:  {err(old):.2f}")
print(f"error, sparse:        {err(z):.2f}")
print("places found:", set(np.flatnonzero(np.abs(z) > 0.2)) == set(np.flatnonzero(x)))
