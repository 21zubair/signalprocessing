"""The DFT from its formula, the FFT from its idea, and the library."""
import numpy as np
count = 0
def my_fft(x):                              # length must be a power of two
    global count
    N = len(x)
    if N == 1:
        return x
    E, O = my_fft(x[0::2]), my_fft(x[1::2])
    w = np.exp(-2j * np.pi * np.arange(N // 2) / N)
    count += N // 2                         # one product for each butterfly
    return np.concatenate([E + w * O, E - w * O])
print("DFT of 1 2 3 4:", ", ".join(f"{v.real:.0f}{v.imag:+.0f}j" for v in my_fft(np.array([1, 2, 3, 4], complex))))
N = 1024
n = np.arange(N)
x = np.sin(2 * np.pi * 100 * n / N) + 0.3 * np.cos(2 * np.pi * 300 * n / N) + 0.1
W = np.exp(-2j * np.pi * np.outer(n, n) / N)
count = 0
direct, fast, library = W @ x, my_fft(x.astype(complex)), np.fft.fft(x)
print(f"largest difference direct and fast {np.abs(direct - fast).max():.6f}, fast and library {np.abs(fast - library).max():.6f}")
print(f"products: direct {N * N}, fast {count}, ratio {N * N / count:.1f}")
A = np.abs(fast[:N // 2]) / N
A[1:] *= 2
print("lines:", ", ".join(f"bin {k} height {A[k]:.2f}" for k in np.flatnonzero(A > 0.05)))
