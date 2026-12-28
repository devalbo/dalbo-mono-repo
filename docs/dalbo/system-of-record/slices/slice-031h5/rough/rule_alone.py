"""The rule by itself: each suite put against the workers that were really free, and everybody else as they really were. python3 -I -B rule_alone.py"""
import importlib.util, bisect
from pathlib import Path
sp = importlib.util.spec_from_file_location("q", Path(__file__).with_name("queue_once.py")); q = importlib.util.module_from_spec(sp); sp.loader.exec_module(q)
ch = [(q.T(r["at"]), r["limit"] - r["used"], r["limit"]) for r in q.c.execute("select * from changes order by number")]; at = [c[0] for c in ch]
print("workers in all, over the record:", sorted({c[2] for c in ch}))
S = q.S; asked = {r["i"]: r for r in S}; res = {"big": [], "small": [], "whole": []}; off = []
waiting = [r for r in S if r["was"] > 1]
for r in S:
    start = r["a"] + r["was"]; t = r["a"]; ahead = [x for x in waiting if x["asked"] < r["asked"] and x["a"] + x["was"] > r["a"]]
    while t < start:
        free = ch[max(0, bisect.bisect_right(at, t) - 1)][1]
        kept = sum(x["least"] for x in ahead if x["a"] + x["was"] > t)
        need = r["most"] if r["big"] and t - r["a"] < r["patience"] else r["least"]
        if free - kept >= need: break
        t += 1
    said = min(t, start) - r["a"]
    for k in (["big"] if r["big"] else ["small"]) + (["whole"] if r["tests"] == "scenarios-whole" else []): res[k].append((said, r["was"]))
    if r["was"] - said > 30: off.append((r["was"] - said, r["most"], r["least"], r["had"], round(r["patience"]), r["package"], r["tests"], r["askedAt"][:16]))
for k, v in res.items(): print(k.ljust(6), len(v), f"rule says {q.m([a for a, _ in v]):4.2f} min, it was {q.m([b for _, b in v]):4.2f}; the same to 5 s: {100*sum(abs(a-b) <= 5 for a, b in v)/len(v):.0f}%")
print("started over 30 s later than the rule says:", len(off)); [print("  ", *o) for o in sorted(off, reverse=True)[:8]]
big = [r for r in S if r["big"]]; ph = {}
for r in big: ph.setdefault("had all it wanted" if r["had"] >= r["most"] else "had its least" if r["had"] == r["least"] else "between", []).append(r)
for k, v in ph.items(): print("  big,", k, len(v), "ran", f"{q.m([x['dur'] for x in v]):.1f} min on average")
