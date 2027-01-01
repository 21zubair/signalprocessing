Two records of the same wind, the same voice or the same motor are never equal. What stays the same are the **statistics**. A random process is described by its mean, its variance, and by how values at two moments belong together:

$$R_x[k]=\mathbb E\{x[n]\,x[n+k]\}$$

If these numbers do not change with time, the process is **stationary**. The spectrum of chapter 9 is nothing but the Fourier transform of $R_x$ (Wiener and Khinchin). White noise has $R_x[k]=0$ for every $k\neq0$, so its spectrum is flat.

To **estimate** is to guess a number from noisy data. A good estimator is right on average (unbiased) and steady (small variance). The mean of $N$ independent values has

$$\operatorname{var}(\bar x)=\frac{\sigma^2}{N}$$

If neighbouring samples are alike, $N$ must be replaced by the smaller number of independent values, $N_{\text{eff}}$. Forgetting this is the most frequent mistake with sensor data. For a first-order process with correlation $a$ between neighbours, $N_{\text{eff}}\approx N\,\dfrac{1-a}{1+a}$.

How good can an estimator become? The **Cramér-Rao bound** gives the floor. For the frequency of a sine in white noise the floor falls with $N^3$: a record twice as long is eight times better in variance.

[lab:average]

> **Worked example.** 1000 samples of a slow temperature with $a=0.9$ and $\sigma=2$ °C. $N_{\text{eff}}\approx1000\cdot0.1/1.9=53$. The standard error of the mean is $2/\sqrt{53}=0.27$ °C, and not $2/\sqrt{1000}=0.06$ °C.

<details><summary>Check yourself: you sample the same slow signal ten times faster. Does the mean become more precise?</summary>

Hardly. The new samples repeat what their neighbours already said. Only a longer record helps.
</details>

[code:17_random]
