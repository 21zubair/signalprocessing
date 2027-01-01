Two methods reach 94.1 % and 94.9 %. Is the second one better? It depends on the spread, on the split, and on how many things were tried.

Choose the **metric** before the experiment, and choose it from the use. How many false alarms per day can the user accept? What does a missed event cost? For rare events look at precision and recall, never at accuracy alone. The Metrics page lists 60 measures with their traps.

Then report a range and not a single number. For $n$ independent test cases with share $p$ correct, the standard error is

$$s=\sqrt{\frac{p(1-p)}{n}}$$

Compare two methods on the **same** cases, and look at the differences. Folds of a cross-validation share training data, so they are not independent, and the ordinary paired t-test finds differences too easily. The corrected version of Nadeau and Bengio replaces $1/k$ by $1/k+n_{\text{test}}/n_{\text{train}}$.

If you try 20 settings and keep the best, the best is partly luck. Choose with a validation set, and open the test set **once**.

A paper that others can trust gives: the split and what it was split by, all settings, code and random seeds, a trivial baseline, a strong simple baseline, an ablation (what happens without each part), and the cases that fail.

[lab:rare]

> **Worked example.** 400 test windows from 8 machines, 94 % right. With $n=400$, $s=1.2$ %. But the windows of one machine are alike, so the honest $n$ is nearer to 8. Report the score per machine.

<details><summary>Check yourself: a new method wins on 3 of 5 datasets by 0.3 %. What do you write?</summary>

No clear difference. Show the spread, and say what the method costs and where it could still be useful.
</details>

[code:24_honest]
