"""As crew_quick.py, with a dev cycle: after a quick check a clanker chains another at once, or codes for a while, as the record has it; `slower` stretches the coding. 13 workers. python3 -I -B crew_spawn.py"""
import sys, math
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
HERE = Path(__file__)
src = HERE.with_name("crew_quick.py").read_text(); head = src[:src.index("ns = load()")]
def one(t, a, b): assert t.count(a) == 1, a; return t.replace(a, b)
head = one(head, "    exec(compile(src,", '''    src = one(src, "vary=True, inall4=None):", "vary=True, inall4=None, slower=1.0):\\n    began = 0")
    src = one(src, "        it, dev = R.choice(RUNS); live", "        it, dev = R.choice(RUNS); began += dev; live")
    src = one(src, "        nonlocal n\\n", "        nonlocal n, began\\n")
    src = one(src, "(t + R.choice(THINK), c)", "(t + rest(R, L[3], slower), c)")
    src = one(src, "suites=len(out))", "suites=len(out), rate=began / clankers / hours)")
    src = one(src, "def play(seed,", """GAPS = {True: [], False: []}
for v in by.values():
    v = sorted((T(r["since"]), T(r["endedAt"]), r["command"] in ("quick", "vitest")) for r in v); end, quick = v[0][1], v[0][2]
    for a, b, k in v[1:]:
        if 0 < a - end < 1800: GAPS[quick].append(a - end)
        if b >= end: end, quick = b, k
def rest(R, quick, slower):
    x = R.choice(GAPS[quick]); return x * slower if x > 15 else x
def play(seed,""")
    src = one(src, "by.setdefault(r[\\"who\\"], []).append((T(r[\\"since\\"]), T(r[\\"endedAt\\"])))", "by.setdefault(r[\\"who\\"], []).append(r)")
    src = one(src, "THINK = [b[0] - a[1] for v in by.values() for a, b in zip(sorted(v), sorted(v)[1:]) if 0 < b[0] - a[1] < 1800]", "THINK = [1]")
    exec(compile(src,''')
exec(compile(head, "head", "exec")); ns = load(); play = ns["play"]; R = 14; N = dict(cap=.7, half=True)
P = {"today's": {}, "9 then 7": N, "quick past, 4 each": dict(N, past=True), "quick past, 4 in all": dict(N, past=True, inall4=4)}
CASES = [(3, 1), (5, 1), (8, 1), (5, .5), (5, 3)]
def go(a): p, c, sl, s = a; return a, play(s, c, 13, slower=sl, **P[p])
if __name__ == "__main__":
    with ProcessPoolExecutor(6) as ex: got = dict(ex.map(go, [(p, c, sl, s) for p in P for c, sl in CASES for s in range(R)], chunksize=3))
    for c, sl in CASES:
        r = [got["9 then 7", c, sl, s] for s in range(R)]; print(f"{c} clankers, coding time x{sl}: {sum(x['rate'] for x in r)/R:.0f} quick commands an hour each, busy {sum(x['busy'] for x in r)/R:.0%}")
        for p in P:
            f = lambda k: [x for x in (got[p, c, sl, s][k] for s in range(R)) if x == x]; m = lambda x: sum(x) / len(x); l = f("landing")
            print(f"    {p:21}", "  ".join(f"{n} {m(f(k)):5.2f}" for n, k in (("quick waits", "dev"), ("long waits", "long"), ("short waits", "short"), ("landing done", "landing"))), f"(luck {2*math.sqrt(sum((y-m(l))**2 for y in l)/(len(l)-1)/len(l)):.1f})")
