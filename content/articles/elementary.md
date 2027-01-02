## Background

Oliver Heaviside used the step to study telegraph lines at the end of the nineteenth century. Paul Dirac made the impulse a tool of physics around 1930. Mathematicians at first objected, because no ordinary function is zero everywhere except at one point and still has the area one. Laurent Schwartz gave it a clean basis around 1950 with the theory of distributions.

## The idea

A few simple signals are used again and again, for two reasons. They are **test signals:** feed one into a system, and the output shows its character. And they are **building blocks:** larger signals are sums of them.

- **Impulse:** one click. It asks: what does the system do with one single event?
- **Step:** switched on and left on. It asks: how fast does the system follow, and does it overshoot?
- **Ramp:** grows evenly. It asks: does the system keep up?
- **Exponential:** grows or dies by the same factor in each step. Everything that empties, cools or discharges does this.
- **Sinusoid:** turns for ever. Linear systems change only its size and phase.

## The mathematics

In discrete time:

$$\delta[n]=\begin{cases}1&n=0\\0&\text{otherwise}\end{cases}\qquad u[n]=\begin{cases}1&n\ge0\\0&n<0\end{cases}\qquad r[n]=n\,u[n]\qquad x[n]=a^n u[n]$$

Each comes from the one before by a running sum, and back by a difference:

$$u[n]=\sum_{k=-\infty}^{n}\delta[k],\qquad \delta[n]=u[n]-u[n-1],\qquad r[n]=\sum_{k=-\infty}^{n-1}u[k]$$

In continuous time the impulse is defined by what it does under an integral, the **sifting property**:

$$\int_{-\infty}^{\infty}x(t)\,\delta(t-t_0)\,dt=x(t_0)$$

The discrete version writes any signal as a sum of clicks. It is the first line of the proof of convolution:

$$x[n]=\sum_k x[k]\,\delta[n-k]$$

The exponential and the sinusoid are one family, by **Euler's formula**:

$$e^{j\omega t}=\cos\omega t+j\sin\omega t,\qquad \cos\omega t=\tfrac12\left(e^{j\omega t}+e^{-j\omega t}\right)$$

With a complex number $s=\sigma+j\omega$ the signal $e^{st}$ covers all cases: constant, growing, dying, turning, and turning while it dies.

| Symbol | Meaning |
|---|---|
| $\delta[n],\ \delta(t)$ | impulse in discrete and continuous time |
| $u,\ r$ | unit step, unit ramp |
| $a$ | factor from one sample to the next; $\lvert a\rvert<1$ dies away |
| $\sigma,\ \omega$ | rate of growth, angular frequency |
| $j$ | imaginary unit, $j^2=-1$ |

**Careful:** $\delta[n]$ has the height 1. $\delta(t)$ has the **area** 1 and no height. Its unit is 1/s if $t$ is in seconds.

## Step by step

How to write a signal with these blocks, for example a pulse that is 1 from $n=3$ to $n=7$:

1. Mark each place where something changes: up at 3, down after 7, so at 8.
2. Put a step at each change, with the sign and size of the change.
3. Add: $x[n]=u[n-3]-u[n-8]$.
4. Check one value in each part: $n=0$ gives 0, $n=5$ gives 1, $n=9$ gives $1-1=0$.

## Try it

[lab:basic]

## Programs

[programs]

## Worked example

A capacitor is charged to 5 V and discharges over a resistor with $RC=0.1$ s: $v(t)=5\,e^{-t/0.1}u(t)$. Sampled at 100 Hz it becomes $v[n]=5\,a^n u[n]$ with $a=e^{-0.01/0.1}=0.905$. After 0.1 s, ten samples later, the voltage is $5\cdot0.905^{10}=1.84$ V. That is 37 % of the start, as it must be after one time constant.

## Common errors

- **Treating $\delta(t)$ as a number.** $\delta(0)$ has no value. Only integrals over it do.
- **Off by one.** The ramp is zero at $n=0$. The pulse above ends at 7, so the step down is at 8.
- **$u[0]$ in continuous time.** Books use 0, ½ or 1. It matters only if something else happens at the same point.
- **A real impulse of height 1.** A hammer blow has a width. It is a good impulse only if it is much shorter than the answer of the structure.

## Strengths and limits

With these signals, linear systems can be calculated on paper, and one measurement describes the whole system. In practice a true impulse needs a great force in a very short time and can damage the object, so a slow sweep or noise is often used instead. For nonlinear systems the answer to a click does not predict the answer to other signals.

## Compared with its relatives

| Test signal | Good for | Weak point |
|---|---|---|
| Impulse, hammer | quick, all frequencies at once | little energy, much noise |
| Step | rise time, overshoot | little energy at high frequencies |
| Sine sweep | much energy, shows nonlinearity | slow |
| White noise | easy to make, robust | needs averaging |

## Where it is used

Hammer tests on bridges and machine tools. Step tests in every control room. A clap of the hands shows the echo of a hall. Exponentials describe batteries, drugs in the blood and the decay of nuclei. Calculations with alternating current use $e^{j\omega t}$.

## Exercises

<details><summary>1. Write the sequence 0, 0, 2, 2, 2, 5, 5, 5 … (starting at n = 0) with steps.</summary>

$2u[n-2]+3u[n-5]$.
</details>
<details><summary>2. What is the sum over all n of 0.5ⁿ u[n]?</summary>

The geometric series gives $1/(1-0.5)=2$.
</details>
<details><summary>3. What is ∫ cos(πt) δ(t − 1) dt?</summary>

By sifting, $\cos(\pi)=-1$.
</details>

## In research

**Settled.** Distributions make the impulse exact.

**Moving.** Signals built from a few pulses at unknown times can be sampled far below the classical rate, because only the times and heights are unknown.

**Open.** The best test signal for a structure that is slightly nonlinear and may be excited only a little.
