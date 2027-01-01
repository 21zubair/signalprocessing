A fixed filter suits a fixed world. In a car, an aircraft or a phone call the path from noise to ear changes all the time. An **adaptive filter** changes its own coefficients until the error is small. The oldest and simplest rule is **LMS**:

$$y[n]=w^{\top}x[n],\qquad e[n]=d[n]-y[n],\qquad w\leftarrow w+\mu\,e[n]\,x[n]$$

$x$ is a reference that knows something about the noise, $d$ is the microphone with speech and noise, and $e$ is what is left: the speech. Look at the rule again. It is gradient descent, one sample at a time, the same rule that trains a neural network.

The step $\mu$ decides everything. Too small, and the filter is late. Too large, and it explodes. The safe range is

$$0<\mu<\frac{2}{L\,P_x}$$

with $L$ coefficients and input power $P_x$. **NLMS** divides by the power at every step and is the normal choice in practice. **RLS** converges faster and costs more. Headphones use **filtered-x LMS**, because the loudspeaker and the air sit between the filter and the ear.

[lab:lms]

> **Worked example.** $L=32$, input power 0.5. The limit is $2/(32\cdot0.5)=0.125$. Engineers take about a tenth, $\mu=0.0125$.

<details><summary>Check yourself: the canceller also removes the voice. Why?</summary>

Some voice has leaked into the reference microphone. The filter cannot know that it should stay. Move the microphone, or stop adapting while somebody speaks.
</details>

[code:18_adaptive]
