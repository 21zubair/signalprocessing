A filter computes each output sample from recent inputs and, often, recent outputs:

$$y[n]=\sum_i b_i\,x[n-i]-\sum_{i\ge1}a_i\,y[n-i]$$

With only the $b$ terms it is **FIR**: always stable, and able to delay all frequencies equally. With $a$ terms it is **IIR**: much steeper for the same work, with a delay that depends on frequency.

[lab:filter]

Every filter trades three things against each other: how steep the edge is, how much it rings in time, and how late the output comes. A very narrow band-pass answers any shock with its own ringing, and it is easy to mistake that for a discovery.

Running a filter forward and then backward removes the delay. That needs the whole record, so it cannot work live. It also lets an event begin before it happened, which matters when you report an onset.

> **Worked example.** A Butterworth low-pass of order 4 falls by 24 dB per octave. With the edge at 100 Hz, 400 Hz is two octaves up: about 48 dB down, a factor of 250 in amplitude.

<details><summary>Check yourself: you remove 50 Hz hum from an ECG with a very sharp notch. The QRS complexes now have a ripple after them. Why?</summary>

The sharp QRS contains some 50 Hz. A very narrow notch has a long impulse response and rings at 50 Hz after each beat. Use a wider notch, or subtract a fitted sine.
</details>

[code:07_filters]
