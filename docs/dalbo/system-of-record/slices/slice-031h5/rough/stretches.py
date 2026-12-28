"""Played in stretches, each begun from what was really running and waiting then; and how long a suite takes by its workers, fitted on the first half. python3 -I -B stretches.py"""
import importlib.util, heapq, math
from pathlib import Path
sp = importlib.util.spec_from_file_location("q", Path(__file__).with_name("queue_once.py")); q = importlib.util.module_from_spec(sp); sp.loader.exec_module(q)
S = q.S; begin, last = S[0]["a"], S[-1]["a"]; half = (begin + last) / 2
for r in S: r["start"] = r["a"] + r["was"]; r["end"] = r["start"] + r["dur"]
def fit(rows):
    """log of its time against log of its workers, each package's tests against their own average: the slope, from whole runs of the same test count."""
    g = {}
    for r in rows:
        if r["ended"] == "finished" and r["of"] > 0 and r["dur"] > 5: g.setdefault((r["package"], r["tests"], r["of"]), []).append((math.log(r["had"]), math.log(r["dur"])))
    xy = xx = n = 0
    for v in g.values():
        if len({x for x, _ in v}) < 2: continue
        mx = sum(x for x, _ in v) / len(v); my = sum(y for _, y in v) / len(v); n += len(v)
        xy += sum((x - mx) * (y - my) for x, y in v); xx += sum((x - mx) ** 2 for x, _ in v)
    return (-xy / xx if xx else 0), n
def play(t0, t1, takes):
    ends = [(r["end"], r["had"]) for r in S if r["start"] <= t0 < r["end"]]; heapq.heapify(ends)
    free = 13 - sum(h for _, h in ends); w8 = [r for r in S if r["a"] <= t0 < r["start"]]; new = [r for r in S if t0 < r["a"] <= t1]; t = t0; n = 0; out = {}
    while n < len(new) or w8:
        if not w8: t = max(t, new[n]["a"])
        while ends and ends[0][0] <= t: free += heapq.heappop(ends)[1]
        while n < len(new) and new[n]["a"] <= t: w8.append(new[n]); n += 1
        kept = 0; left = []
        for r in w8:
            w = t - r["a"]; need = r["most"] if r["big"] and w < r["patience"] else r["least"]
            if free - kept >= need: h = min(r["most"], free - kept); free -= h; heapq.heappush(ends, (t + takes(r, h), h)); out[r["i"]] = w
            else: left.append(r); kept += r["least"]
        w8 = left; t += 1
    return {r["i"]: out[r["i"]] for r in new}
pw = lambda p: lambda r, h: r["dur"] * (r["had"] / h) ** p
one, n1 = fit([r for r in S if r["a"] < half]); two, n2 = fit([r for r in S if r["a"] >= half])
print(f"time goes as workers to the minus {one:.2f} on the first half ({n1} suites), {two:.2f} on the second ({n2})")
f = lambda o, ids: q.m([o[i] for i in ids]) if ids else 0
for name, takes in (("the rough curve", q.takes), (f"fitted, {one:.2f}", pw(one))):
    for mins in (10, 30, 60, 180, 720):
        o = {}; t = half
        while t < last: o.update(play(t, t + mins * 60, takes)); t += mins * 60
        B = [i for i in q.B if i in o]; L = [i for i in q.L if i in o]; W = [i for i in q.W if i in o]; was = {i: S[i]["was"] for i in o}
        print(f"{name:18} {mins:4} min  big {f(o,B):4.2f} (was {f(was,B):4.2f})  small {f(o,L):4.2f} (was {f(was,L):4.2f})  whole {f(o,W):4.2f} (was {f(was,W):4.2f}, {len(W)})")
