A **convolutional layer** is chapter 4 again: a filter slides over the signal. The difference is that nobody designs the filter. The network learns it. A first layer on vibration often learns band filters, a first layer on ECG learns something like the shape of a beat.

$$y[n]=\phi\Big(\sum_k h[k]\,x[n-k]+b\Big)$$

Pooling or strides lower the sampling rate, as in chapter 2, and the same rule holds: lower the rate without a filter and you get aliasing.

How much of the signal does one output see? The **receptive field** must cover the pattern you look for. With $L$ layers of kernel $k$ and dilation doubling each time, it is $1+(k-1)(2^L-1)$ samples.

**Recurrent** networks carry a state from sample to sample. **Attention** lets each piece of the signal look at every other piece:

$$\operatorname{softmax}\!\Big(\frac{QK^{\top}}{\sqrt d}\Big)V$$

It costs time that grows with the square of the length. **State space models** such as Mamba are learned linear systems with a gate, and their cost grows only in proportion to the length.

What to choose? For less than a few thousand examples: features of chapter 15 and a random forest or an SVM. For records with local patterns: a small one-dimensional CNN. For long context and much data: attention or state space models, best with pre-training.

[lab:field]

> **Worked example.** Kernel 3, 8 layers, dilation 1, 2, 4, …, 128. Receptive field $1+2\cdot255=511$ samples. At 5.12 kHz this is 0.1 s: one turn of a shaft at 600 rpm.

<details><summary>Check yourself: why may a CNN on spectrograms do better than one on raw samples when data are few?</summary>

The Fourier transform has already done the work of the first layers. The network needs to learn less.
</details>

[code:22_deep]
