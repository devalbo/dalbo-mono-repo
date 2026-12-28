"""As crew_work.py, with every chance asked of `Draws`, by who and which of theirs it is: so each policy is given the same days, and how a number is drawn can change with no caller changing. python3 -I -B crew_drawn.py [longest gap, minutes: 30] [how many cases]"""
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
COUNTS = []
for v in whose.values():
    k = 0
    for _, _, quick in sorted(v):
        if quick: k += 1
        else: COUNTS.append(k); k = 0
def beta(R, of): return R.betavariate(of[0] + 1, of[1] - of[0] + 1)
class Draws:
    """Asked a question, answers it. Now: counts are a Beta, lists are the record's own, one at a time."""
    SENT_BACK = ((3, 20), (6, 20), (9, 20)); STOPPED, FAILS, REWORK = (5, 30), (4, 30), (5, 10)
    def __init__(self, seed): self.seed = seed
    def by(self, *key): return random.Random(f"{self.seed}/{key}")
    def begins(self, c): return self.by("begins", c).uniform(0, 600)
    def run(self, kind, c, n): return self.by("run", c, n).choice(POOL[kind])
    def rest(self, c, n): return self.by("rest", c, n).choice(RESTS)
    def quick_before(self, c, s): return max(1, self.by("before", c, s).choice(COUNTS))
    def quick_in_rework(self, c, s, k): R = self.by("rework", c, s, k); return max(1, round(R.choice(COUNTS) * beta(R, self.REWORK)))
    def sent_back(self, c, s, k): R = self.by("slice", c, s); p = beta(R, R.choice(self.SENT_BACK)); return self.by("sent", c, s, k).random() < p
    def landing(self, piece, k):
        R = self.by("landing", piece, k); x = R.random(); a, b = beta(R, self.STOPPED), beta(R, self.FAILS)
        return ("stopped", R.random()) if x < a else ("fails", 1) if x < a + b else ("passes", 1)
    def took(self, c, n, m, d): return math.exp(self.by("took", c, n, m).gauss(0, sd(d)))
def play(seed, coders, cap=13, half=False, past=False, holds=0, hours=12):
    D = Draws(seed); free = IN_ALL; q = 0; stop = hours * 3600; ready = []; L = coders; idle = True; landed = back = handed = quicks = 0; clear = 0; land = None
    ends, looks, wait, live, out, runs = [], [], {}, {}, [], []; nth = {c: 0 for c in range(coders + 1)}; at = {c: [0, D.quick_before(c, 0), 0] for c in range(coders)}
    nexts = [(D.begins(c), c) for c in range(coders)]; heapq.heapify(nexts)
    def asks(t, c, m, gap): nonlocal q; q += 1; heapq.heappush(looks, (t + gap, q, c, m, t + gap))
    def begin(t, c, kind, share=1):
        nth[c] += 1; it = D.run(kind, c if c < coders else land[0], nth[c] if c < coders else land[1]); live[c] = [it, kind, len(it), t, share]
        for m, (r, p, gap) in enumerate(it):
            if p is None: asks(t, c, m, gap)
    def lands(t): nonlocal idle, land; idle = False; land = (ready.pop(0), 0, None); again(t)
    def again(t): nonlocal land; how = D.landing(land[0], land[1]); land = (land[0], land[1] + 1, how[0]); begin(t, L, "landing", how[1])
    def need(x, w):
        most = min(x["most"], cap); least = min(x["least"], most)
        if not x["big"] or w >= x["patience"]: return least
        return most if not half or w < 180 else max(least, min(most, math.ceil(x["most"] / 2)))
    while nexts or looks or ends:
        t = min(x[0][0] for x in (nexts, looks, ends) if x)
        if ends and ends[0][0] <= t:
            _, h, c, m = heapq.heappop(ends); free += h; v = live[c]; v[2] -= 1
            for k, (r, p, gap) in enumerate(v[0]):
                if p == m: asks(t, c, k, gap)
            if v[2]: continue
            if v[4] == 1: runs.append((v[1], (t - v[3]) / 60))
            del live[c]
            if v[1] == "quick": at[c][1] -= 1
            elif v[1] == "handoff":
                handed += 1; s, _, k = at[c]
                if D.sent_back(c, s, k): back += 1; at[c] = [s, D.quick_in_rework(c, s, k), k + 1]
                else: ready.append((c, s)); at[c] = [s + 1, D.quick_before(c, s + 1), 0]
                if ready and idle and t < stop: lands(t)
            elif land[2] == "passes":
                landed += t < stop; idle = True
                if ready and t < stop: lands(t)
            else: heapq.heappush(nexts, (t + 600, c))
            if c < coders: heapq.heappush(nexts, (t + D.rest(c, nth[c]), c))
        elif nexts and nexts[0][0] <= t:
            _, c = heapq.heappop(nexts)
            if t >= stop: continue
            if c == L: again(t)
            elif L in live and t - live[L][3] < holds: heapq.heappush(nexts, (t + 20, c))
            elif at[c][1] > 0: quicks += 1; begin(t, c, "quick")
            else: begin(t, c, "handoff")
        else:
            _, me, c, m, a = heapq.heappop(looks); v = live[c]; r = v[0][m][0]; quick = v[1] == "quick" and not r["big"]; wait[me] = r; w = t - a
            ahead = [x for k, x in wait.items() if k < me]; first = past and quick and bool(ahead)
            kept = 0 if first else sum(min(x["least"], x["most"]) for x in ahead); most = min(r["most"], cap, 4 if first else IN_ALL)
            if free - kept >= min(need(r, w), most):
                h = min(most, free - kept); free -= h; del wait[me]; d = v[4] * r["dur"] * (r["had"] / h) ** POWER * D.took(c, nth[c], m, r["dur"])
                heapq.heappush(ends, (t + d, h, c, m)); out.append((v[1], r["big"], w / 60)); clear += h * d
            else: heapq.heappush(looks, (t + 1, me, c, m, a))
    m = lambda v: sum(v) / len(v) if v else None
    return dict(quickwait=m([o[2] * 60 for o in out if o[0] == "quick" and not o[1]]), handoff=m([d for k, d in runs if k == "handoff"]), landing=m([d for k, d in runs if k == "landing"]), landed=landed, handed=handed, back=back, quicks=quicks / hours, waiting=len(ready), busy=clear / IN_ALL / stop)
P = {"today's": {}, "9 then 7": dict(cap=9, half=True), "and quick checks first": dict(cap=9, half=True, past=True)}; R = 24
HOLDS = {"": 0, ", holding back for its first 3 minutes": 180, ", holding back for all of it": math.inf}
CASES = [(f"{n} coders{h}", dict(coders=n, holds=HOLDS[h])) for n in (2, 3, 5) for h in HOLDS]
if len(sys.argv) > 2: CASES = CASES[:int(sys.argv[2])]
def go(a): p, i, s = a; return a, play(s, **CASES[i][1], **P[p])
if __name__ == "__main__":
    with ProcessPoolExecutor(6) as ex: got = dict(ex.map(go, [(p, i, s) for p in P for i in range(len(CASES)) for s in range(R)], chunksize=3))
    m = lambda x: sum(x) / len(x); luck = lambda x: 2 * math.sqrt(sum((y - m(x)) ** 2 for y in x) / (len(x) - 1) / len(x)); T0 = "today's"
    for i, (name, _) in enumerate(CASES):
        g = lambda p, k: [got[p, i, s][k] or 0 for s in range(R)]
        print(f"{name}: {m(g(T0,'quicks')):.0f} quick commands an hour, {sum(g(T0,'back'))/sum(g(T0,'handed')):.0%} sent back, busy {m(g(T0,'busy')):.0%}, left waiting to land {m(g(T0,'waiting')):.1f}")
        for p in P:
            line = f"    {p:23} quick waits {m(g(p,'quickwait')):4.0f} s  hand-off {m(g(p,'handoff')):5.1f}  landing {m(g(p,'landing')):5.1f} min  landed {m(g(p,'landed')):4.1f}"
            for k in ("landing", "landed"):
                d = [a - b for a, b in zip(g(p, k), g(T0, k))]
                if p != T0: line += f"   {k} {m(d):+.1f} (luck {luck(d):.1f}, more in {sum(x>0 for x in d)}, fewer in {sum(x<0 for x in d)} of {R})"
            print(line)
