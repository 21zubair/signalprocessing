## Background

Isaac Newton spread sunlight with a prism into colours and called the result a spectrum. In the early nineteenth century Joseph Fourier claimed that any shape can be made from sines, which many of his colleagues did not believe. In the twentieth century, spectrum analysers made the second view as ordinary as the oscilloscope.

## The idea

Listen to a chord on a piano. The ear does not hear the air pressure going up and down. It hears three notes. Both descriptions are complete and describe the same sound.

- The **time domain** shows *when*: the value at each moment.
- The **frequency domain** shows *how often*: how much of each sine is inside.

Nothing is lost in going from one to the other, and nothing is new. But a question that is hard on one side is often easy on the other. Two tones on top of each other are a tangle in time and two separate lines in frequency. One click is a clear moment in time and a flat plateau in frequency.

## The mathematics

The way there and the way back:

$$X(f)=\int_{-\infty}^{\infty}x(t)\,e^{-j2\pi ft}\,dt,\qquad x(t)=\int_{-\infty}^{\infty}X(f)\,e^{j2\pi ft}\,df$$

$X(f)$ is complex. Its magnitude says how much, its angle says with which phase. Three rules carry most of the daily work:

| In time | In frequency | In words |
|---|---|---|
| $x(t-t_0)$ | $X(f)\,e^{-j2\pi ft_0}$ | a delay changes only the phase |
| $(h*x)(t)$ | $H(f)\,X(f)$ | filtering is a simple product |
| $x(at)$ | $\frac1{\lvert a\rvert}X(f/a)$ | shorter in time is wider in frequency |

**Energy is the same on both sides** (Parseval):

$$\int|x(t)|^2dt=\int|X(f)|^2df$$

**Both cannot be narrow.** With $\sigma_t$ and $\sigma_f$ as the standard deviations of $|x|^2$ and $|X|^2$,

$$\sigma_t\,\sigma_f\ge\frac1{4\pi}$$

Only the Gaussian reaches the limit. For a record of $T$ seconds this has a practical form: two tones can be told apart if they are at least about $1/T$ apart.

| Symbol | Meaning | Unit |
|---|---|---|
| $X(f)$ | spectrum | quantity/Hz |
| $*$ | convolution | |
| $a$ | factor of time stretching | none |
| $\sigma_t,\sigma_f$ | spread in time and in frequency | s, Hz |

**Assumptions.** The integrals exist for energy signals. For endless waves one uses [Fourier series](#topic-fourier), for random signals the [power spectrum](#course-psd).

## Step by step

1. Plot the signal in time. Note events, jumps and changes.
2. Subtract the mean.
3. Choose the length $T$. It must hold the lowest frequency several times and give the resolution $1/T$ that you need.
4. Multiply by a window, calculate the FFT and scale it so that a sine of amplitude $A$ shows a line of height $A$.
5. Read the lines. Ask of each one: which part of the system moves at this rhythm?
6. If the signal changed during $T$, go on to the spectrogram.

## Try it

Bring the two tones close together and make the record shorter. At some point the eye can no longer separate them, and the spectrum cannot either.

[lab:domains]

## Programs

[programs]

Parseval holds to the last digit. This is a good check for every scaling that you program yourself.

## Worked example

A motor turns at 1,480 turns a minute, so $1480/60=24.67$ Hz. A vibration record shows lines at 24.7 Hz and 49.3 Hz, and a third one at 50 Hz. The first is the shaft. The second is twice the shaft, a typical sign of a misaligned coupling. The third is the mains. The second and third are 0.67 Hz apart, so the record must last longer than $1/0.67=1.5$ s. In practice, with a window, take 4 s.

## Common errors

- **Looking at only one side.** A knock every second looks like a grass of lines in the spectrum. One look at the time plot explains it.
- **Zero padding for more resolution.** It draws more points on the same curve. Only a longer record separates closer lines.
- **Comparing heights with different scalings.** Amplitude, power and power density are different things.
- **Ignoring the phase.** Two signals with the same magnitude can look completely different. Most of the shape of a picture is in the phase.

## Strengths and limits

The spectrum separates steady sources perfectly and turns filtering into a product. It is blind to the moment: a melody and the same notes played backwards have the same magnitude. When time **and** frequency matter, use both together.

## Compared with its relatives

| View | Sees | Does not see | Use it for |
|---|---|---|---|
| Time | moments, shapes, limits | mixed rhythms | knocks, clipping |
| Frequency | steady rhythms | moments | motors, mains, tones |
| [Time-frequency](#course-timefreq) | how rhythms change | the finest detail of either | speech, run-up, whales |
| [Envelope](#course-envelope) | the rhythm of knocks | the ringing itself | bearings |

## Where it is used

Motors and gears are read from their lines. Chemists recognise molecules from spectra. Astronomers find planets by a tiny regular wobble. Digital radio places its data directly on thousands of frequencies.

## Exercises

<details><summary>1. Two tones are 0.1 Hz apart. How long must the record be?</summary>

At least 10 s, and with a Hann window about 20 s.
</details>
<details><summary>2. You play a recording twice as fast. What happens to the spectrum?</summary>

All frequencies double. The spectrum is stretched by two.
</details>
<details><summary>3. A filter removes everything above 1 kHz. Can it let through a click of 0.1 ms?</summary>

Not as it was. A bandwidth of 1 kHz needs times of the order of 1 ms. The click comes out lower and about ten times as long.
</details>

## In research

**Settled.** The limit for the product of both widths.

**Moving.** Methods that place several steady tones more sharply than $1/T$ because they assume that there are only a few.

**Open.** How sharp one can be in practice with noise and an unknown number of tones.
