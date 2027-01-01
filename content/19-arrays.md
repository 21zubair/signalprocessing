One microphone hears **what**. Several hear **where** as well. A wave from the side reaches the sensors one after another. For a row with distance $d$ and angle $\theta$ the delay between neighbours is

$$\tau=\frac{d\,\sin\theta}{c}$$

Undo these delays and add: the wave from $\theta$ grows, the others do not. That is a **delay-and-sum beamformer**, a filter in space. With $M$ sensors and independent noise the power ratio improves by the factor $M$, or $10\log_{10}M$ dB.

Space has its own sampling theorem. The sensors must be closer than half a wavelength, $d<\lambda/2$. Otherwise a wave from one direction looks like a wave from another: aliasing in space, called grating lobes.

An array also has its own resolution, about $\lambda/(Md)$ radians. Adaptive beamformers (**MVDR**) use the covariance matrix $R$ to place zeros on disturbers:

$$w=\frac{R^{-1}a}{a^{H}R^{-1}a}$$

**MUSIC** goes further and separates directions that are closer than the beam is wide, if you know how many there are. The same mathematics serves radar, sonar, ultrasound, mobile radio, radio telescopes and EEG.

[lab:beam]

> **Worked example.** Speech up to 4 kHz, $c=343$ m/s. $\lambda=86$ mm, so $d<43$ mm. Eight microphones at 40 mm give $10\log_{10}8=9$ dB against independent noise.

<details><summary>Check yourself: why does a small array hardly point at 100 Hz?</summary>

The wavelength is 3.4 m. All sensors see nearly the same pressure, so there is no delay to use.
</details>

[code:19_arrays]
