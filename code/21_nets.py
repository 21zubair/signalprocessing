import numpy as np

rng = np.random.default_rng(5)
X = rng.normal(size=(600, 2))
y = ((X**2).sum(axis=1) > 1.4).astype(float)[:, None]   # inside or outside a circle
Xt, yt, Xv, yv = X[:400], y[:400], X[400:], y[400:]

W1, b1 = rng.normal(size=(2, 16)), np.zeros(16)
W2, b2 = rng.normal(size=(16, 1)) * 0.3, np.zeros(1)

def forward(X):
    h = np.maximum(0, X @ W1 + b1)
    return h, 1 / (1 + np.exp(-(h @ W2 + b2)))

for step in range(3000):
    h, p = forward(Xt)
    g = (p - yt) / len(Xt)                        # slope of the cross-entropy
    gh = (g @ W2.T) * (h > 0)                     # chain rule through the bend
    W2 -= 0.5 * h.T @ g;  b2 -= 0.5 * g.sum(0)
    W1 -= 0.5 * Xt.T @ gh; b1 -= 0.5 * gh.sum(0)

right = lambda X, y: np.mean((forward(X)[1] > 0.5) == (y > 0.5))
A = np.c_[Xt, np.ones(len(Xt))]                   # a straight line for comparison
w = np.linalg.lstsq(A, 2 * yt - 1, rcond=None)[0]
line = np.mean((np.c_[Xv, np.ones(len(Xv))] @ w > 0) == (yv > 0.5))
print(f"straight line, new data:  {line:.2f}")
print(f"network, training data:   {right(Xt, yt):.2f}")
print(f"network, new data:        {right(Xv, yv):.2f}")
