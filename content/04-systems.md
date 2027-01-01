A room, a cable, a filter and a bridge all take a signal in and give one out. If the system is **linear** (twice the input gives twice the output, and sums pass through as sums) and **time-invariant** (it behaves the same tomorrow), its answer to a single click describes it completely. This is the **impulse response** $h$.

Any signal is a row of clicks of different heights. Each one starts its own copy of $h$, and the copies add up:

$$y[n]=\sum_k x[k]\,h[n-k]$$

[lab:conv]

In the frequency domain the same operation is a multiplication, $Y(f)=X(f)\,H(f)$. That has two consequences. A linear system can never create a frequency that was not in the input. And long convolutions are faster through the Fourier transform.

> **Worked example.** $x=[1,2,1]$ and $h=[1,1]$ give $y=[1,\,2+1,\,1+2,\,1]=[1,3,3,1]$. The length is $3+2-1=4$.

<details><summary>Check yourself: you put 100 Hz into an amplifier and find 100, 200 and 300 Hz at the output. What do you know?</summary>

It is not linear, or it is being driven into clipping. A linear system would only change the size and phase of the 100 Hz tone.
</details>

[code:04_systems]
