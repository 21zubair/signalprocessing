The transform treats your record as one period of an endless signal. If the record does not hold whole periods, the end and the beginning do not meet, and that jump spreads power over all bins. This is **leakage**. It can bury a weak tone beside a strong one.

A window fades the record in and out, so that the ends meet. The price is a wider peak.

| Window | Width of the peak (bins, to the first zeros) | Highest side lobe | Use it for |
|---|---|---|---|
| Rectangular | 2 | −13 dB | whole periods, transients that fit in the record |
| Hann | 4 | −31 dB | the normal choice |
| Blackman | 6 | −58 dB | weak tone beside a strong one |
| Flat top | 10 | about −93 dB | reading the exact height of a tone |

[lab:window]

A window also lowers the sum of the samples, so the spectrum must be divided by that sum. Forgetting this is why two programs so often disagree by a factor of two.

> **Worked example.** Two tones at 100 and 103 Hz, recorded with a Hann window. The peaks must be about 4 bins apart to be clearly separate, so $4/T\le3$ Hz and $T\ge1.33$ s.

<details><summary>Check yourself: when is no window the right choice?</summary>

When the record holds a whole number of periods, as in power analysis over exactly 10 mains cycles, or when a short event starts and ends within the record. A window would then only make the peak wider or cut off the event.
</details>

[code:06_windows]
