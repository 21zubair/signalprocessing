import numpy as np

rng = np.random.default_rng(8)
# 8 machines with 50 windows each; each machine is easy or hard as a whole
level = np.clip(rng.normal(0.90, 0.07, 8), 0, 1)
right = np.array([rng.random(50) < p for p in level])
p = right.mean()
naive = np.sqrt(p * (1 - p) / right.size)
honest = right.mean(axis=1).std(ddof=1) / np.sqrt(8)
print(f"accuracy {100 * p:.1f} %")
print(f"error bar if windows were independent: {100 * naive:.1f} %")
print(f"error bar over machines:               {100 * honest:.1f} %")

# the best of 20 useless settings
luck = [np.max(rng.binomial(100, 0.5, 20)) for _ in range(2000)]
print(f"best of 20 coin tosses on 100 cases: {np.mean(luck):.0f} % on average")

# accuracy and rare events
tp, fn, fp, tn = 5, 5, 20, 970
print(f"accuracy {100 * (tp + tn) / 1000:.1f} %, recall {100 * tp / (tp + fn):.0f} %, precision {100 * tp / (tp + fp):.0f} %")
