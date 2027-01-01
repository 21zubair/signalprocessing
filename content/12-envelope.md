AM radio, a beating pair of strings, breathing in an ECG and a damaged bearing have one thing in common: a fast **carrier** whose size changes slowly. The slow part is the message, and a plain spectrum shows it only as small side bands.

Shift all components by a quarter period with the Hilbert transform $\mathcal H$ and join both into one complex signal. Its length is the envelope and its speed of rotation the momentary frequency:

$$z(t)=x(t)+j\,\mathcal H\{x\}(t),\qquad e(t)=|z(t)|,\qquad f_i(t)=\frac{1}{2\pi}\frac{d}{dt}\arg z(t)$$

[lab:envelope]

This works for **one** carrier at a time. Band-pass first, then take the envelope. Without the filter, the envelope of a mixture means nothing in particular.

> **Worked example.** A carrier at 3,000 Hz has side bands at 2,892, 3,108, 2,784 and 3,216 Hz. The spacing is 108 Hz, so the amplitude changes 108 times per second. At a shaft speed of 30 turns per second that is 3.6 events per turn, typical for the outer ring of a ball bearing.

<details><summary>Check yourself: the envelope spectrum has a strong line at exactly the shaft speed. Is a bearing damaged?</summary>

Not by itself. Imbalance, a bent shaft or a gear can modulate once per turn. Bearing defects give lines that are not whole multiples of the speed.
</details>

[code:12_envelope]
