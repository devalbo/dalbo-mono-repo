"""In each stretch, the first suite whose wait comes out over 5 s from its real one, and what was so then. python3 -I -B first_astray.py"""
import importlib.util, io, contextlib, bisect, collections
from pathlib import Path
sp = importlib.util.spec_from_file_location("s", Path(__file__).with_name("stretches.py")); s = importlib.util.module_from_spec(sp)
with contextlib.redirect_stdout(io.StringIO()): sp.loader.exec_module(s)
q = s.q; S = s.S; ch = [(q.T(r["at"]), r["used"], r["limit"]) for r in q.c.execute("select * from changes order by number")]; at = [c[0] for c in ch]
print("limits:", collections.Counter(c[2] for c in ch), " least over most:", sum(r["least"] > r["most"] for r in S), " had over 13:", sum(r["had"] > 13 for r in S))
off = collections.Counter(); ev = sorted([(r["start"], r["had"]) for r in S] + [(r["end"], -r["had"]) for r in S])
import itertools
tot = list(itertools.accumulate(h for _, h in ev)); et = [t for t, _ in ev]; t = S[0]["a"]
while t < S[-1]["a"]:
    a = tot[max(0, bisect.bisect_right(et, t) - 1)]; b = ch[max(0, bisect.bisect_right(at, t) - 1)][1]; off[a - b] += 1; t += 20
print("workers by the suites' rows less those by the changes, each 20 s:", sorted(off.items()))
print("sum by rows over 13, share of the time:", f"{sum(1 for x in tot if x > 13)/len(tot):.3f}")
kinds = collections.Counter(); shown = 0; t = S[0]["a"]
while t < S[-1]["a"]:
    o = s.play(t, t + 1800, lambda r, h: r["dur"]); bad = [i for i in sorted(o, key=lambda i: min(S[i]["a"] + o[i], S[i]["start"])) if abs(o[i] - S[i]["was"]) > 5]
    if bad:
        r = S[bad[0]]; m = r["a"] + min(o[r["i"]], r["was"]); j = max(0, bisect.bisect_right(at, m) - 1)
        k = ("model later" if o[r["i"]] > r["was"] else "model sooner", "big" if r["big"] else "typed" if r["typed"] else "small"); kinds[k] += 1
        if shown < 14: shown += 1; print("  ", *k, f"model {o[r['i']]:.0f} was {r['was']:.0f} | most {r['most']} least {r['least']} had {r['had']} patience {r['patience']:.0f} | used then {ch[j][1]} of {ch[j][2]}", r["package"], r["tests"], "waiting before it:", [(x["most"], x["least"], round(m - x["a"]), round(x["patience"])) for x in S if x["i"] < r["i"] and x["a"] <= m < x["start"]][:4])
    t += 1800
print(kinds)
