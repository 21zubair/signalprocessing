Labels are expensive, signals are not. **Self-supervised learning** uses the signal as its own teacher: hide a part and guess it, or decide whether two pieces come from the same record. The network that has learned this is then adapted to a task with few labels. Trained on very much data, it is called a **foundation model**.

**Transfer** means that knowledge moves. The danger is a shift: another machine, another clinic, another speed. Write down what changes, $p(x)$, $p(y)$ or $p(y\mid x)$, before you choose a cure. Normalising each machine by its own healthy state is often the strongest and simplest step.

**Diffusion models** learn to remove noise step by step, and so they can draw new signals or repair broken ones. They can also invent detail. In medicine and measurement an invented detail is an error.

**Reinforcement learning** learns from reward. An agent sees a state $s$, acts, and receives $r$. The value of a state obeys the Bellman equation

$$V(s)=\max_a\big[r(s,a)+\gamma\,\mathbb E\,V(s')\big]$$

It fits decisions in time: when to repair, where to point a beam, how to walk.

**Agents** are language models that plan, call tools and check results. An agent can load a file, filter it, draw a spectrum and write a report. Let it run code instead of guessing numbers, keep a record of every step, give it only the rights it needs, and let a person own the conclusion.

[lab:policy]

> **Worked example.** Repair now costs 1. Waiting is free, but a failure costs 10 and happens with probability 0.2 per week. Waiting one week costs 2 on average, so repair now. At probability 0.05 it costs 0.5: wait.

<details><summary>Check yourself: a foundation model scores 97 % on a public dataset. What do you ask first?</summary>

Was this dataset, or a copy of it, part of its training data? And what does a small model reach on the same split?
</details>

[code:23_frontier]
