"""Follow the frequency of a chirp with a spectrogram."""
import numpy as np
from scipy.signal import ShortTimeFFT, chirp
from scipy.signal.windows import hann
fs = 4000
t = np.arange(0, 2, 1 / fs)
x = chirp(t, 200, 2, 1200)  # 500 Hz per second
S = ShortTimeFFT(hann(256, sym=False), hop=128, fs=fs, mfft=1024)
P = abs(S.stft(x))
times = S.t(x.size)
for when in (0.5, 1.0, 1.5):
    k = int(np.argmin(abs(times - when)))
    print(f"at {times[k]:.2f} s: seen {S.f[np.argmax(P[:, k])]:.0f} Hz, true {200 + 500 * times[k]:.0f} Hz")
