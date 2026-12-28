"""The work itself: coders (builders and maintenance alike) code, check quickly, and hand off with a check; a hand-off is sent back by how difficult its slice is; what passes waits for a lander, who alone runs landing checks. 13 workers. python3 -I -B crew_work.py [the longest gap, in minutes, that's coding or reviewing: 30] [only the first so many cases]"""
import importlib.util, sys, heapq, random, math
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
sp = importlib.util.spec_from_file_location("crew", Path(__file__).with_name("crew.py")); crew = importlib.util.module_from_spec(sp); sys.modules["crew"] = crew; sp.loader.exec_module(crew)
T, sd, POWER = crew.T, crew.sd, crew.POWER; IN_ALL = 13; REST_UP_TO = 60 * (float(sys.argv[1]) if len(sys.argv) > 1 else 30); LANDER = "cl-ops1"; CODERS = ("cl-vk7", "cl-rv1", "cl-rp1"); QUICK = ("quick", "vitest")
POOL = {"quick": [], "handoff": [], "landing": []}
for run, (it, _) in zip(crew.runs, crew.RUNS):
    who, cmd = crew.info[run]["who"], crew.info[run]["command"]; whole = any(r["tests"] == "scenarios-whole" for r, _, _ in it)
    if who in CODERS and cmd in QUICK and not whole: POOL["quick"].append(it)
    elif who in CODERS and cmd.startswith("check") and not whole: POOL["handoff"].append(it)
    elif who == LANDER and cmd.startswith("check") and whole: POOL["landing"].append(it)
RESTS = []; whose = {}
for r in crew.info.values():
    if r["who"] in CODERS: whose.setdefault(r["who"], []).append((T(r["since"]), T(r["endedAt"]), r["command"] in QUICK))
for v in whose.values():
    v.sort(); end, quick = v[0][1], v[0][2]
    for since, ended, k in v[1:]:
        if quick and 0 < since - end < REST_UP_TO: RESTS.append(since - end)
        if ended >= end: end, quick = ended, k
CHECKS = sum(1 for r in crew.info.values() if r["who"] in CODERS and r["command"].startswith("check")); QUICKS = sum(1 for r in crew.info.values() if r["who"] in CODERS and r["command"] in QUICK)
BEFORE = QUICKS / CHECKS                                    # quick commands to a hand-off's check, on average
FAILS = {"easy": .25, "middling": .47, "hard": .7}          # a guess round what was recorded: 60 heads sent back, to 67 slices passed
LAND_FAILS = 13 / 36; REWORK = .5                           # recorded; and a guess: half as many quick commands in a rework
def play(seed, coders, landers=1, mix=("easy", "middling", "hard"), cap=13, half=False, past=False, hours=12):
    R, V = random.Random(seed), random.Random(seed + 999); free = IN_ALL; n = 0; stop = hours * 3600; ready = []; idle = list(range(coders, coders + landers)); landed = back = handed = quicks = 0; clear = 0
    ends, looks, wait, live, out, runs = [], [], {}, {}, [], []; nexts = [(R.uniform(0, 600), c) for c in range(coders)]; heapq.heapify(nexts); at = {}
    def left(scale): return 1 + int(R.expovariate(1 / (BEFORE * scale)))
    def fresh(c): at[c] = [R.choice(mix), left(1)]
    for c in range(coders): fresh(c)
    def asks(t, c, m, gap): nonlocal n; n += 1; heapq.heappush(looks, (t + gap, n, c, m, t + gap))
    def begin(t, c, kind):
        it = R.choice(POOL[kind]); live[c] = [it, kind, len(it), t]
        for m, (r, p, gap) in enumerate(it):
            if p is None: asks(t, c, m, gap)
    def need(x, waited):
        most = min(x["most"], cap); least = min(x["least"], most)
        if not x["big"] or waited >= x["patience"]: return least
        return most if not half or waited < 180 else max(least, min(most, math.ceil(x["most"] / 2)))
    while nexts or looks or ends:
        t = min(x[0][0] for x in (nexts, looks, ends) if x)
        if ends and ends[0][0] <= t:
            _, h, c, m = heapq.heappop(ends); free += h; L = live[c]; L[2] -= 1
            for k, (r, p, gap) in enumerate(L[0]):
                if p == m: asks(t, c, k, gap)
            if L[2]: continue
            runs.append((L[1], (t - L[3]) / 60))
            if L[1] == "quick": at[c][1] -= 1; heapq.heappush(nexts, (t + R.choice(RESTS), c))
            elif L[1] == "handoff":
                handed += 1
                if R.random() < FAILS[at[c][0]]: back += 1; at[c][1] = left(REWORK)
                else: ready.append(t); fresh(c)
                heapq.heappush(nexts, (t + R.choice(RESTS), c))
                if ready and idle and t < stop: ready.pop(0); begin(t, idle.pop(), "landing")
            else:
                if R.random() < LAND_FAILS: heapq.heappush(nexts, (t + 600, c))
                else:
                    landed += t < stop
                    if ready and t < stop: ready.pop(0); begin(t, c, "landing")
                    else: idle.append(c)
        elif nexts and nexts[0][0] <= t:
            _, c = heapq.heappop(nexts)
            if t >= stop: continue
            if c >= coders: begin(t, c, "landing")
            elif at[c][1] > 0: quicks += 1; begin(t, c, "quick")
            else: begin(t, c, "handoff")
        else:
            _, me, c, m, a = heapq.heappop(looks); r = live[c][0][m][0]; quick = live[c][1] == "quick" and not r["big"]; wait[me] = (r, a); w = t - a
            ahead = [x for k, (x, _) in wait.items() if k < me]; first = past and quick and bool(ahead)
            kept = 0 if first else sum(min(x["least"], x["most"]) for x in ahead); most = min(r["most"], cap, 4 if first else IN_ALL)
            if free - kept >= min(need(r, w), most):
                h = min(most, free - kept); free -= h; del wait[me]; d = r["dur"] * (r["had"] / h) ** POWER * math.exp(V.gauss(0, sd(r["dur"])))
                heapq.heappush(ends, (t + d, h, c, m)); out.append((live[c][1], r["big"], w / 60)); clear += h * d
            else: heapq.heappush(looks, (t + 1, me, c, m, a))
    m = lambda v: sum(v) / len(v) if v else None
    return dict(quickwait=m([o[2] * 60 for o in out if o[0] == "quick" and not o[1]]), handoff=m([d for k, d in runs if k == "handoff"]), landing=m([d for k, d in runs if k == "landing"]), landed=landed, handed=handed, back=back, quicks=quicks / hours, waiting=len(ready), busy=clear / IN_ALL / stop)
P = {"today's": {}, "9 then 7": dict(cap=9, half=True), "and quick checks first": dict(cap=9, half=True, past=True)}; R = 24
CASES = [("2 coders", dict(coders=2)), ("3 coders", dict(coders=3)), ("5 coders", dict(coders=5)), ("3 coders, all easy", dict(coders=3, mix=("easy",))), ("3 coders, all hard", dict(coders=3, mix=("hard",)))]
def go(a): p, i, s = a; return a, play(s, **CASES[i][1], **P[p])
if len(sys.argv) > 2: CASES = CASES[:int(sys.argv[2])]
if __name__ == "__main__":
    print({k: len(v) for k, v in POOL.items()}, f"runs to draw from; {BEFORE:.0f} quick commands to a hand-off's check; rests: {sum(x > 15 for x in RESTS)/len(RESTS):.0%} are over 15 s; {sum(RESTS)/len(RESTS):.0f} s on average, of {len(RESTS)}")
    with ProcessPoolExecutor(6) as ex: got = dict(ex.map(go, [(p, i, s) for p in P for i in range(len(CASES)) for s in range(R)], chunksize=3))
    m = lambda x: sum(x) / len(x); luck = lambda x: 2 * math.sqrt(sum((y - m(x)) ** 2 for y in x) / (len(x) - 1) / len(x))
    for i, (name, _) in enumerate(CASES):
        g = lambda p, k: [x for x in (got[p, i, s][k] for s in range(R)) if x is not None]; q = "today's"
        print(f"{name} and a lander: {m(g(q,'quicks')):.0f} quick commands an hour, {m(g(q,'handed')):.1f} hand-offs in 12 h, {sum(g(q,'back'))/sum(g(q,'handed')):.0%} sent back, busy {m(g(q,'busy')):.0%}")
        for p in P: print(f"    {p:23} quick waits {m(g(p,'quickwait')):4.0f} s   hand-off's check {m(g(p,'handoff')):5.1f} min ({luck(g(p,'handoff')):.1f})   landing {m(g(p,'landing')):5.1f} min ({luck(g(p,'landing')):.1f})   landed {m(g(p,'landed')):4.1f} ({luck(g(p,'landed')):.1f})   hand-offs {m(g(p,'handed')):4.1f}   left waiting to land {m(g(p,'waiting')):.1f}")
