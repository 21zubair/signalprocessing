"""Random split against split by recording, with NO difference between the classes."""
import numpy as np
rng = np.random.default_rng(7)
classes, recordings, windows, dims = 3, 6, 40, 6

def nearest(X, y, train, test):
    d = ((X[test][:, None] - X[train][None]) ** 2).sum(-1)
    return np.mean(y[train][d.argmin(1)] == y[test])

by_window, by_recording = [], []
for repeat in range(20):
    X, y, g = [], [], []
    for c in range(classes):
        for r in range(recordings):
            fingerprint = rng.normal(0, 1, dims)      # sensor, person, day... but not the class
            X.append(fingerprint + rng.normal(0, 0.3, (windows, dims)))
            y += [c] * windows
            g += [r] * windows
    X, y, g = np.vstack(X), np.array(y), np.array(g)
    fold = rng.permutation(y.size) % 3
    for k in range(3):
        by_window.append(nearest(X, y, fold != k, fold == k))
        by_recording.append(nearest(X, y, g % 3 != k, g % 3 == k))
print(f"random split:       {100 * np.mean(by_window):.0f} %")
print(f"split by recording: {100 * np.mean(by_recording):.0f} %")
print("guessing:           33 %")
