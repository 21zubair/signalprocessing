## Background

Edmund Whittaker studied in 1915 how to draw the smoothest curve through equally spaced points. Harry Nyquist found in 1928 how many independent pulses a second a telegraph line can carry. Vladimir Kotelnikov in 1933 and Claude Shannon in 1949 stated the theorem in the form that engineers use. The names of all of them are attached to it, depending on the country.

## The idea

A computer cannot store a curve, only numbers. So we measure the curve at regular moments. Does something get lost between the points?

The surprising answer: **nothing**, if the curve cannot change faster than a certain limit. Between two samples a slow signal has no room for a surprise. The samples then fix the whole curve.

If the signal is too fast, it does not simply disappear. It puts on a mask: after sampling it looks like a slower one. This is **aliasing**. In films it makes wheels turn backwards.

## The mathematics

Sampling every $T_s=1/f_s$ seconds is a product with a train of impulses. In frequency this becomes a sum of copies of the spectrum, one at each multiple of $f_s$:

$$X_s(f)=f_s\sum_{k=-\infty}^{\infty}X(f-k f_s)$$

If $X(f)=0$ for $|f|\ge B$, the copies do not overlap as long as

$$f_s>2B$$

Then a low-pass filter takes out the original copy. In time, this filter is an interpolation with sinc functions:

$$x(t)=\sum_{n=-\infty}^{\infty}x[n]\,\operatorname{sinc}\!\left(\frac{t-nT_s}{T_s}\right),\qquad \operatorname{sinc}(u)=\frac{\sin\pi u}{\pi u}$$

**Why two tones look the same.** For a whole number $k$,

$$\cos\big(2\pi(f+kf_s)\,nT_s\big)=\cos(2\pi f nT_s+2\pi kn)=\cos(2\pi f nT_s)$$

So every tone of frequency $f$ appears at

$$f_{\text{seen}}=\big|f-f_s\,\mathrm{round}(f/f_s)\big|$$

| Symbol | Meaning | Unit |
|---|---|---|
| $f_s$ | sampling rate | Hz |
| $B$ | highest frequency in the signal | Hz |
| $2B$ | Nyquist rate: property of the **signal** | Hz |
| $f_s/2$ | Nyquist frequency: property of the **sampling** | Hz |
| $k$ | number of the copy | |

**Assumptions.** The signal has no content at or above $B$. No signal of finite length obeys this exactly, so there is always a little aliasing. The sum runs over all samples, past and future.

## Step by step

1. Find the highest frequency $B$ that your question needs.
2. Find out what else is there above it. Those parts will fold down.
3. Choose $f_s$ above $2B$ with room for a real filter. 2.56 times $B$ is common in vibration analysis.
4. Put an **analog** low-pass filter before the converter. It must be strong enough at $f_s-B$, because this is where the first harmful frequency folds onto $B$.
5. Sample.
6. Test with a tone above $f_s/2$. Nothing should appear below.

## Try it

[lab:alias]

## Programs

The program shows the mask, and then rebuilds a wave between its samples.

[programs]

At 40 Hz the two tones of 10 Hz and 30 Hz give the same numbers. No program can tell them apart afterwards.

## Worked example

Music is sampled at 44.1 kHz. The ear hears to about 20 kHz, so $2B=40$ kHz. The filter has the space from 20 kHz to $44.1-20=24.1$ kHz to become strong. An ultrasonic cleaner at 30 kHz, not filtered away, would appear at $44.1-30=14.1$ kHz, clearly audible.

## Common errors

- **Filtering after sampling.** The mask is already on. The filter must come first.
- **Sampling exactly at $2B$.** A sine at $f_s/2$ can be hit at its zeros each time. The sign in the theorem is $>$.
- **Taking every tenth sample of a file.** That is sampling again. Filter first, or use a function that does, such as `decimate`.
- **Confusing the rate with the accuracy.** More samples a second do not make each value better. That is [quantization](#course-quantization).
- **Connecting the samples with straight lines** and judging the signal by that. Close to the limit the picture looks broken, although the samples are complete.

## Strengths and limits

The theorem is exact and tells you in one line what to buy. Its price: the signal must be band-limited, and the exact rebuilding needs endless sinc functions. Real converters use short filters and some reserve. For signals that are wide but mostly empty, the rule asks for more than necessary.

## Compared with its relatives

| Method | Needs | Rate | Price |
|---|---|---|---|
| Uniform sampling | band below $B$ | $>2B$ | simple |
| Band-pass sampling | band from $f_1$ to $f_2$ | can be close to $2(f_2-f_1)$ | rate must fit the band |
| Oversampling, sigma-delta | nothing more | 64 times and more | digital filter |
| [Compressed sensing](#course-sparse) | few active frequencies | near the number of unknowns | heavy calculation |

## Where it is used

In every converter. Telephone: 8 kHz. Music: 44.1 and 48 kHz. Bearings: 20 to 50 kHz. Oscilloscopes: thousands of millions a second. Cameras sample in space, and the coloured stripes on a fine shirt are aliasing.

## Exercises

<details><summary>1. A tone of 70 Hz is sampled at 100 Hz. Where does it appear?</summary>

$|70-100|=30$ Hz.
</details>
<details><summary>2. A wheel with 8 equal spokes turns 3 times a second, filmed at 24 pictures a second. What do you see?</summary>

The pattern repeats $8\cdot3=24$ times a second, exactly the rate of the pictures. The wheel seems to stand still.
</details>
<details><summary>3. The signal lies between 90 and 100 kHz. Is 20.5 kHz enough?</summary>

Look for a whole number $m$ with $2f_2/m\le f_s\le 2f_1/(m-1)$. For $m=9$ this is from 22.2 to 22.5 kHz, for $m=10$ it is from 20 to 20 kHz. So 20.5 kHz does not fit: part of the band folds over itself. A rate of 22.3 kHz works.
</details>

## In research

**Settled.** The theorem, and its extension to other spaces of smooth functions (see the review of Unser 2000).

**Moving.** Sampling by events, one-bit converters, and sampling of signals with few degrees of freedom.

**Open.** Practical sampling theorems for signals that are known only through examples.
