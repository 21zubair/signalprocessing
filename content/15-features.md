One second of vibration at 20 kHz is 20,000 numbers, and the next second has 20,000 different ones, although the machine is the same. A **feature** is a number that stays the same when nothing important changes, and moves when something does.

Good features come from knowing how the signal is made. Ask in this order:

1. **What changes physically?** Stiffness, rate, energy, regularity.
2. **Where does it show?** In the level, in a band, in the envelope, in the order of the values.
3. **What else moves it?** Speed, load, gain, temperature, the person. Divide it out or measure it too.

[lab:features]

| You expect | Try |
|---|---|
| more energy | RMS, band power |
| rare shocks | kurtosis, crest factor, envelope spectrum |
| a shift in rate | dominant or median frequency |
| more or less order | entropy, spectral flatness |
| a changed shape | skewness, template match, wavelet energies |

Then choose. Features that follow each other add little, and a score against the label finds the useful ones. Do the choosing **inside** the training data only. The next chapter shows why.

> **Worked example.** A sine has kurtosis 1.5 and Gaussian noise 3. One shock that lasts 1 % of the record with ten times the standard deviation of the noise raises it to about $\frac{3(0.99+0.01\cdot10^4)}{(0.99+0.01\cdot100)^2}\approx77$, while the RMS only rises by 41 %.

<details><summary>Check yourself: as damage grows, kurtosis rises and later falls again. Why?</summary>

At first there are few, separate shocks. When they become frequent they overlap, and the signal looks like strong Gaussian noise, whose kurtosis is 3. RMS keeps rising. Use the two together.
</details>

[code:15_features]
