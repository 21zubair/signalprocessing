## Background

For a long time signals were processed with coils, capacitors and amplifiers. In 1965 the fast Fourier transform made spectra cheap on computers, and in the years around 1980 single-chip signal processors brought the calculations into telephones and machines. Today the word covers everything between the sensor and the decision, in hardware, in software and in neural networks.

## The idea

A sensor rarely gives what you want to know. It gives what you want to know, mixed with other things and written in an unhandy form. Signal processing does one of five jobs:

1. **Clean:** remove noise and disturbance.
2. **Transform:** show the same content in another form, for example as frequencies.
3. **Measure:** turn a long record into a few numbers.
4. **Decide:** choose between possible causes.
5. **Code:** store or send the signal with fewer bits, or safely.

Most real chains do several of these, one after the other. Each step can only lose information about the cause, never add it. The art is to lose what does not matter.

## The mathematics

A processing step is a **system**, a rule $\mathcal{T}$ that turns an input into an output, $y=\mathcal{T}\{x\}$. Two properties make life easy:

$$\mathcal{T}\{a x_1+b x_2\}=a\,\mathcal{T}\{x_1\}+b\,\mathcal{T}\{x_2\}\qquad\text{(linear)}$$

$$y[n]=\mathcal{T}\{x[n]\}\;\Rightarrow\;y[n-k]=\mathcal{T}\{x[n-k]\}\qquad\text{(time-invariant)}$$

A system with both is called LTI. One short measurement describes it completely, the answer $h$ to a single click:

$$y[n]=\sum_k h[k]\,x[n-k]$$

Why: every signal is a sum of shifted and scaled clicks. Linearity lets you treat them one at a time, and time-invariance says that each one gives the same answer, only later.

The sentence "processing cannot add information" is a theorem. If $S\to Y\to Z$, so that $Z$ is calculated from $Y$ alone, then the mutual informations obey $I(S;Z)\le I(S;Y)$.

| Symbol | Meaning |
|---|---|
| $\mathcal{T}$ | the system |
| $a,b$ | any two numbers |
| $h[n]$ | impulse response |
| $S,Y,Z$ | cause, measurement, processed result |
| $I$ | mutual information, in bits |

**Assumptions.** Real systems are linear only in a range. A loudspeaker at full power and a clipped amplifier are not.

## Step by step

1. Write the question in one sentence, with the decision that depends on it.
2. List what reaches the sensor: the wanted cause, other causes, noise.
3. Find a property in which they differ: frequency, time, shape, direction, statistics.
4. Choose the step that separates by this property.
5. Test the chain on signals for which you know the answer.
6. Test it on recordings that you did not use while building it.

## Try it

A weak pulse hides in noise. Compare the raw record with the output of a filter that knows the shape.

[lab:matched]

## Programs

A slow movement is covered by mains hum of 50 Hz. A moving average over exactly one period of the hum removes it, and a count then gives the answer.

[programs]

The average over 20 samples lasts 20 ms, one full wave of 50 Hz, so the hum adds up to zero. The slow wave loses less than 1 % of its height.

## Worked example

A pump stands beside a noisy fan. The fan hums at 24 Hz and its multiples. A worn pump bearing gives short knocks that ring at 3,000 Hz, 90 times a second. Separate by frequency: a band-pass around 3,000 Hz removes the fan. The knocks remain, but the answer is in their rhythm. So take the envelope, and then its spectrum. A line at 90 Hz says "bearing". The chain is: clean, transform, transform, decide.

## Common errors

- **Starting with the method.** "Let us use wavelets" is not a plan. Ask first what separates the wanted from the unwanted.
- **Filtering away the answer.** Look at what you remove, not only at what stays.
- **Tuning on the test.** If you change the chain until the test looks good, the test is part of the training.
- **Wrong order.** Filter before you reduce the sampling rate. Afterwards it is too late.

## Strengths and limits

A short chain of known steps is fast, can be explained and needs few examples. It fails when nobody can name the property that separates the cases. There, learned methods win, if there are enough examples from the real conditions. In both cases the sensor sets the limit: what it did not catch, no processing can bring back.

## Compared with its relatives

| Field | Main question | Typical tool |
|---|---|---|
| Signal processing | What is in this signal? | filter, transform, estimator |
| Control | How do I make the system do what I want? | feedback |
| Statistics | What can be concluded, and how surely? | model, test |
| Machine learning | Which rule explains these examples? | trained model |
| Communications | How do I send bits through this channel? | modulation, code |

The borders are soft. A Kalman filter belongs to three of them.

## Where it is used

In a telephone call alone: echo removal, noise reduction, coding, error correction, equalising of the radio channel, and a beam towards the nearest mast. See the [fields](#fields) and the branches of [engineering](#eng).

## Exercises

<details><summary>1. Is y[n] = x[n] + 1 a linear system?</summary>

No. For a linear system, input zero must give output zero. Here it gives 1.
</details>
<details><summary>2. Is y[n] = n·x[n] linear? Is it time-invariant?</summary>

It is linear. It is not time-invariant: the same click gives a larger answer when it comes later.
</details>
<details><summary>3. The hum is 60 Hz and the rate is 1,000 Hz. Why does a moving average not remove it fully?</summary>

One period is 16.67 samples, not a whole number. Use three periods, exactly 50 samples, or a notch filter.
</details>

## In research

**Settled.** LTI systems are fully understood, and processing cannot add information about the cause.

**Moving.** Algorithms unrolled into networks (Monga and others 2021) keep the structure of a classical method and learn its numbers.

**Open.** Guarantees for learned chains that are as strong as those for linear ones.
