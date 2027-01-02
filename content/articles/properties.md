## Background

Heinrich Hertz showed electromagnetic waves in the late 1880s, and the unit of frequency carries his name. The decibel comes from telephone engineering of the 1920s: one tenth of a bel, named after Alexander Graham Bell. It was made to add up the losses along a cable instead of multiplying them.

## The idea

A sine wave is described by three numbers.

- **Amplitude:** how high it goes, measured from the middle.
- **Frequency:** how many waves pass in a second. The **period** is the time for one wave.
- **Phase:** where in the wave you are at time zero.

Any other signal needs more numbers. For its strength, use peak, RMS, power or energy, and say which one you mean. For its spread over the frequencies, use the **bandwidth**.

## The mathematics

$$x(t)=A\cos(2\pi f t+\varphi),\qquad T=\frac1f,\qquad \omega=2\pi f$$

A phase is the same thing as a shift in time: $\varphi=-2\pi f t_0$ moves the wave to the right by $t_0$. The same shift in time is a **larger phase at higher frequency**.

**From data.** Write the wave as $x=a\cos\omega t+b\sin\omega t$. Over a whole number of periods, cosine and sine are orthogonal, so each part is found by a product and a mean:

$$a=\frac2N\sum_n x[n]\cos\omega t_n,\qquad b=\frac2N\sum_n x[n]\sin\omega t_n,\qquad A=\sqrt{a^2+b^2},\qquad \varphi=\operatorname{atan2}(-b,\,a)$$

**Strength.** For a sine the mean of $\cos^2$ is one half, so

$$P=\frac{A^2}{2},\qquad x_{\mathrm{RMS}}=\frac{A}{\sqrt2}\approx0.707\,A$$

**Decibels** compare two powers, or two amplitudes of the same kind:

$$L=10\log_{10}\frac{P_1}{P_2}=20\log_{10}\frac{A_1}{A_2}$$

| Ratio of amplitudes | Ratio of powers | Level |
|---|---|---|
| 1.41 | 2 | 3 dB |
| 2 | 4 | 6 dB |
| 10 | 100 | 20 dB |
| 1000 | 1,000,000 | 60 dB |

| Symbol | Meaning | Unit |
|---|---|---|
| $A$ | amplitude | of the quantity |
| $f,\ \omega$ | frequency, angular frequency | Hz, rad/s |
| $T$ | period | s |
| $\varphi$ | phase | rad |
| $P$ | mean power | quantity² |
| $L$ | level | dB |

**Assumption.** The formulas for $a$ and $b$ need whole periods. Otherwise use least squares, or a window.

## Step by step

1. Remove the mean.
2. Find the frequency: from zero crossings for a clean wave, from the spectrum for a noisy one.
3. Cut the record to whole periods.
4. Calculate $a$, $b$, then $A$ and $\varphi$.
5. Subtract the wave. What is left is noise. Its RMS value tells you how good the description is.

## Try it

Amplitude, noise and averaging decide together how clearly a wave can be seen.

[lab:snr]

## Programs

The program hides amplitude, frequency and phase in a record and finds them again.

[programs]

## Worked example

European mains has 230 V RMS at 50 Hz. The amplitude is $230\sqrt2=325$ V, so from the lowest to the highest point it is 650 V. One wave lasts 20 ms. A device that switches 2 ms after the zero crossing acts at a phase of $360°\cdot2/20=36°$.

## Common errors

- **Peak, peak-to-peak or RMS?** They differ by factors of 2 and 2.83 for a sine. Always write which one.
- **10 or 20 in the decibel?** 10 for power, 20 for amplitude.
- **The crest 1.414 for everything.** It holds for a sine only. Knocking bearings reach 5 or more.
- **Phase without a reference.** A phase is always relative to a time zero or to another signal.
- **Period and window mixed up.** A record of 1.3 periods gives wrong amplitudes with the simple formula.

## Strengths and limits

Amplitude, frequency and phase describe a sine fully. They say little about a knock, a word or noise. For those, use the spectrum, the crest factor, the kurtosis or an entropy. An RMS value is steady and easy to compare with limits in standards, but it hardly reacts to one short knock in a long record.

## Compared with its relatives

| Measure | Reacts to | Does not show |
|---|---|---|
| Peak | one single large value | how often it comes |
| RMS | total power | short events |
| Crest factor, peak/RMS | knocks | size |
| [Kurtosis](#features) | rare large values | rhythm |
| [Spectrum](#topic-domains) | frequencies | the moment |

## Where it is used

Limits for vibration of machines are given as RMS velocity. Hearing protection uses sound levels in decibels. Three-phase power, radar and noise cancelling live from exact phases: an error of 10° in phase already limits the cancelling of a tone to about 15 dB.

## Exercises

<details><summary>1. A wave has a period of 4 ms. What are f and ω?</summary>

$f=250$ Hz and $\omega=1571$ rad/s.
</details>
<details><summary>2. Two sources of the same power, not related to each other, sound together. How much louder in dB?</summary>

The powers add: twice the power is 3 dB more.
</details>
<details><summary>3. Check the 15 dB in the text: cancel cos(ωt) with a copy that is wrong by 10°.</summary>

The rest has the amplitude $2\sin(5°)=0.174$, and $20\log_{10}0.174=-15.2$ dB.
</details>

## In research

**Settled.** The best possible accuracy of frequency, amplitude and phase of a sine in white noise is known from the Cramér-Rao bound. The variance of the frequency falls with the cube of the length of the record.

**Moving.** Instantaneous frequency of signals with several changing parts.

**Open.** A definition of instantaneous frequency that everybody accepts for mixtures.
