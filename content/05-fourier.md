Multiply the signal by a sine and a cosine of frequency $f$ and add everything up. If the signal holds that frequency, the products keep the same sign and the sum grows. If not, they cancel. Done for $N$ frequencies, this is the discrete Fourier transform:

$$X[k]=\sum_{n=0}^{N-1}x[n]\,e^{-j2\pi kn/N},\qquad f_k=\frac{k\,f_s}{N}$$

The **fast** Fourier transform gives exactly the same numbers with about $N\log_2N$ operations in place of $N^2$.

[lab:fourier]

Three rules help you to read a spectrum.

- **Resolution.** The bins are $f_s/N=1/T$ apart, where $T$ is the length of the record. To separate two tones 0.1 Hz apart you need at least 10 s. A higher sampling rate does not help.
- **Shape makes harmonics.** Sharp corners in time need high frequencies. A square wave holds the odd harmonics, with heights $1, \tfrac13, \tfrac15,\dots$
- **Phase carries position.** The amplitude says how much, the phase says where. Without the phase you cannot rebuild the signal.

> **Worked example.** $N=4096$ samples at $f_s=10$ kHz last 0.41 s. The bins are $10000/4096=2.44$ Hz apart. A 50 Hz tone falls at bin $50/2.44=20.5$, between two bins.

<details><summary>Check yourself: you append 4,096 zeros to the record. Is the resolution better now?</summary>

No. The curve is drawn at twice as many points, which helps to read a single peak, but two tones that were merged stay merged. Only a longer record separates them.
</details>

[code:05_fourier]
