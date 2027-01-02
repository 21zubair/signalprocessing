## Background

People used signals long before they had a theory: drums, smoke, flags. The electric telegraph of the nineteenth century made the question exact. How fast can a wire carry symbols, and what spoils them? Harry Nyquist (1928) and Claude Shannon (1948) answered it. Since then "signal" has meant any quantity that carries information about something else.

## The idea

Take anything that can be measured and that changes: the pressure at a microphone, the voltage on the skin, the height of the sea. Write down its value at each moment. The list of values is the signal.

Mathematically a signal is a **function**. It takes a place on an axis and returns a value.

- The axis is often time, but it can also be position along a rail, a pixel in an image, or a base in a gene.
- The value is often one number. It can also be several: three accelerometers give three numbers at each moment.

A signal is not the thing itself. It is the thing seen through a sensor. The sensor adds its own errors and misses whatever is too fast, too slow or too small for it.

**Noise** is everything in the record that you did not ask for. The same wave can be both: mains hum is noise to a cardiologist and the signal to a grid engineer.

## The mathematics

A signal in continuous time and one in discrete time are written

$$x:\mathbb{R}\to\mathbb{R},\; t\mapsto x(t)\qquad\text{and}\qquad x:\mathbb{Z}\to\mathbb{R},\; n\mapsto x[n]$$

If the second comes from sampling the first every $T_s$ seconds, then $x[n]=x(nT_s)$. A usual model of a measurement is

$$y[n]=x[n]+w[n]$$

To describe a record of $N$ samples in a few numbers, use

$$\bar x=\frac1N\sum_{n=0}^{N-1}x[n],\qquad x_{\mathrm{RMS}}=\sqrt{\frac1N\sum_{n=0}^{N-1}x[n]^2},\qquad E=T_s\sum_{n=0}^{N-1}x[n]^2$$

| Symbol | Meaning | Unit |
|---|---|---|
| $t$ | time | s |
| $n$ | number of the sample | none |
| $T_s,\ f_s=1/T_s$ | sampling interval and rate | s, Hz |
| $x,\ w,\ y$ | wanted signal, noise, measured signal | of the quantity |
| $\bar x$ | mean, the constant part | of the quantity |
| $x_{\mathrm{RMS}}$ | root of the mean square, the effective strength | of the quantity |
| $E$ | energy of the record | quantity² · s |

**Assumptions.** The model $y=x+w$ says that noise is added and does not depend on the signal. That is good for the heat noise of an amplifier. It is wrong for light at low levels, where the noise grows with the signal.

## Step by step

1. Name the quantity and its unit.
2. Name the axis: time, position, or something else.
3. Write down how the record was made: sensor, sampling rate, number of bits.
4. Plot it. Look for jumps, flat tops and gaps before you calculate anything.
5. Calculate mean and RMS, and check that they are possible values.
6. Decide what is signal and what is noise **for your question**.

## Try it

Change the shape, the frequency and the noise. Watch which numbers stay the same.

[lab:generator]

## Programs

The program makes one second of a ringing bell, a wave that dies away, and measures it.

[programs]

Both lines of the energy agree: the sum over samples is close to the integral that one can solve by hand.

## Worked example

A sensor gives 0.2, 1.1, 0.4 and −0.9 V at $f_s=100$ Hz. The mean is $(0.2+1.1+0.4-0.9)/4=0.2$ V. The mean square is $(0.04+1.21+0.16+0.81)/4=0.555$ V², so the RMS value is 0.745 V. The energy is $0.01\cdot2.22=0.0222$ V²s. The constant part carries $0.2^2=0.04$ of the 0.555 V², about 7 % of the power.

## Common errors

- **No sampling rate.** A list of numbers without $f_s$ has no seconds and no hertz. Store the rate in the file.
- **No unit.** "The amplitude is 0.3" says nothing. Volts, g and pascal differ by more than words.
- **Forgetting the constant part.** An offset makes the RMS value large and hides the changes. Remove the mean if the question is about changes.
- **Trusting a flat top.** Values that stay at the largest number of the converter are clipped. Nothing repairs them fully.

## Strengths and limits

Treating very different things as one kind of object is the strength of the idea: a filter designed for radio also works on a heart. The limit is the same point. The mathematics does not know what the numbers mean. A perfect calculation on a badly fixed sensor gives a perfect wrong answer.

## Compared with its relatives

| Word | What it is | Example |
|---|---|---|
| Signal | values along an axis | voltage of a microphone |
| Data | any recorded facts, order not important | a table of patients |
| Time series | a discrete signal in time, often slow | daily temperature |
| Information | what the signal tells you that you did not know | "the valve leaks" |
| System | something that turns one signal into another | an amplifier, a room |

## Where it is used

Everywhere that a sensor exists. The [49 fields](#fields) of this site go from tides with one wave in twelve hours to gamma rays with more than $10^{19}$ waves in a second.

## Exercises

<details><summary>1. Is a photograph a signal? What is its axis?</summary>

Yes. It has two axes, the row and the column. The value is a brightness, or three numbers for red, green and blue.
</details>
<details><summary>2. A record has a mean of 3 V and an RMS value of 5 V. How strong is the changing part?</summary>

Mean squares add: $5^2=3^2+s^2$, so $s=4$ V.
</details>
<details><summary>3. You double the sampling rate of the same bell. What happens to the RMS value and to the sum of squares?</summary>

The RMS value stays almost the same. The plain sum of squares doubles, because there are twice as many samples. This is why the energy contains the factor $T_s$.
</details>

## In research

**Settled.** Information can be measured in bits, and every noisy channel has a highest rate at which it can carry them (Shannon 1948).

**Moving.** Signals on graphs and surfaces instead of a time axis, and sensors that report only changes.

**Open.** How to measure the information that matters for a task, not the information in total.
