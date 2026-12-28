"""Quick runs let past a waiting suite's kept workers: each up to 4 workers, or all of them together up to 4. 13 workers, 16 times over. python3 -I -B crew_quick.py"""
import sys, math
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
def load():
    src = Path(__file__).with_name("crew.py").read_text(); ns = {"__file__": str(Path(__file__).with_name("crew.py")), "__name__": "crew"}
    def one(t, a, b): assert t.count(a) == 1, a; return t.replace(a, b)
    src = one(src, "past=False, hours=12, vary=True):", "past=False, hours=12, vary=True, inall4=None):")
    src = one(src, "live = {}\n", "live = {}; fast = {}\n")
    src = one(src, "_, h, c, m = heapq.heappop(ends); free += h;", "_, h, c, m = heapq.heappop(ends); free += h; fast.pop((c, m), None);")
    src = one(src, "        if past and dev and ahead: most = min(most, 4)\n", "        if past and dev and ahead:\n            room = 4 if inall4 is None else inall4 - sum(fast.values())\n            if room >= 1: most = min(most, room)\n            else: kept = sum(min(x['least'], x['most']) for x in ahead)\n        went = past and dev and bool(ahead) and kept == 0\n")
    src = one(src, "free -= h; d = r[\"dur\"]", "free -= h; fast.update({(c, m): h} if went else {}); d = r[\"dur\"]")
    exec(compile(src, "crew.py", "exec"), ns); return ns
ns = load(); play = ns["play"]; R = 16; C = (3, 5, 8); N = dict(cap=.7, half=True)
P = {"9 then 7": N, "quick past, 4 each": dict(N, past=True), "quick past, 4 in all": dict(N, past=True, inall4=4), "quick past, 2 in all": dict(N, past=True, inall4=2)}
def one(a): p, c, s = a; return a, play(s, c, 13, **P[p])
if __name__ == "__main__":
    with ProcessPoolExecutor(6) as ex: got = dict(ex.map(one, [(p, c, s) for p in P for c in C for s in range(R)], chunksize=4))
    for c in C:
        for p in P:
            f = lambda k: [got[p, c, s][k] for s in range(R) if got[p, c, s][k] == got[p, c, s][k]]; m = lambda x: sum(x) / len(x)
            print(f"{c} clankers  {p:22}", "  ".join(f"{n} {m(f(k)):5.2f}" for n, k in (("quick waits", "dev"), ("long waits", "long"), ("short waits", "short"), ("landing done", "landing"))), f" (luck {2*math.sqrt(sum((y-m(f('landing')))**2 for y in f('landing'))/(len(f('landing'))-1)/len(f('landing'))):.1f})")
