"""Waits in seconds for small suites, and a big one that goes on asking for fewer, down to 2 or 1. python3 -I queue_low.py [slow|quick]: how a big suite fares with few workers, guessed two ways."""
import random, importlib.util, sys, heapq
from pathlib import Path
sp = importlib.util.spec_from_file_location("q", Path(__file__).with_name("queue_once.py")); q = importlib.util.module_from_spec(sp); sp.loader.exec_module(q)
GUESS = sys.argv[1] if len(sys.argv) > 1 else "slow"
LOW = {"slow": [(1, 112.0), (2, 56.0), (3, 37.0), (4, 28.0)], "quick": [(1, 64.0), (2, 36.0), (3, 26.0), (4, 21.0)]}[GUESS]
q.K = LOW + [(7, 16.7), (9, 15.0), (13, 14.0)]
q.STEP = 1
def play(asks, keeps=True, delay=0, under=7, cap=9):
    """asks(waited s, suite) for a big one; what it asks for is kept for it."""
    free = q.IN_ALL; ends = []; w8 = []; n = 0; S = q.S; t = S[0]["a"]; out = {}; idle = 0
    while n < len(S) or w8:
        if not w8 and S[n]["a"] > t: t = S[n]["a"]
        while ends and ends[0][0] <= t: free += heapq.heappop(ends)[1]
        while n < len(S) and S[n]["a"] <= t: w8.append(S[n]); n += 1
        kept = 0; left = []; bigs = any(r["big"] for r in w8)
        for r in w8:
            w = t - r["a"]; most = min(r["most"], cap); avail = free - kept
            need = min(most, asks(w, r)) if r["big"] else r["least"]
            if avail >= need and not (delay and not r["big"] and bigs and free < under and w < delay):
                h = min(most, avail); free -= h; run = q.takes(r, h); heapq.heappush(ends, (t + run, h)); out[r["i"]] = (w, h, w + run)
            else: left.append(r); kept += need if keeps or not r["big"] else (0 if w < 180 else need)
        w8 = left
        if w8: idle += free * q.STEP
        t += q.STEP
    return out, idle
def asking(*after):
    """9, then 7 after 3 minutes, and its least once its patience is over, a tenth of its usual time; then `after`: (seconds past its patience, workers)."""
    def asks(w, r):
        past = w - r["patience"]
        if past < 0: return 9 if w < 180 else 7
        return min([r["least"], *(n for at, n in after if past >= at)])
    return asks
E4 = asking()
P = [("9, 7, then 4 when patience ends", dict(asks=E4))]
P += [(f"  small ones wait {d} s", dict(asks=E4, delay=d)) for d in (5, 10, 30)]
P += [("  nothing kept at first", dict(asks=E4, keeps=False)), ("  nothing kept, small wait 10 s", dict(asks=E4, keeps=False, delay=10))]
P += [("then 2 after 3 min more", dict(asks=asking((180, 2)))), ("then 2, then 1, 3 min each", dict(asks=asking((180, 2), (360, 1)))),
 ("then 2 after 1 min more", dict(asks=asking((60, 2)))), ("then 2, then 1, 1 min each", dict(asks=asking((60, 2), (120, 1)))),
 ("2 as soon as patience ends", dict(asks=asking((0, 2)))), ("1 as soon as patience ends", dict(asks=asking((0, 1))))]
q.S_BY = {r["i"]: r for r in q.S}
N = 16; base = [(r, r["a"]) for r in q.S]; got = {n: [] for n, _ in P}
for k in range(N):
    rnd = random.Random(k)
    for r, a in base: r["a"] = a + rnd.uniform(-45, 45)
    q.S.sort(key=lambda r: r["a"])
    for name, a in P:
        o, idle = play(**a); W = [o[i] for i in q.W]; B = [o[i] for i in q.B]; L = [o[i] for i in q.L]
        got[name].append((q.m([x[0] for x in W]), q.m([x[2] for x in W]), max(x[2] for x in W) / 60, 100 * sum(o[i][1] < 3 and q.S_BY[i]["most"] > 2 for i in q.B) / len(B), q.m([x[0] for x in B]), q.m([x[2] for x in B]), q.m([x[0] for x in L]), idle / 3600))
print(f"few workers guessed {GUESS}; averages of {N}, minutes")
print(" " * 36 + "whole: waited  done  worst done | big: with 1-2  waited  done | small waited | free h")
for name, v in got.items():
    a = [sum(x) / N for x in zip(*v)]
    print(name.ljust(36) + f"{a[0]:12.1f} {a[1]:6.1f} {a[2]:9.1f}   |{a[3]:11.0f}% {a[4]:8.2f} {a[5]:6.2f} |{a[6]:9.2f}     | {a[7]:4.1f}")
