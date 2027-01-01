Slow events need long windows and fast events need short ones. A wavelet transform does this by itself. It takes one short oscillation $\psi$, stretches it by a scale $a$, and measures the match at every position $b$:

$$W(a,b)=\frac{1}{\sqrt a}\int x(t)\,\psi^*\!\left(\frac{t-b}{a}\right)dt$$

The blur in frequency is then a fixed **share** of the frequency, as with musical notes.

[lab:wavelet]

There are two kinds, for two purposes.

- The **continuous** transform is for looking. It is redundant and smooth, and the Morlet wavelet is the usual choice.
- The **discrete** transform is for working. It splits the signal into octaves with no redundancy, so you can change coefficients and go back. Setting small ones to zero removes noise and keeps edges sharp. JPEG 2000 compresses images this way.

> **Worked example.** With $f_s=12{,}000$ Hz, the detail levels of a discrete transform cover 3,000 to 6,000 Hz, 1,500 to 3,000 Hz, 750 to 1,500 Hz and so on. A resonance at 2,000 Hz sits in level 2.

<details><summary>Check yourself: a resonance sits at 3,000 Hz in this example. What is the difficulty?</summary>

It lies on the border between levels 1 and 2 and is split over both. Wavelet packets, another sampling rate or a band-pass placed by hand solve it.
</details>

[code:11_wavelets]
