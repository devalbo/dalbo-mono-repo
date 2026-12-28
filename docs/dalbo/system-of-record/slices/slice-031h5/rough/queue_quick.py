"""What a clanker's own quick runs wait: `pnpm quick`, and tests run by hand. python3 -I queue_quick.py"""
import random, importlib.util, heapq
from pathlib import Path
sp = importlib.util.spec_from_file_location("q", Path(__file__).with_name("queue_once.py")); q = importlib.util.module_from_spec(sp); sp.loader.exec_module(q)
runs = {r["id"]: r["command"] for r in q.c.execute("select id, command from check_runs")}
for r in q.S: r["cmd"] = runs.get(r["run"], "?"); r["dev"] = r["cmd"] in ("quick", "vitest") and not r["big"] and not r["typed"]
count = {}
for r in q.S: count.setdefault((r["cmd"], "big" if r["big"] else "small"), []).append(r["was"])
print("recorded, by command: how many, middle wait, worst tenth, in seconds")
for k, v in sorted(count.items(), key=lambda x: -len(x[1]))[:12]: v.sort(); print("  ", " ".join(k).ljust(28), len(v), f"{v[len(v)//2]:6.0f} {v[int(len(v)*.9)]:6.0f}")
def play(cap=9, today=False, past=False, lane=0):
    """past: a dev run may take what's kept for a big one. lane: workers only a dev run may have."""
    free = q.IN_ALL; ends = []; w8 = []; n = 0; S = q.S; t = S[0]["a"]; out = {}
    while n < len(S) or w8:
        if not w8 and S[n]["a"] > t: t = S[n]["a"]
        while ends and ends[0][0] <= t: free += heapq.heappop(ends)[1]
        while n < len(S) and S[n]["a"] <= t: w8.append(S[n]); n += 1
        kept = keptSmall = 0; left = []
        for r in w8:
            w = t - r["a"]; most = min(r["most"], cap); need = r["least"]
            if r["big"] and w < r["patience"]: need = most if today or w < 180 else min(most, 7)
            avail = free - (keptSmall if past and r["dev"] else kept + keptSmall) - (0 if r["dev"] else lane)
            if avail >= need:
                h = min(most, avail, 4 if r["dev"] and past else 99); free -= h; run = q.takes(r, h); heapq.heappush(ends, (t + run, h)); out[r["i"]] = (w, w + run)
            else:
                left.append(r)
                if r["big"]: kept += r["least"] if today else need
                else: keptSmall += r["least"]
        w8 = left; t += q.STEP
    return out
P = [("today", dict(cap=13, today=True)), ("9, 7, 4, all it asks for kept", {}), ("  and dev runs may go past", dict(past=True)), ("  and 1 worker for dev runs alone", dict(lane=1)), ("  and 2 for dev runs alone", dict(lane=2)), ("  both: past, and 1 alone", dict(past=True, lane=1))]
N = 16; base = [(r, r["a"]) for r in q.S]; got = {n: [] for n, _ in P}
D = [r["i"] for r in q.S if r["dev"]]; R = [r["i"] for r in q.S if not r["dev"] and not r["big"] and not r["typed"]]
for k in range(N):
    rnd = random.Random(k)
    for r, a in base: r["a"] = a + rnd.uniform(-45, 45)
    q.S.sort(key=lambda r: r["a"])
    for name, a in P:
        o = play(**a); d = [o[i][0] for i in D]
        got[name].append((60*q.m(d), 60*q.pc(d, .9), 100*sum(x <= 10 for x in d)/len(d), 60*q.m([o[i][0] for i in R]), q.m([o[i][0] for i in q.W]), q.m([o[i][1] for i in q.W]), max(o[i][1] for i in q.W)/60))
print(f"\n{len(D)} dev runs' suites; averages of {N}\n" + " " * 36 + "dev: waited s  worst tenth s  within 10 s | other small, s | whole: waited  done  worst, min")
for name, v in got.items():
    a = [sum(x) / N for x in zip(*v)]; print(name.ljust(36) + f"{a[0]:10.0f} {a[1]:12.0f} {a[2]:12.0f}% |{a[3]:12.0f}    |{a[4]:10.1f} {a[5]:7.1f} {a[6]:6.1f}")
