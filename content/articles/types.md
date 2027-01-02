## Background

The classes come from several sciences. Joseph Fourier described periodic signals in the early nineteenth century. The theory of random signals grew in the 1930s and 1940s with Norbert Wiener and Aleksandr Khinchin, who tied correlation to the power spectrum. Cyclostationary signals, random with a hidden rhythm, were first studied for radio and later became a main tool for machines.

## The idea

Before you choose a method, sort the signal. Each of these questions rules some methods out.

| Question | One side | Other side | What depends on it |
|---|---|---|---|
| Is time continuous? | analog | discrete | integral or sum |
| Are the values continuous? | analog | digital, with a fixed number of bits | rounding error |
| Does it repeat? | periodic | aperiodic | line spectrum or continuous spectrum |
| Can it be predicted? | deterministic | random | formula or statistics |
| Do the statistics stay? | stationary | non-stationary | one spectrum or a spectrogram |
| Is the total energy finite? | energy signal | power signal | energy spectrum or power spectrum |
| One sensor or several? | single channel | multichannel | relations between channels |

A real signal is a mixture. A gearbox gives a periodic part from the teeth, a random part from friction, and knocks from damage.

## The mathematics

**Periodic.** $x(t)=x(t+T)$ for all $t$; the smallest $T>0$ is the period. In discrete time $x[n]=x[n+N]$ with a **whole** number $N$. So $\cos(\omega n)$ is periodic only if $\omega/2\pi$ is a fraction of whole numbers. The sequence $\cos(0.2\pi n)$ repeats every 10 samples, $\cos(n)$ never does.

**Energy and power.**

$$E=\int_{-\infty}^{\infty}|x(t)|^2\,dt,\qquad P=\lim_{T\to\infty}\frac1{2T}\int_{-T}^{T}|x(t)|^2\,dt$$

An energy signal has $0<E<\infty$, and then $P=0$. A power signal has $0<P<\infty$, and then $E=\infty$. The ramp $x(t)=t$ is neither.

**Even and odd.** Every signal splits in exactly one way:

$$x_e(t)=\tfrac12\big(x(t)+x(-t)\big),\qquad x_o(t)=\tfrac12\big(x(t)-x(-t)\big),\qquad x=x_e+x_o$$

Proof: the sum gives $x$, the first part does not change when $t$ becomes $-t$, and the second changes its sign. For real signals the energies add, $E=E_e+E_o$, because the product of an even and an odd function has the integral zero.

**Stationary, in the wide sense.** The mean is constant and the correlation depends only on the distance in time:

$$\mathrm{E}\{x(t)\}=\mu,\qquad \mathrm{E}\{x(t)\,x(t+\tau)\}=R(\tau)$$

It is **cyclostationary** if these averages are periodic in $t$ instead of constant.

| Symbol | Meaning |
|---|---|
| $T,\ N$ | period, in seconds or samples |
| $E,\ P$ | energy, mean power |
| $x_e,\ x_o$ | even and odd part |
| $\mathrm{E}\{\cdot\}$ | expected value, the average over all possible records |
| $\mu,\ R(\tau)$ | mean, autocorrelation at the lag $\tau$ |

## Step by step

1. Plot the whole record, then a short piece of it.
2. Look for repetition with the autocorrelation. Peaks at equal distance mean a period.
3. Cut the record into four parts. Compare mean, RMS and spectrum of the parts. If they differ more than chance allows, treat the signal as non-stationary.
4. Ask whether the speed or load changed during the record. If yes, step 3 is already answered.
5. Choose: spectrum for stationary, spectrogram or wavelets for changing, envelope spectrum for knocks with a rhythm.

## Try it

[lab:kinds]

## Programs

[programs]

## Worked example

Is $x(t)=e^{-2t}$ for $t\ge0$, and zero before, an energy or a power signal? $E=\int_0^\infty e^{-4t}dt=\tfrac14$. This is finite, so it is an energy signal and its mean power is zero. A sine of amplitude $A$ that never ends has $P=A^2/2$ and infinite energy, so it is a power signal. Any signal that you have really recorded is finite. The words describe the **model**, not the file.

## Common errors

- **Averaging what changes.** One spectrum of a run-up from 0 to 3,000 turns a minute shows a smear. Use a spectrogram or order tracking.
- **"It looks random, so it is random."** Chaos looks random and follows a rule. A surrogate test can help.
- **Believing that every sampled sine is periodic.** Only those with a rational ratio to the sampling rate.
- **Calling a signal stationary because the mean is constant.** The correlation must stay too.

## Strengths and limits

The classes lead quickly to a suitable method. They are ideals, however. No real signal is exactly periodic or exactly stationary, and a short record often cannot decide the question. Say "stationary over the ten seconds that I use", and you are usually on safe ground.

## Compared with its relatives

| Signal | Spectrum | Good first method |
|---|---|---|
| Periodic | lines at multiples of $1/T$ | [Fourier series](#topic-fourier), FFT over whole periods |
| Single event | continuous | energy spectrum, wavelets |
| Stationary random | continuous, must be averaged | [Welch's method](#course-psd) |
| Cyclostationary | continuous, with rhythm in the envelope | [envelope spectrum](#course-envelope) |
| Non-stationary | changes with time | [spectrogram](#course-timefreq) |

## Where it is used

Machine diagnosis separates periodic gear signals from cyclostationary bearing signals, and the two need different tools. Brain research speaks of stationary pieces of a few seconds. Radio receivers recognise a modulation by its cyclostationary rhythm.

## Exercises

<details><summary>1. What is the period of cos(0.3πn)?</summary>

$0.3\pi N$ must be a multiple of $2\pi$: $N=20k/3$. The smallest whole number is $N=20$, which holds three waves.
</details>
<details><summary>2. Split x(t) = eᵗ into its even and odd part.</summary>

$x_e=\cosh t$ and $x_o=\sinh t$.
</details>
<details><summary>3. Is white noise an energy or a power signal?</summary>

A power signal: its mean power is constant and not zero, so its energy is infinite.
</details>

## In research

**Settled.** The power spectrum and the autocorrelation of a stationary signal are a Fourier pair.

**Moving.** Cyclostationary tools for machines that change speed (the tutorial of Antoni 2009 explains the basis).

**Open.** Reliable tests of stationarity for short records.
