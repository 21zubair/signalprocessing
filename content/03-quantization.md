A converter with $B$ bits has $2^B$ levels over its range $R$. Rounding to the nearest level makes an error of at most half a step, $\Delta=R/2^B$. If the signal is busy enough, this error behaves like noise with a power of $\Delta^2/12$. For a sine that fills the range:

$$\mathrm{SNR}\approx 6.02\,B+1.76\ \text{dB}$$

[lab:quant]

Each extra bit gives 6 dB, but only if the signal uses the range. A signal that fills a hundredth of it loses $20\log_{10}100=40$ dB, almost seven bits. Setting the gain well is often worth more than buying a better converter.

The opposite mistake is worse. A signal beyond the range is **clipped**, and clipping makes harmonics that were never there.

> **Worked example.** A 12-bit converter reaches $6.02\cdot12+1.76=74$ dB at full scale. With a signal at a quarter of the range, 12 dB are lost and 62 dB remain.

<details><summary>Check yourself: why add a little noise before rounding a very weak signal?</summary>

A signal smaller than half a step always rounds to the same level and disappears. With noise added it crosses the step some of the time, and averaging recovers it. The trick is called dither.
</details>

[code:03_quantization]
