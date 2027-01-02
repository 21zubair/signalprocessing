## Background

George Campbell and Karl Willy Wagner built the first electric wave filters around 1915 for telephone lines. Stephen Butterworth described in 1930 the filter with the flattest pass band. James McClellan and Thomas Parks showed in 1972 how a computer finds the best filter with linear phase. Most digital filters of today are children of these two ideas.

## The idea

A coffee filter keeps the grounds and lets the coffee through. A signal filter separates by **frequency**.

| Type | Lets through | Example |
|---|---|---|
| Low-pass | slow parts | remove hiss |
| High-pass | fast parts | remove drift |
| Band-pass | one range | choose a radio station |
| Band-stop, notch | all but one range | remove mains hum |

The simplest filter is an average of the last few samples. Quick wobbles cancel, slow changes stay: a low-pass. All digital filters do the same with cleverer weights. There are two families:

- **FIR** (finite impulse response): a weighted sum of the last inputs. It forgets everything after a fixed time.
- **IIR** (infinite impulse response): also uses its own last outputs. One click rings on for ever, in theory. It needs far fewer calculations.

## The mathematics

$$y[n]=\sum_{k=0}^{M}b_k\,x[n-k]-\sum_{k=1}^{N}a_k\,y[n-k]$$

Without the second sum it is an FIR filter. Put in $x[n]=e^{j\omega n}$. The output is the same wave, multiplied by the **frequency response**:

$$H(e^{j\omega})=\frac{\sum_k b_k\,e^{-j\omega k}}{1+\sum_k a_k\,e^{-j\omega k}},\qquad \omega=2\pi f/f_s$$

$|H|$ is the gain, and the angle of $H$ is the phase shift. The **group delay** $\tau_g=-d\angle H/d\omega$ says by how many samples a group of waves comes late.

**Windowed-sinc design.** An ideal low-pass with edge $f_c$ has the impulse response $\frac{2f_c}{f_s}\operatorname{sinc}(2f_cn/f_s)$. It is endless, so cut it to $M+1$ values, move it to the middle and multiply by a window:

$$h[n]=\frac{2f_c}{f_s}\operatorname{sinc}\!\left(\frac{2f_c}{f_s}\Big(n-\frac M2\Big)\right)w[n]$$

With a Hamming window the stop band lies about 53 dB down, and the change from pass to stop is about $3.3f_s/M$ wide. Symmetric weights give **linear phase**: every frequency is delayed by exactly $M/2$ samples, and the shape stays.

**Butterworth:** $|H(f)|^2=\dfrac{1}{1+(f/f_c)^{2N}}$. At the edge the gain is always $-3$ dB. Above it falls by about $6N$ dB when the frequency doubles.

**Stability.** An IIR filter is stable if all roots of $1+\sum a_kz^{-k}$ lie inside the unit circle. FIR filters are always stable.

| Symbol | Meaning |
|---|---|
| $b_k,\ a_k$ | forward and feedback coefficients |
| $M,\ N$ | order of the forward and feedback part |
| $f_c$ | edge frequency |
| $w[n]$ | window |
| $\tau_g$ | group delay in samples |

**Assumption.** Pass and stop must be separated in frequency. If signal and noise share the same band, a filter of this kind cannot part them.

## Step by step

1. Look at the spectrum. Mark what must stay and what must go.
2. Write down: pass edge, stop edge, allowed ripple, needed damping.
3. Must it work live? Must the shape stay? Choose FIR or IIR (table below).
4. Calculate the order from the width of the transition.
5. Design, and **plot the frequency response** before you use it.
6. Filter a test signal. Look at the start, at the delay and at what was removed.

## Try it

Compare both families with the same edge. Watch the shape of the step, and the number of products for each sample.

[lab:firiir]

## Programs

An FIR low-pass is built from the formula and compared with a one-line IIR filter.

[programs]

## Worked example

A bridge moves at 0.5 to 8 Hz, and lorries cause noise above 15 Hz. The rate is 200 Hz. The pass edge is 8, the stop edge 15, so the transition is 7 Hz wide and the middle is 11.5 Hz. With a Hamming window: $M=3.3\cdot200/7=94$. The delay is 47 samples, 0.235 s. For a report this does not matter. For a live alarm with less delay, take a Butterworth filter of order 8, which reaches about 32 dB at 15 Hz if its edge is at 9.4 Hz.

## Common errors

- **Edges divided wrongly.** Many functions expect the edge relative to $f_s/2$. Give the sampling rate when the function allows it.
- **Forgetting the delay.** Compared with an unfiltered channel, everything comes late.
- **Forward-backward filtering in a live system.** It needs the future. It also doubles the decibels and lets an effect appear before its cause.
- **High orders as one polynomial.** Round-off makes them unstable. Use second-order sections (`sos`).
- **Believing the first samples.** The filter starts from zero and needs time to settle.

## Strengths and limits

Filters are cheap, well understood and work sample by sample. They cannot separate what lies in the same band. A very sharp filter rings in time: the sharper the edge, the longer the ringing. This is the [limit for both domains](#topic-domains) again.

## Compared with its relatives

| | FIR | IIR |
|---|---|---|
| Stable | always | must be checked |
| Linear phase | easy | only approximately, or forward-backward |
| Coefficients for a sharp edge | many | few |
| Delay | $M/2$, constant | small, changes with frequency |
| Typical use | measuring, audio, radio | control, sensors, real time |

| IIR design | Pass band | Stop band | Sharpness |
|---|---|---|---|
| Butterworth | flat | falls smoothly | lowest |
| Chebyshev I | ripple | falls smoothly | higher |
| Chebyshev II | flat | ripple | higher |
| Elliptic | ripple | ripple | highest |
| Bessel | flat, soft | falls slowly | lowest, best shape |

## Where it is used

Before every converter and after it. In heart monitors, from 0.05 to 150 Hz for diagnosis. In loudspeakers, to divide the sound between large and small cones. In [bearing diagnosis](#course-envelope), to choose the band in which the knocks ring.

## Exercises

<details><summary>1. What is the gain of a 5-point average at a fifth of the sampling rate?</summary>

Zero. Five samples hold exactly one wave, and its mean is zero.
</details>
<details><summary>2. y[n] = 0.9 y[n−1] + 0.1 x[n]. What is the gain at 0 Hz and at fs/2?</summary>

At 0 Hz: $0.1/(1-0.9)=1$. At $f_s/2$: $0.1/(1+0.9)=0.053$, which is $-25.6$ dB. A low-pass.
</details>
<details><summary>3. An FIR filter has 101 symmetric coefficients, the rate is 1 kHz. How large is the delay?</summary>

50 samples, so 50 ms.
</details>

## In research

**Settled.** The Parks-McClellan method finds the linear-phase filter with the smallest largest error.

**Moving.** Filters trained together with a network. SincNet, for example, learns only the two edges of each band-pass.

**Open.** Design rules with guarantees for very short word lengths and for filters on graphs.
