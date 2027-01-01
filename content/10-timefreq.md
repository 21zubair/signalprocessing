A spectrum of a whole song tells you which notes occur and nothing about their order. The **short-time Fourier transform** moves a window along the signal and takes a spectrum at each place. Its squared size is the spectrogram.

$$S(t,f)=\left|\int x(\tau)\,w(\tau-t)\,e^{-j2\pi f\tau}\,d\tau\right|^2$$

The window length $T$ sets both scales. Details in time are blurred to about $T$ and details in frequency to about $1/T$. No window escapes this:

$$\sigma_t\,\sigma_f\ \ge\ \frac{1}{4\pi}$$

[lab:stft]

Choose the length from the question. For speech 25 ms shows the formants, and 5 ms shows each opening of the vocal folds. Neither picture is the correct one.

> **Worked example.** A chirp rises by 1,000 Hz per second. In a window $T$ it moves by $1000\,T$ Hz and the resolution is $1/T$. Both are equal at $T=1/\sqrt{1000}\approx32$ ms. This window draws the thinnest line.

<details><summary>Check yourself: two clicks 3 ms apart and two tones 20 Hz apart are in one recording. Which window shows both?</summary>

None. The clicks need less than 3 ms and the tones at least 50 ms. Make two spectrograms, or use a method with several resolutions.
</details>

[code:10_timefreq]
