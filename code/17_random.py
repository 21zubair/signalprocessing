import numpy as np

rng = np.random.default_rng(1)
a, sigma, n, runs = 0.9, 2.0, 1000, 2000

# first-order process: every value remembers 90 % of the one before
x = np.zeros((runs, n))
x[:, 0] = sigma * rng.normal(size=runs)
e = sigma * np.sqrt(1 - a**2) * rng.normal(size=(runs, n))
for k in range(1, n):
    x[:, k] = a * x[:, k - 1] + e[:, k]

spread = x.mean(axis=1).std()
n_eff = n * (1 - a) / (1 + a)
print(f"measured spread of the mean: {spread:.3f}")
print(f"with n = {n}:          {sigma / np.sqrt(n):.3f}")
print(f"with n_eff = {n_eff:.0f}:       {sigma / np.sqrt(n_eff):.3f}")
