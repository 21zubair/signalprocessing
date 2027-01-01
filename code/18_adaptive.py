import numpy as np

rng = np.random.default_rng(2)
n, L, fs = 16000, 16, 8000
t = np.arange(n) / fs
speech = 0.5 * np.sin(2 * np.pi * 220 * t) * (np.sin(2 * np.pi * 2 * t) > 0)
noise = rng.normal(size=n)                       # what the reference hears
path = 0.6 ** np.arange(L) * np.cos(np.arange(L))  # how it reaches the microphone
mic = speech + np.convolve(noise, path)[:n]

w, out = np.zeros(L), np.zeros(n)
for k in range(L, n):
    x = noise[k - L + 1:k + 1][::-1]
    out[k] = mic[k] - w @ x
    w += 0.05 / (x @ x + 1e-6) * out[k] * x      # NLMS

def snr(y):
    s, r = speech[n // 2:], (y - speech)[n // 2:]
    return 10 * np.log10(np.sum(s**2) / np.sum(r**2))

print(f"before: {snr(mic):5.1f} dB")
print(f"after:  {snr(out):5.1f} dB")
print("largest error of the learned path:", round(float(np.max(np.abs(w - path))), 3))
