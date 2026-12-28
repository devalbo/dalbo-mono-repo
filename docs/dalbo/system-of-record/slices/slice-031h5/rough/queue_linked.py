"""Each suite asks as it starts up: so long after the one in its run that had ended last. Held against what happened. python3 -I -B queue_linked.py"""
import importlib.util, heapq, bisect
from pathlib import Path
sp = importlib.util.spec_from_file_location("q", Path(__file__).with_name("queue_once.py")); q = importlib.util.module_from_spec(sp); sp.loader.exec_module(q)
S = q.S; T = q.T
info = {r["id"]: dict(r) for r in q.c.execute("select id, who, folder, command, since, endedAt from check_runs")}
for r in S: r["end"] = T(r["endedAt"])
def link(across):
    """across: a run's first suites follow the last of the same clanker's run in the same folder, where it ended within this many seconds; 0 for never."""
    by = {}; last = {}
    for r in S: by.setdefault(r["run"], []).append(r)
    for r in S:
        r["after"] = None
        before = [x for x in by[r["run"]] if x["end"] <= r["a"]]
        if not before and across:
            me = info[r["run"]]; before = [x for x in last.get((me["who"], me["folder"]), []) if x["end"] <= r["a"] and r["a"] - x["end"] <= across]
        if before: p = max(before, key=lambda x: x["end"]); r["after"] = p["i"]; r["gap"] = r["a"] - p["end"]
        me = info[r["run"]]; last.setdefault((me["who"], me["folder"]), []).append(r)
def play(cap=13, second=None, keep="least", past=False, step=1):
    kids = {}; asks = []
    for r in S:
        if r["after"] is None: heapq.heappush(asks, (r["a"], r["i"]))
        else: kids.setdefault(r["after"], []).append(r)
    B = {r["i"]: r for r in S}; free = q.IN_ALL; ends = []; w8 = []; t = asks[0][0]; out = {}
    while asks or w8 or ends:
        if not w8: t = max(t, min(x[0][0] for x in (asks, ends) if x))
        while ends and ends[0][0] <= t:
            e, h, i = heapq.heappop(ends); free += h
            for k in kids.get(i, []): heapq.heappush(asks, (e + k["gap"], k["i"]))
        while asks and asks[0][0] <= t: a, i = heapq.heappop(asks); w8.append((a, B[i]))
        kept = 0; left = []
        for a, r in w8:
            w = t - a; most = min(r["most"], cap); need = r["least"]
            if r["big"] and w < r["patience"]: need = most if second is None or w < 180 else max(r["least"], min(most, second))
            if free - kept >= need: h = min(most, free - kept); free -= h; d = q.takes(r, h); heapq.heappush(ends, (t + d, h, r["i"])); out[r["i"]] = (w, h, w + d)
            else: left.append((a, r)); kept += r["least"] if keep == "least" or not r["big"] else need
        w8 = left; t += step
    return out
def said(name, w, d=None):
    f = lambda ids: f"{q.m([w[i] for i in ids]):4.1f} / {q.pc([w[i] for i in ids], .5):4.1f} / {q.pc([w[i] for i in ids], .9):4.1f} / {max(w[i] for i in ids)/60:5.1f}"
    print(name.ljust(34), f(q.W), " |", f(q.B), " |", f(q.L), "" if d is None else f" | {q.m([d[i] for i in q.W]):5.1f}")
print(len(S), "suites. Minutes waited: average / middle / worst tenth / worst"); print(" " * 34, "whole scenarios".ljust(29), "all big".ljust(29), "small".ljust(27), "whole done in")
said("what happened", {r["i"]: r["was"] for r in S}, {r["i"]: r["was"] + r["dur"] for r in S})
o, *_ = q.play(cap=13, second=None, keeps=q.LEAST); said("each at its recorded time", {i: v[0] for i, v in o.items()}, {i: v[2] for i, v in o.items()})
for name, across in (("linked in its run", 0), ("and to a run just before, 2 min", 120), ("and to a run before, 30 min", 1800)):
    link(across); o = play(); said(name, {i: v[0] for i, v in o.items()}, {i: v[2] for i, v in o.items()})
    print("    linked:", sum(r["after"] is not None for r in S), "of", len(S))
print("\nthe policies again, linked as the last:")
for name, a in (("today's", {}), ("at most 9, holding out", dict(cap=9)), ("9, 7, 4", dict(cap=9, second=7)), ("9, 7, 4, all it asks for kept", dict(cap=9, second=7, keep="need"))):
    o = play(**a); said(name, {i: v[0] for i, v in o.items()}, {i: v[2] for i, v in o.items()})
