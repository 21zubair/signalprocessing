A computer keeps values at the instants $t=n/f_s$. Nothing is lost if the signal holds no frequency at or above half the sampling rate. This limit, $f_s/2$, is the **Nyquist frequency**.

A tone above the limit does not vanish. It comes back at a wrong, lower frequency:

$$f_{\text{seen}}=\left|f-f_s\cdot\mathrm{round}(f/f_s)\right|$$

This is **aliasing**. The samples of the two tones are identical, so no program can repair it afterwards. The cure is an analog low-pass filter before the converter.

[lab:alias]

Engineers leave a margin, because real filters need room to fall. Speech at 16 kHz carries sound up to roughly 7 to 7.5 kHz. Vibration instruments often sample at 2.56 times the highest frequency of interest.

> **Worked example.** A fan blade passes at 130 Hz and the camera runs at 100 frames per second. $130/100$ rounds to 1, so the eye sees $|130-100|=30$ Hz.

<details><summary>Check yourself: you sample at 1,000 Hz and see a peak at 200 Hz. Name three true frequencies that fit.</summary>

200 Hz, 800 Hz ($1000-200$) and 1,200 Hz ($1000+200$). Sample again at a different rate: the true one stays where it is and the aliases move.
</details>

[code:02_sampling]
