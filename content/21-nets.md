A neuron is a small filter with a bend. It forms a weighted sum and sends it through a curve:

$$y=\phi(w^{\top}x+b),\qquad \phi(u)=\max(0,u)$$

Without the bend, many layers would collapse into one. With it, a network with one hidden layer that is wide enough can come close to any continuous function. The theorem does not say how to find the weights. That is the work of **training**.

Training has four steps, repeated many times. Run the data forward. Measure the error with a loss. Run the error backward with the chain rule (**backpropagation**). Move every weight a little downhill:

$$w\leftarrow w-\eta\,\frac{\partial L}{\partial w}$$

For two classes the loss is the cross-entropy, and its slope at the output is simply $p-y$: prediction minus truth.

Three curves tell you almost everything. If the error on the training data stays high, the network is too small or the step is wrong. If it falls while the error on the validation data rises, the network learns by heart: stop, take more data, or make it simpler. If both fall, go on.

[lab:neuron]

> **Worked example.** One neuron, $w=0.5$, $x=2$, no bias, target 1, squared error $L=\tfrac12(wx-1)^2$. Output $1.0$, error 0, slope 0: nothing changes. With $w=0.8$ the output is 1.6, the slope is $(1.6-1)\cdot2=1.2$, and with $\eta=0.1$ the new weight is $0.68$.

<details><summary>Check yourself: a network reaches 100 % on training data and 60 % on new data. What is the first thing to do?</summary>

Compare with a simple model on the same split, and check the split. Then more data, fewer weights, or stronger regularisation.
</details>

[code:21_nets]
