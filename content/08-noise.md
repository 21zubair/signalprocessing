Average $N$ recordings of the same event. The event stays and independent noise shrinks by $\sqrt N$. To halve the noise you need four times as many recordings.

If you know the **shape** you are looking for, you can do better than averaging. Slide the shape $h$ along the signal and measure the match at every position:

$$r[m]=\sum_n x[n+m]\,h[n]$$

In white noise this **matched filter** gives the best possible ratio of peak to noise. It depends only on the energy of the pulse, not on its form. That is why radar and sonar send long chirps: much energy, and after correlation a short pulse.

[lab:matched]

Correlating a signal with itself gives the **autocorrelation**. It finds repetition, even in a signal too irregular for a clear line in the spectrum.

> **Worked example.** An evoked response of 2 µV lies in EEG noise of 20 µV. For a ratio of 2 the noise must fall to 1 µV, a factor of 20, so you need $20^2=400$ stimuli.

<details><summary>Check yourself: 400 averages give much less improvement than 20 times. Name two reasons.</summary>

The noise is not independent between recordings (mains hum locked to the stimulus, for example), or the response itself changes or shifts in time, so it blurs as you average.
</details>

[code:08_noise]
