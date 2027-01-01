Take one FFT of random noise and the result jumps wildly from bin to bin. A longer record does not calm it. It only gives more jumping bins. The standard deviation of each value is as large as the value itself.

Welch's method cuts the record into segments, windows each one, and averages their power. With $K$ independent segments the scatter falls by $\sqrt K$, and the resolution becomes $1/T_{\text{segment}}$. Detail and calm are traded against each other.

[lab:welch]

The result is a **density**, in units squared per hertz. Integrate it over a band to get the power in that band. This makes noise comparable between instruments. The height of a pure tone in a density plot is not: it grows with the length of the segment.

> **Worked example.** A record of 60 s at 256 Hz with segments of 2 s gives a resolution of 0.5 Hz. With half overlap there are 59 segments. They are not fully independent, so the scatter falls by roughly $\sqrt{59/1.06}\approx7.5$.

<details><summary>Check yourself: a colleague reports "alpha power rose by 30 %" from one 2-second FFT before and one after. What do you say?</summary>

A single estimate has a scatter of about 100 %. A change of 30 % means nothing until it is averaged over many segments, and repeated.
</details>

[code:09_psd]
