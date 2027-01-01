A signal is a quantity that depends on something else, most often on time. Air pressure at a microphone, voltage on the skin, brightness along a row of an image and the letters of a gene are all signals. **Noise** is the part that you did not ask for. The same wave can be either one: mains hum is noise for a cardiologist and the signal for a grid engineer.

Four questions describe almost any signal.

| Question | One side | Other side |
|---|---|---|
| Is time continuous? | analog, $x(t)$ | sampled, $x[n]$ |
| Does it repeat? | periodic | not periodic |
| Can it be predicted? | deterministic | random |
| Do its statistics stay the same? | stationary | non-stationary |

The last row matters most in practice. An average spectrum describes a stationary signal well. It hides everything about a word, an earthquake or a machine that changes speed.

[lab:kinds]

## How strong is it?

The mean power of a signal is the mean of its square, and its root is the RMS value:

$$P=\frac1N\sum_{n=0}^{N-1}x[n]^2,\qquad x_{\mathrm{RMS}}=\sqrt{P}$$

Ratios of power are given in decibels, $10\log_{10}(P_1/P_2)$. For amplitudes the factor is 20, because power goes with the square.

> **Worked example.** A sine with amplitude 2 V lies in noise with a standard deviation of 0.5 V. Signal power is $2^2/2=2$, noise power is $0.5^2=0.25$, so the ratio is $2/0.25=8$, or $10\log_{10}8=9.0$ dB.

<details><summary>Check yourself: the noise doubles in amplitude. What happens to the ratio?</summary>

The noise power grows four times, so the ratio falls by $10\log_{10}4=6.0$ dB, from 9.0 to 3.0 dB.
</details>

[code:01_signal]
