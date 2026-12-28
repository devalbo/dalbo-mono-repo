"""Hunches put to the queue: is one policy better than another, by every guess of how time goes by workers, in nine of ten times over? python3 -I -B hunches.py"""
import importlib.util, io, contextlib, heapq, random
from concurrent.futures import ThreadPoolExecutor, ProcessPoolExecutor
from pathlib import Path
sp = importlib.util.spec_from_file_location("q", Path(__file__).with_name("queue_once.py")); q = importlib.util.module_from_spec(sp); sp.loader.exec_module(q)
S = q.S; cmd = {r["id"]: r["command"] for r in q.c.execute("select id, command from check_runs")}
for r in S: r["dev"] = cmd[r["run"]] in ("quick", "vitest") and not r["big"]
K = {"landing": q.W, "long": q.B, "short": q.L, "dev": [r["i"] for r in S if r["dev"]]}
def play(seed, power, cap=13, second=None, keep="least", delay=0, low=None, lowafter=0, past=False):
    rnd = random.Random(seed); rows = sorted(((r["a"] + rnd.uniform(-45, 45), r["i"]) for r in S)); place = {i: n for n, (_, i) in enumerate(rows)}; asked = {i: a for a, i in rows}
    looks = list(rows); free = 13; ends = []; wait = {}; out = {}
    def need(r, w):
        least, most = min(r["least"], r["most"]), min(r["most"], cap)
        if not r["big"]: return least
        if w < r["patience"]: return most if second is None or w < 180 else max(least, min(most, second))
        if low and w >= r["patience"] + lowafter: return min(low, most) if w < r["patience"] + lowafter + 180 or low == 1 else max(1, low)
        return least
    while looks:
        t, i = heapq.heappop(looks); r = S[i]; wait[i] = r; w = t - asked[i]
        while ends and ends[0][0] <= t: free += heapq.heappop(ends)[1]
        ahead = [x for j, x in wait.items() if place[j] < place[i]]
        kept = 0 if past and r["dev"] else sum(min(x["least"], x["most"]) if keep == "least" else need(x, t - asked[x["i"]]) for x in ahead)
        most = min(r["most"], cap, 4) if past and r["dev"] and ahead else min(r["most"], cap); n = min(need(r, w), most)
        held = delay and not r["big"] and w < delay and any(x["big"] for x in ahead)
        if free - kept >= n and not held: h = min(most, free - kept); free -= h; d = r["dur"] * (r["had"] / h) ** power; heapq.heappush(ends, (t + d, h)); out[i] = (w, w + d); del wait[i]
        else: heapq.heappush(looks, (t + 1, i))
    return {(k, n): sum(out[i][n] for i in ids) / len(ids) for k, ids in K.items() for n in (0, 1)} | {("landing worst", 1): max(out[i][1] for i in q.W)}
N = dict(cap=9, second=7)
P = {"today's": {}, "9": dict(cap=9), "9,7": N, "9,7 kept": dict(N, keep="need"), "9,7 small wait 10 s": dict(N, delay=10), "9,7 then 2 later": dict(N, low=2, lowafter=180), "9,7 then 2 at once": dict(N, low=2), "9,7 then 1 at once": dict(N, low=1), "9,7 dev past": dict(N, past=True), "9,7 kept, dev past": dict(N, keep="need", past=True)}
G = (.3, .5, .8); R = 12
H = [("a most of 9 helps landings", "9", "today's", ("landing", 1)), ("a most of 9 has long suites wait less", "9", "today's", ("long", 0)), ("9 then 7 helps landings more than 9 alone", "9,7", "9", ("landing", 1)), ("keeping all it asks for helps landings", "9,7 kept", "9,7", ("landing", 1)),
 ("small ones waiting 10 s helps landings", "9,7 small wait 10 s", "9,7", ("landing", 1)), ("going down to 2, 3 min later, helps landings", "9,7 then 2 later", "9,7", ("landing", 1)), ("down to 2 at once hurts the worst landing", "9,7", "9,7 then 2 at once", ("landing worst", 1)), ("down to 1 at once hurts the worst landing", "9,7", "9,7 then 1 at once", ("landing worst", 1)),
 ("dev runs let past wait less", "9,7 dev past", "9,7", ("dev", 0)), ("and it costs landings", "9,7", "9,7 dev past", ("landing", 1)), ("and it costs long suites", "9,7", "9,7 dev past", ("long", 1))]
def one(a): p, g, s = a; return a, play(s, g, **P[p])
if __name__ == "__main__":
    with ProcessPoolExecutor(5) as ex: got = dict(ex.map(one, [(p, g, s) for p in P for g in G for s in range(R)], chunksize=6))
    for p in P: print(p.ljust(22), " ".join(f"{k} {'waits' if n == 0 else 'done'} {sum(got[p,g,s][k,n] for g in G for s in range(R))/len(G)/R/60:5.2f}" for k, n in (("landing",0),("landing",1),("landing worst",1),("long",0),("short",0),("dev",0))))
    print()
    for says, a, b, key in H:
        least = 15 if key[0] == "dev" else 30; by = [[got[b,g,s][key] - got[a,g,s][key] for s in range(R)] for g in G]; avg = [sum(x) / R for x in by]; good = [sum(d > 0 for d in x) for x in by]
        v = "NO DIFFERENCE" if all(abs(x) < least for x in avg) else "CONFIRMED" if all(x >= least for x in avg) and min(good) >= .9 * R else "REFUTED" if all(x <= -least for x in avg) and max(good) <= .1 * R else "DEPENDS"
        print(v.ljust(14), says.ljust(48), "better in", good, "of", R, "by s", [round(x) for x in avg])
