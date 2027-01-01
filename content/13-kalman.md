A filter from chapter 7 knows frequencies. A **Kalman filter** knows how the quantity can move. It repeats two steps. First it predicts the next value and admits that its uncertainty has grown. Then it measures and moves part of the way towards the measurement:

$$\hat x=\hat x^-+K\,(z-\hat x^-),\qquad K=\frac{P^-}{P^-+R}$$

$P^-$ is the variance of the prediction and $R$ the variance of the measurement. A bad sensor (large $R$) gives a small gain $K$ and the filter trusts the model. A bad model gives a large gain and the filter follows the sensor.

[lab:kalman]

For linear systems with Gaussian noise of known size, no other estimator has a smaller mean squared error. In real work the sizes $Q$ and $R$ are not known, and choosing them is most of the task. One test is to look at the surprises $z-\hat x^-$: they should look like white noise. If they do not, the model is missing something.

> **Worked example.** The prediction is 20.0 °C with variance 0.5, and the sensor says 21.0 °C with variance 1.5. $K=0.5/(0.5+1.5)=0.25$. The estimate is 20.25 °C and its variance $(1-0.25)\cdot0.5=0.375$, smaller than both.

<details><summary>Check yourself: after an hour the filter ignores every measurement. What happened?</summary>

$Q$ is too small. $P$ shrank towards zero, and with it the gain. The filter is sure of itself and wrong. Give the process more noise.
</details>

[code:13_kalman]
