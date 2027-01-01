In an image the variable is position, and frequency is counted in cycles per pixel or per millimetre. Smooth areas are low frequencies and edges are high ones. The transform runs over the rows and then over the columns:

$$F(u,v)=\sum_{x}\sum_{y}f(x,y)\,e^{-j2\pi(ux/M+vy/N)}$$

[lab:image2d]

Everything from the earlier chapters returns. Too few pixels give aliasing, seen as moiré on a striped shirt. A hard cut in frequency rings beside every edge. Blur is a convolution, and undoing it divides by small numbers and so raises the noise.

Some machines measure in this domain directly. A magnetic resonance scanner records $F(u,v)$ and never sees the image itself. A computed tomography scanner records shadows, and each shadow gives one line through the centre of $F$.

> **Worked example.** A camera has pixels of 5 µm. The highest pattern it can show is one line pair per two pixels: $1/(2\cdot0.005)=100$ line pairs per millimetre.

<details><summary>Check yourself: the centre of k-space is measured well and the outer part is missing. What does the MRI image look like?</summary>

Contrast is right and the image is blurred, with faint ripples at edges. Low frequencies carry the brightness and high ones the detail.
</details>

[code:14_images]
