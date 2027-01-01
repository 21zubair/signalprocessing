The sampling theorem asks for two samples per period of the highest frequency. It assumes nothing else. Often we know more: the signal is **sparse**. Written in the right basis, only a few numbers are not zero. A photograph is sparse in wavelets, a vowel in sines, a bearing fault in its few lines.

Then far fewer measurements can be enough. We look for the sparsest signal that agrees with them:

$$\min_x\ \tfrac12\|y-Ax\|_2^2+\lambda\|x\|_1$$

The sum of absolute values $\|x\|_1$ pulls small entries to exactly zero. The simplest solver, **ISTA**, repeats two steps: one step downhill, then a soft threshold that cuts everything below $\lambda/L$.

For $k$ non-zero values among $n$, about $k\log(n/k)$ random measurements are enough. This is **compressed sensing**. It made MRI faster, and it works in radar, in astronomy and in cameras with a single pixel.

If each step of ISTA becomes a layer and the thresholds are learned, the result is a network with few parameters that knows the physics: **deep unfolding**.

[lab:sparse]

> **Worked example.** $n=256$, $k=5$. $5\cdot\ln(256/5)\approx20$. In practice a few times more are taken, here about 60 to 80 measurements instead of 256.

<details><summary>Check yourself: the method is used on white noise. What happens?</summary>

Noise is not sparse in any basis. The result is a few strong lines that look convincing and mean nothing. Always test whether the signal is sparse at all.
</details>

[code:20_sparse]
