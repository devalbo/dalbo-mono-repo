"""Each suite looks by itself, once a second from when it asked, as the real ones do; not all in line at one moment. Held against what happened, then the policies again. python3 -I -B own_looks.py"""
import importlib.util, io, contextlib, heapq, random
from pathlib import Path
sp = importlib.util.spec_from_file_location("s", Path(__file__).with_name("stretches.py")); s = importlib.util.module_from_spec(sp)
with contextlib.redirect_stdout(io.StringIO()): sp.loader.exec_module(s)
q = s.q; S = s.S; pw = s.pw
def play(t0, t1, takes, cap=13, second=None, keep="least", inline=False):
    ends = [(r["end"], r["had"]) for r in S if r["start"] <= t0 < r["end"]]; heapq.heapify(ends); free = 13 - sum(h for _, h in ends)
    new = [r for r in S if t0 < r["a"] <= t1]; before = [r for r in S if r["a"] <= t0 < r["start"]]
    looks = [(r["a"], r["i"]) for r in new] + [(r["a"] + int(t0 - r["a"]) + 1, r["i"]) for r in before]; heapq.heapify(looks); wait = {r["i"]: r for r in before}; out = {}
    def need(r, w): return min(r["least"], r["most"]) if not (r["big"] and w < r["patience"]) else min(r["most"], cap) if second is None or w < 180 else max(r["least"], min(r["most"], cap, second))
    while looks:
        t, i = heapq.heappop(looks); r = S[i]; wait[i] = r
        while ends and ends[0][0] <= t: free += heapq.heappop(ends)[1]
        kept = sum(min(x["least"], x["most"]) if keep == "least" else need(x, t - x["a"]) for j, x in wait.items() if j < i); w = t - r["a"]
        if free - kept >= need(r, w): h = min(r["most"], cap, free - kept); free -= h; d = takes(r, h); heapq.heappush(ends, (t + d, h)); out[i] = (w, h, w + d); del wait[i]
        else: heapq.heappush(looks, (t + 1, i))
    return {r["i"]: out[r["i"]] for r in new}
f = lambda o, ids, k=0: q.m([o[i][k] for i in ids]) if ids else 0
was = {r["i"]: (r["was"], r["had"], r["was"] + r["dur"]) for r in S}
def said(name, o):
    B, L, W = ([i for i in x if i in o] for x in (q.B, q.L, q.W)); near = lambda ids: 100 * sum(abs(o[i][0] - S[i]["was"]) <= 10 for i in ids) / len(ids)
    print(f"{name:34} big {f(o,B):4.2f} (was {f(was,B):4.2f}, {near(B):.0f}% to 10 s)  small {f(o,L):4.2f} (was {f(was,L):4.2f}, {near(L):.0f}%)  whole {f(o,W):4.2f} (was {f(was,W):4.2f}), done in {f(o,W,2):4.1f} (was {f(was,W,2):4.1f})")
if __name__ == "__main__":
    for name, takes in (("rough curve", q.takes), (f"fitted {s.one:.2f}", pw(s.one))):
        for mins in (10, 60, 720):
            o = {}; t = s.half
            while t < s.last: o.update(play(t, t + mins * 60, takes)); t += mins * 60
            said(f"second half, {name}, {mins} min", o)
    a, b = s.begin - 1, s.last
    said("all of it at once, today's", play(a, b, q.takes))
    for name, k in (("at most 9, holding out", dict(cap=9)), ("9, 7, 4", dict(cap=9, second=7)), ("9, 7, 4, all it asks for kept", dict(cap=9, second=7, keep="need"))): said(name, play(a, b, q.takes, **k))
