"""Remove stripes from an image in the two-dimensional spectrum."""
import numpy as np
rng = np.random.default_rng(5)
N = 128
yy, xx = np.mgrid[:N, :N]
clean = np.exp(-((xx - 50) ** 2 + (yy - 70) ** 2) / 500) + 0.5 * np.exp(-((xx - 95) ** 2 + (yy - 30) ** 2) / 150)
image = clean + 0.4 * np.sin(2 * np.pi * xx / 8) + rng.normal(0, 0.02, (N, N))
F = np.fft.fft2(image)
k = 1 + np.argmax(abs(F[0, 5:N // 2])) + 4
print("stripes repeat every", N / k, "pixels")
F[0, [k, -k]] = 0
fixed = np.fft.ifft2(F).real
print("error before:", round(np.std(image - clean), 3), " after:", round(np.std(fixed - clean), 3))
