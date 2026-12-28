"""Builders and other clankers apart: each draws its runs, and its rests between them, from its own kind's in the record, so quick checks go up with the builders. 13 workers, 3 others. python3 -I -B crew_builders.py"""
import importlib.util, sys, heapq, random, math
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
sp = importlib.util.spec_from_file_location("crew", Path(__file__).with_name("crew.py")); crew = importlib.util.module_from_spec(sp); sys.modules["crew"] = crew; sp.loader.exec_module(crew)
T, sd, POWER = crew.T, crew.sd, crew.POWER; BUILDERS = ("cl-vk7", "cl-rv1"); QUICK = ("quick", "vitest"); IN_ALL = 13
RUNS = {True: [], False: []}; RESTS = {(b, k): [] for b in (True, False) for k in (True, False)}
for run, drawn in zip(crew.runs, crew.RUNS): RUNS[crew.info[run]["who"] in BUILDERS].append(drawn)
whose = {}
for r in crew.info.values(): whose.setdefault(r["who"], []).append((T(r["since"]), T(r["endedAt"]), r["command"] in QUICK))
for who, v in whose.items():
    v.sort(); end, quick = v[0][1], v[0][2]
    for since, ended, k in v[1:]:
        if 0 < since - end < 1800: RESTS[who in BUILDERS, quick].append(since - end)
        if ended >= end: end, quick = ended, k
def play(seed, builders, others, cap=13, half=False, past=False, hours=12):
    R, V = random.Random(seed), random.Random(seed + 999); free = IN_ALL; n = 0; quicks = 0; busy = 0; stop = hours * 3600
    ends, looks, wait, live, out = [], [], {}, {}, []; nexts = [(R.uniform(0, 600), c) for c in range(builders + others)]; heapq.heapify(nexts)
    def asks(t, c, m, gap): nonlocal n; n += 1; heapq.heappush(looks, (t + gap, n, c, m, t + gap))
    def need(x, waited):
        most = min(x["most"], cap); least = min(x["least"], most)
        if not x["big"] or waited >= x["patience"]: return least
        return most if not half or waited < 180 else max(least, min(most, math.ceil(x["most"] / 2)))
    while nexts or looks or ends:
        t = min(x[0][0] for x in (nexts, looks, ends) if x)
        if ends and ends[0][0] <= t:
            _, h, c, m = heapq.heappop(ends); free += h; it, quick, left = live[c]; live[c] = (it, quick, left - 1)
            for k, (r, p, gap) in enumerate(it):
                if p == m: asks(t, c, k, gap)
            if left == 1: heapq.heappush(nexts, (t + R.choice(RESTS[c < builders, quick]), c))
        elif nexts and nexts[0][0] <= t:
            _, c = heapq.heappop(nexts)
            if t >= stop: continue
            it, quick = R.choice(RUNS[c < builders]); live[c] = (it, quick, len(it)); quicks += quick
            for m, (r, p, gap) in enumerate(it):
                if p is None: asks(t, c, m, gap)
        else:
            _, me, c, m, a = heapq.heappop(looks); r = live[c][0][m][0]; quick = live[c][1] and not r["big"]; wait[me] = r; w = t - a
            ahead = [x for k, x in wait.items() if k < me]; first = past and quick and bool(ahead)
            kept = 0 if first else sum(min(x["least"], x["most"]) for x in ahead); most = min(r["most"], cap, 4 if first else IN_ALL)
            if free - kept >= min(need(r, w), most):
                h = min(most, free - kept); free -= h; del wait[me]; d = r["dur"] * (r["had"] / h) ** POWER * math.exp(V.gauss(0, sd(r["dur"]))); busy += h * d
                heapq.heappush(ends, (t + d, h, c, m)); out.append((r["tests"] == "scenarios-whole", r["big"], quick, w / 60, (w + d) / 60))
            else: heapq.heappush(looks, (t + 1, me, c, m, a))
    m = lambda v: sum(v) / len(v) if v else None
    return dict(quick=m([o[3] for o in out if o[2]]), long=m([o[3] for o in out if o[1]]), short=m([o[3] for o in out if not o[1]]), landing=m([o[4] for o in out if o[0]]), rate=quicks / hours, busy=busy / IN_ALL / stop)
P = {"today's": {}, "9 then 7": dict(cap=9, half=True), "and quick checks first": dict(cap=9, half=True, past=True)}; CASES = (1, 2, 3, 5); OTHERS = 3; R = 16
def go(a): p, b, s = a; return a, play(s, b, OTHERS, **P[p])
if __name__ == "__main__":
    print("runs in the record: builders", len(RUNS[True]), "quick", sum(q for _, q in RUNS[True]), "| others", len(RUNS[False]), "quick", sum(q for _, q in RUNS[False]))
    with ProcessPoolExecutor(6) as ex: got = dict(ex.map(go, [(p, b, s) for p in P for b in CASES for s in range(R)], chunksize=3))
    m = lambda x: sum(x) / len(x)
    for b in CASES:
        print(f"{b} builders, {OTHERS} others:", ", ".join(f"{m([got[p, b, s]['rate'] for s in range(R)]):.0f}" for p in P), "quick commands an hour in all; busy", f"{m([got['9 then 7', b, s]['busy'] for s in range(R)]):.0%}")
        for p in P:
            f = lambda k: [x for x in (got[p, b, s][k] for s in range(R)) if x is not None]; l = f("landing")
            print(f"    {p:23}", "  ".join(f"{k} {m(f(k)):5.2f}" for k in ("quick", "long", "short", "landing")), f"(luck {2*math.sqrt(sum((y-m(l))**2 for y in l)/(len(l)-1)/len(l)):.1f}, from {len(l)})")
