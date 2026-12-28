"""What makes the whole queue come out too long: each suspect taken away by itself. python3 -I -B why_off.py"""
import importlib.util, io, contextlib
from pathlib import Path
sp = importlib.util.spec_from_file_location("l", Path(__file__).with_name("queue_linked.py")); l = importlib.util.module_from_spec(sp)
with contextlib.redirect_stdout(io.StringIO()): sp.loader.exec_module(l)
q = l.q; S = l.S; curve = q.takes; B = {r["i"]: r for r in S}
def said(name, o):
    f = lambda ids: f"{q.m([o[i][0] for i in ids]):4.2f}"
    more = lambda k: sum(1 for i in o if o[i][1] < B[i]["had"]) if k else 0
    print(name.ljust(58), "whole", f(q.W), " big", f(q.B), " small", f(q.L), f" | fewer workers than it had: {more(1)}, worker-hours {sum(v[1]*(v[2]-v[0]) for v in o.values())/3600:.0f}")
print("what happened".ljust(58), "whole", f"{q.m([B[i]['was'] for i in q.W]):4.2f}", " big", f"{q.m([B[i]['was'] for i in q.B]):4.2f}", " small", f"{q.m([B[i]['was'] for i in q.L]):4.2f}", f" | worker-hours {sum(r['had']*r['dur'] for r in S)/3600:.0f}")
def power(p): return lambda r, h: r["dur"] * (r["had"] / h) ** p
for links, across in (("recorded times", None), ("linked, 2 min", 120), ("linked, 30 min", 1800)):
    if across is None:
        for r in S: r["after"] = None
    else: l.link(across)
    for name, takes in (("the curve and guess", curve), ("as long whatever it has", lambda r, h: r["dur"]), ("a little longer with fewer, 0.3", power(.3)), ("half as long with twice, 1.0", power(1.0))):
        q.takes = takes; said(f"{links}; {name}", l.play())
