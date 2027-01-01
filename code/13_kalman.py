"""Kalman filter for position and speed from noisy positions."""
import numpy as np
rng = np.random.default_rng(4)
dt, n, r, q = 0.1, 300, 2.0, 0.5
true = np.cumsum(np.cumsum(rng.normal(0, q * dt, n)) * dt + 1.0 * dt)
z = true + rng.normal(0, r, n)
F, H = np.array([[1, dt], [0, 1]]), np.array([[1.0, 0]])
Q = q**2 * np.array([[dt**4, dt**3], [dt**3, dt**2]])
x, P, out = np.array([z[0], 0.0]), np.eye(2) * 10, []
for zk in z:
    x, P = F @ x, F @ P @ F.T + Q                    # predict
    K = P @ H.T / (H @ P @ H.T + r**2)               # how much to trust the sensor
    x, P = x + (K * (zk - H @ x)).ravel(), (np.eye(2) - K @ H) @ P
    out.append(x[0])
print("error of the sensor:", round(np.sqrt(np.mean((z - true)[50:] ** 2)), 2), "m")
print("error of the filter:", round(np.sqrt(np.mean((np.array(out) - true)[50:] ** 2)), 2), "m")
