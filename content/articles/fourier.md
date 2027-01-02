## Background

Joseph Fourier wrote in 1807, and in his book of 1822, that the heat in a bar can be described with a sum of sines, even if the start has jumps. Lagrange and others doubted it. Peter Dirichlet gave the first exact conditions in 1829. Henry Wilbraham in 1848 and Josiah Willard Gibbs in 1899 described the strange overshoot at jumps.

## The idea

Mix paints and the single colours are gone. With waves it is different: the recipe can be read from the mixture.

A **periodic** signal is a sum of sines whose frequencies are whole multiples of one base frequency. That is the **Fourier series**. The recipe is a list of numbers.

Now let the period grow. The lines move closer together. For a signal that never repeats they melt into a continuous curve. That is the **Fourier transform**.

How does one find the amount of one sine in the mixture? Multiply the signal by that sine and take the mean. Every other wave of the family gives as much plus as minus and cancels. Only the matching one stays.

## The mathematics

**Series.** For period $T$ and $f_0=1/T$:

$$x(t)=\sum_{k=-\infty}^{\infty}c_k\,e^{j2\pi kf_0t},\qquad c_k=\frac1T\int_T x(t)\,e^{-j2\pi kf_0t}\,dt$$

**Derivation of $c_k$.** Multiply the sum by $e^{-j2\pi mf_0t}$ and take the mean over one period. For $k\ne m$ the product turns a whole number of times, and its mean is zero. For $k=m$ it is 1. So only $c_m$ remains.

For real signals $c_{-k}=c_k^*$, and the amplitude of the harmonic $k\ge1$ is $2|c_k|$.

**Transform.** Put $T\to\infty$, $kf_0\to f$ and $c_kT\to X(f)$:

$$X(f)=\int_{-\infty}^{\infty}x(t)\,e^{-j2\pi ft}\,dt$$

**A square wave** of height $\pm1$ has only odd harmonics:

$$x(t)=\frac4\pi\left(\sin\omega_0t+\tfrac13\sin3\omega_0t+\tfrac15\sin5\omega_0t+\dots\right)$$

**How fast do the amplitudes fall?** With a jump, like $1/k$. With a corner but no jump, like $1/k^2$. Each further smooth derivative gives one more power. Smooth signals need few terms.

**Pairs worth knowing**

| Time | Frequency |
|---|---|
| box of width $\tau$ and height 1 | $\tau\operatorname{sinc}(f\tau)$ |
| $e^{-\pi t^2}$ | $e^{-\pi f^2}$ |
| $e^{-at}u(t)$, $a>0$ | $1/(a+j2\pi f)$ |
| $\delta(t)$ | 1 |
| $\cos2\pi f_0t$ | $\tfrac12\delta(f-f_0)+\tfrac12\delta(f+f_0)$ |

| Symbol | Meaning | Unit |
|---|---|---|
| $T,\ f_0$ | period, base frequency | s, Hz |
| $k$ | number of the harmonic | |
| $c_k$ | complex coefficient | of the quantity |
| $X(f)$ | density along the frequency axis | quantity/Hz |

**Assumptions.** Dirichlet: in one period the signal is bounded, with finitely many jumps and extremes. Then the series converges, at a jump to the middle of the jump.

## Step by step

By hand, for a series:

1. Find the period and $f_0$.
2. Use symmetry: even signals have only cosines, odd signals only sines. Equal halves with opposite sign mean only odd harmonics.
3. $c_0$ is the mean.
4. Integrate for $c_k$, piece by piece.
5. Check the speed of the fall: $1/k$ for jumps, $1/k^2$ for corners.
6. Add the first terms and compare with the signal.

## Try it

[lab:fourier]

## Programs

The program calculates the coefficients of a square wave by numerical integration, compares them with $4/(\pi k)$, and measures the overshoot.

[programs]

The overshoot beside the jump stays at about 9 % of the jump, with 9 terms and with 99. It only becomes narrower. Its exact limit is 8.95 %.

## Worked example

A pulse lasts $\tau=1$ ms and has the height 1. Its transform is $\tau\operatorname{sinc}(f\tau)$, with the first zero at $1/\tau=1$ kHz. Repeat the pulse every 10 ms and the spectrum becomes lines at multiples of 100 Hz. Their heights follow the same sinc curve: $c_k=0.1\operatorname{sinc}(0.1k)$. The tenth line, at 1 kHz, is missing. So the **shape** of one pulse gives the envelope, and the **repetition** gives the positions of the lines.

## Common errors

- **Comparing $c_k$ with an amplitude.** For real signals the amplitude is $2|c_k|$, because half of it stands at the negative frequency.
- **$f$ or $\omega$?** With $\omega$ the way back has the factor $1/2\pi$. Do not mix tables.
- **Blaming the program for the overshoot.** It belongs to the mathematics. Less of it comes from tapering the coefficients, not from more of them.
- **Using the transform on an endless random signal.** The integral does not exist. Use the power spectrum.

## Strengths and limits

Sines pass linear systems without changing their shape, so this recipe fits linear systems perfectly. The sines last for ever, though. One short event needs thousands of them, and its moment is hidden in their phases. For short events, [wavelets](#course-wavelets) are the better bricks.

## Compared with its relatives

| | Signal | Spectrum |
|---|---|---|
| Fourier series | continuous, periodic | lines |
| Fourier transform | continuous, not periodic | continuous |
| Transform of sequences (DTFT) | discrete, not periodic | continuous, periodic |
| [DFT](#topic-dft) | discrete, periodic | lines, periodic |

The rule behind the table: periodic on one side is discrete on the other.

## Where it is used

Harmonics of the mains. The sound of instruments: the same note with other $c_k$. The pattern behind a narrow slit in optics. Magnetic resonance scanners measure the Fourier transform of the body directly and calculate the picture from it.

## Exercises

<details><summary>1. Why has a signal with two equal half waves of opposite sign no even harmonics?</summary>

An even harmonic has the same value half a period later, while the signal has changed its sign. So the contributions of both halves cancel.
</details>
<details><summary>2. What is the mean power of the square wave, and how much of it is in the first harmonic?</summary>

The power is 1. The first harmonic has $(4/\pi)^2/2=0.81$, so 81 %.
</details>
<details><summary>3. A pulse becomes half as long. What happens to the first zero of its spectrum?</summary>

It moves to twice the frequency.
</details>

## In research

**Settled.** The question for which functions the series converges kept mathematicians busy for 150 years. Carleson answered a main part in 1966: for every function with finite energy it converges almost everywhere.

**Moving.** Fourier transforms on graphs, where sines are replaced by the eigenvectors of the network.

**Open.** Transforms for directed graphs that keep all the good properties.
