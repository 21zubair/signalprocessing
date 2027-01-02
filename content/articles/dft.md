## Background

Carl Friedrich Gauss used the trick around 1805 to interpolate the paths of asteroids. It was printed only after his death and forgotten. James Cooley and John Tukey found it again in 1965. Heideman, Johnson and Burrus traced the story in 1984. Few algorithms have changed technology as much.

## The idea

The **discrete Fourier transform** (DFT) is the Fourier transform for a computer. It takes $N$ numbers and returns $N$ numbers: how much of each of $N$ frequencies is inside.

Calculated directly, each of the $N$ results needs all $N$ samples, so $N^2$ products. For one million samples that is a million million.

The **fast Fourier transform** (FFT) is not another transform. It gives the same result with far less work. The trick: a DFT of length $N$ can be put together from two DFTs of half the length, one of the even and one of the odd samples. Halve again and again, and the work falls to about $N\log_2N$. One million samples then need about 20 million steps instead of a million million.

## The mathematics

$$X[k]=\sum_{n=0}^{N-1}x[n]\,W_N^{kn},\qquad W_N=e^{-j2\pi/N},\qquad x[n]=\frac1N\sum_{k=0}^{N-1}X[k]\,W_N^{-kn}$$

Bin $k$ belongs to the frequency $f_k=k\,f_s/N$ for $k\le N/2$. The bins above are the negative frequencies. The distance between bins is

$$\Delta f=\frac{f_s}{N}=\frac1T$$

**Derivation of radix-2.** Split the sum into even and odd $n$, and use $W_N^{2kn}=W_{N/2}^{kn}$:

$$X[k]=\underbrace{\sum_{m}x[2m]\,W_{N/2}^{km}}_{E[k]}+W_N^k\underbrace{\sum_{m}x[2m+1]\,W_{N/2}^{km}}_{O[k]}$$

$E$ and $O$ repeat after $N/2$, and $W_N^{k+N/2}=-W_N^k$. So one product serves two results:

$$X[k]=E[k]+W_N^kO[k],\qquad X[k+\tfrac N2]=E[k]-W_N^kO[k]$$

This pair is called a **butterfly**. There are $\log_2N$ levels with $N/2$ products each, in total $\frac N2\log_2N$.

| Symbol | Meaning |
|---|---|
| $N$ | number of samples |
| $T=N/f_s$ | length of the record in seconds |
| $k$ | number of the bin |
| $W_N$ | turning factor, a step of $1/N$ of a circle |
| $E,\ O$ | transforms of the even and odd samples |

**Assumption.** The DFT treats the record as one period of an endless repetition. If the end does not fit the beginning, a jump arises, and with it [leakage](#course-windows).

**Scaling.** For a real sine on a bin, the amplitude is $2|X[k]|/N$. With a window, divide by the sum of the window instead of $N$.

## Step by step

1. Choose $N$ from the resolution: $N\ge f_s/\Delta f$.
2. Subtract the mean, and multiply by a window.
3. Calculate the FFT. For real signals use the real version and keep bins 0 to $N/2$.
4. Build the frequency axis $k f_s/N$.
5. Scale: divide by the sum of the window, and multiply by 2, but not bin 0 and bin $N/2$.
6. Test with a sine of known height before you trust the scale.

## Try it

Move the strong tone away from a whole bin and see how it floods its neighbours.

[lab:window]

## Programs

A direct DFT, an FFT in ten lines, and the library give the same result. The program counts the products.

[programs]

## Worked example

Four samples: $x=[1,2,3,4]$. Even: $[1,3]$ gives $E=[4,-2]$. Odd: $[2,4]$ gives $O=[6,-2]$. With $W_4^0=1$ and $W_4^1=-j$:

$X[0]=4+6=10$, $X[1]=-2+2j$, $X[2]=4-6=-2$, $X[3]=-2-2j$.

Check: $X[0]$ is the sum of the samples, 10. For a real signal $X[3]=X[1]^*$. Both are right.

## Common errors

- **Frequency axis one bin wrong.** Bin 0 is 0 Hz. MATLAB counts from 1, so bin $k$ is at index $k+1$.
- **No factor 2**, or the factor 2 also at 0 Hz.
- **"Zero padding improves the resolution."** It only draws the curve more finely.
- **Very awkward lengths.** Modern libraries are fast for all lengths, but products of 2, 3, 5 and 7 are fastest. A large prime can be several times slower.
- **Circular convolution.** A product of two DFTs convolves in a circle. Add zeros up to the length $N+M-1$ first.

## Strengths and limits

The FFT is exact, fast and in every library, and it also makes convolution, correlation and power spectra fast. It is limited to equally spaced samples and equally spaced frequencies, and a short record cannot separate close lines. If you need only a few bins, the [Goertzel algorithm](#methods-goertzel) is cheaper.

## Compared with its relatives

| Algorithm | Lengths | Idea |
|---|---|---|
| Cooley-Tukey, radix 2 | powers of 2 | even and odd samples |
| Mixed radix | products of small numbers | split by any factor |
| Good-Thomas | factors without a common divisor | no turning factors |
| Rader, Bluestein | primes, any | rewrite as a convolution |
| [Goertzel](#methods-goertzel) | any, few bins | recursion for one frequency |
| Sparse FFT | large, few lines | random sampling |

## Where it is used

Digital radio and mobile networks run an FFT for each symbol. Spectrum analysers, music recognition, the multiplication of very large numbers, and the search for pulsars all rest on it. Magnetic resonance pictures appear quickly because of it.

## Exercises

<details><summary>1. fs = 1,000 Hz and N = 500. Which frequency has bin 37?</summary>

$37\cdot1000/500=74$ Hz.
</details>
<details><summary>2. How many complex products need the direct DFT and the radix-2 FFT for N = 1,024?</summary>

$1024^2=1{,}048{,}576$ and $512\cdot10=5{,}120$: 205 times fewer.
</details>
<details><summary>3. What is the DFT of a single 1 at n = 0?</summary>

1 in every bin. A click contains all frequencies equally.
</details>

## In research

**Settled.** $N\log N$ algorithms exist for every length, also for primes.

**Moving.** Sparse Fourier transforms (Hassanieh and others 2012) are faster if only a few lines matter. FFTW (Frigo and Johnson 2005) showed how a program can search for the fastest plan on each computer.

**Open.** Nobody has proved that order $N\log N$ is necessary in general, and nobody has found a faster way.
