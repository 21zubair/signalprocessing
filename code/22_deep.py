import numpy as np

# receptive field of dilated convolutions
def field(kernel, dilations):
    return 1 + (kernel - 1) * sum(dilations)

print("8 plain layers, kernel 3:  ", field(3, [1] * 8), "samples")
print("8 dilated layers, kernel 3:", field(3, [2**i for i in range(8)]), "samples")

# a convolution with the right filter is a detector: learn it by least squares
rng = np.random.default_rng(6)
t = np.arange(32)
click = np.exp(-t / 6) * np.sin(2 * np.pi * t / 5)
def record(hit):
    x = rng.normal(size=128)
    if hit:
        p = rng.integers(0, 96); x[p:p + 32] += 3.5 * click
    return x
X = np.array([record(i % 2) for i in range(600)]); y = np.arange(600) % 2
score = np.array([np.max(np.convolve(x, click[::-1], "valid")) for x in X])   # conv + max pooling
cut = np.median(score[:300])
print(f"one filter and max pooling, new records: {np.mean((score[300:] > cut) == y[300:]):.2f}")

# attention: every position looks at every other one
q, k = rng.normal(size=(2, 6, 4))
s = q @ k.T / np.sqrt(4)
a = np.exp(s) / np.exp(s).sum(axis=1, keepdims=True)
print("attention weights of each row add to", a.sum(axis=1).round(6).tolist())
