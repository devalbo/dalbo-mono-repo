"""The whole queue played again from the shared record: everybody's starts, by a policy. Each suite asks when it did; how long it runs is what it took, by how many workers it has."""
import sqlite3, math, heapq, time
from datetime import datetime
from pathlib import Path
c = sqlite3.connect(f"file:{Path.home()}/.dalbo/machine/shared.sqlite?mode=ro", uri=True); c.row_factory = sqlite3.Row
T = lambda s: datetime.fromisoformat(s.replace("Z", "+00:00")).timestamp()
S = [dict(r) for r in c.execute("select * from suites where startedAt is not null and endedAt is not null order by asked")]
IN_ALL = 13; STEP = 2
K = [(1, 112.0), (4, 28.0), (7, 16.7), (9, 15.0), (13, 14.0)]
def curve(h):
    for (a, x), (b, y) in zip(K, K[1:]):
        if a <= h <= b: return x + (y - x) * (h - a) / (b - a)
    return K[-1][1]
for i, r in enumerate(S):
    r["i"] = i; r["a"] = T(r["askedAt"]); r["dur"] = max(0.5, T(r["endedAt"]) - T(r["startedAt"]))
    r["was"] = T(r["startedAt"]) - r["a"]
    r["big"] = r["least"] >= 4 and r["typed"] == 0
    r["patience"] = 0.1 * r["usualSeconds"] if r["big"] and r["usualSeconds"] else 0
def takes(r, h):
    if h == r["had"]: return r["dur"]
    return r["dur"] * (curve(h) / curve(min(13, r["had"])) if r["big"] else (r["had"] / h) ** 0.7)
def play(cap, second, keeps, delay=0, under=0):
    """second: what a big one asks for after 3 minutes (None: holds out). keeps: what's kept for a big one, by its need and how long it has waited."""
    t0 = S[0]["a"]; free = IN_ALL; ends = []; q = []; n = 0; t = t0; out = {}; idle = busyq = 0
    while n < len(S) or q:
        if not q and not (n < len(S) and S[n]["a"] <= t): t = max(t, S[n]["a"])
        while ends and ends[0][0] <= t: free += heapq.heappop(ends)[1]
        while n < len(S) and S[n]["a"] <= t: q.append(S[n]); n += 1
        kept = 0; left = []; bigs = any(r["big"] for r in q)
        for r in q:
            w = t - r["a"]; most = min(r["most"], cap)
            need = r["least"]
            if r["big"] and w < r["patience"]:
                need = most if second is None or w < 180 else max(r["least"], min(most, second))
            avail = free - kept
            held = delay and not r["big"] and bigs and free < under and w < delay
            if avail >= need and not held:
                h = min(most, avail); free -= h; e = t + takes(r, h); heapq.heappush(ends, (e, h)); out[r["i"]] = (w, h, w + takes(r, h))
            else:
                left.append(r); kept += keeps(need, r, w) if r["big"] else r["least"]
        q = left
        if q: idle += free * STEP; busyq += STEP
        t += STEP
    return out, idle, busyq
LEAST = lambda need, r, w: r["least"]
RISING = lambda need, r, w: 0 if w < 180 and w < r["patience"] else need
WHOLE = lambda need, r, w: need
P = [("today: 13, holds out, 4 kept", dict(cap=13, second=None, keeps=LEAST)),
 ("9, then 7; 4 kept", dict(cap=9, second=7, keeps=LEAST)),
 ("9, then 7; none kept, then 7", dict(cap=9, second=7, keeps=RISING)),
 ("9, then 7; all it asks for kept", dict(cap=9, second=7, keeps=WHOLE)),
 ("9, then 7; none, then 7; small wait 1 min", dict(cap=9, second=7, keeps=RISING, delay=60, under=7)),
 ("9, then 7; 4 kept; small wait 1 min", dict(cap=9, second=7, keeps=LEAST, delay=60, under=7)),
 ("9, then 7; 4 kept; small wait 3 min", dict(cap=9, second=7, keeps=LEAST, delay=180, under=7))]
W = [r["i"] for r in S if r["tests"] == "scenarios-whole"]; B = [r["i"] for r in S if r["big"]]; L = [r["i"] for r in S if not r["big"] and r["typed"] == 0]
def m(xs): return sum(xs) / len(xs) / 60
def pc(xs, p): return sorted(xs)[int(len(xs) * p)] / 60
if __name__ == "__main__":
    s = time.time(); print(len(S), "suites:", len(W), "whole scenarios,", len(B), "big,", len(L), "small")
    print("recorded".ljust(43), f"whole: waited {m([S[i]['was'] for i in W]):4.1f} worst {pc([S[i]['was'] for i in W], .999):4.1f} | big waited {m([S[i]['was'] for i in B]):4.2f} | small waited {m([S[i]['was'] for i in L]):4.2f}")
    for name, a in P:
        o, idle, bq = play(**a)
        print(name.ljust(43), f"whole: waited {m([o[i][0] for i in W]):4.1f} worst {pc([o[i][0] for i in W], .999):4.1f}, done in {m([o[i][2] for i in W]):4.1f} worst {pc([o[i][2] for i in W], .999):4.1f} | big waited {m([o[i][0] for i in B]):4.2f}, done {m([o[i][2] for i in B]):4.2f} | small waited {m([o[i][0] for i in L]):4.2f}, worst tenth {pc([o[i][0] for i in L], .9):4.1f}, done {m([o[i][2] for i in L]):4.2f} | free {idle/3600:4.1f} of {13*bq/3600:4.0f} h")
    print(f"{time.time()-s:.0f} s")
