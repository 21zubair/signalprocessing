import numpy as np

# When should a machine be repaired? States 0 (new) ... 4 (failed).
worse = [0.1, 0.2, 0.3, 0.5]                      # chance per week to move one state on
gamma, repair, failure = 0.97, 1.0, 10.0
V = np.zeros(5)
for _ in range(2000):                             # Bellman equation, repeated
    wait = np.array([worse[s] * V[s + 1] + (1 - worse[s]) * V[s] for s in range(4)]) * gamma
    fix = -repair + gamma * V[0]
    V = np.append(np.maximum(wait, fix), -failure + gamma * V[0])
plan = ["repair" if fix > w else "wait" for w in wait]
for s, p in enumerate(plan):
    print(f"state {s}: {p}")

# a shift between two machines, and the simplest cure
rng = np.random.default_rng(7)
a_ok, a_bad = rng.normal(1.0, 0.2, 200), rng.normal(2.0, 0.2, 200)      # machine A
b_ok, b_bad = rng.normal(2.1, 0.3, 200), rng.normal(3.6, 0.3, 200)      # machine B is louder
test = lambda ok, bad, cut: (np.mean(ok < cut) + np.mean(bad > cut)) / 2
print(f"limit of A used on B:             {test(b_ok, b_bad, 1.5):.2f}")
z = lambda x, ok: (x - ok[:20].mean()) / ok[:20].std()                  # own healthy state first
cut = (z(a_ok, a_ok).mean() + z(a_bad, a_ok).mean()) / 2
print(f"after scaling by 20 healthy records: {test(z(b_ok, b_ok), z(b_bad, b_ok), cut):.2f}")
