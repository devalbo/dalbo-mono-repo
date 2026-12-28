"""So many clankers on so many workers: each works a while, starts a run, waits for it, and goes on. How long a suite takes varies, by its size. python3 -I -B crew.py"""
import importlib.util, heapq, random, math, bisect
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
sp = importlib.util.spec_from_file_location("q", Path(__file__).with_name("queue_once.py")); q = importlib.util.module_from_spec(sp); sp.loader.exec_module(q)
S = q.S; T = q.T; POWER = .5
info = {r["id"]: dict(r) for r in q.c.execute("select id, who, command, since, endedAt from check_runs where endedAt is not null")}
# How much the same tests vary, by how long they take: the spread of the log, with their workers taken out.
g = {}
for r in S:
    if r["ended"] == "finished" and r["of"] > 0: g.setdefault((r["package"], r["tests"], r["of"]), []).append(math.log(r["dur"] * r["had"] ** POWER))
SIZES = [(0, 10), (10, 60), (60, 300), (300, 1e9)]; pool = {s: [] for s in SIZES}; typical = {}
for k, v in g.items():
    if len(v) < 4: continue
    m = sum(v) / len(v); med = sorted(r["dur"] for r in S if (r["package"], r["tests"], r["of"]) == k)[len(v) // 2]
    for s in SIZES:
        if s[0] <= med < s[1]: pool[s] += [(x - m) * math.sqrt(len(v) / (len(v) - 1)) for x in v]
def spread(v): return math.sqrt(sum(x * x for x in v) / len(v)) if v else 0
def robust(v): a = sorted(abs(x) for x in v); return a[len(a) // 2] * 1.48 if a else 0
SD = {s: robust(v) for s, v in pool.items()}
sd = lambda sec: next(SD[s] or .15 for s in SIZES if s[0] <= sec < s[1])
runs = {}
for r in S:
    if r["run"] in info and not r["typed"]: runs.setdefault(r["run"], []).append(r)
RUNS = []
for k, v in runs.items():
    v.sort(key=lambda r: r["asked"]); a0 = v[0]["a"]; it = []
    for n, r in enumerate(v):
        prev = [m for m, x in enumerate(v[:n]) if x["a"] + x["was"] + x["dur"] <= r["a"]]
        p = max(prev, key=lambda m: v[m]["a"] + v[m]["was"] + v[m]["dur"]) if prev else None
        it.append((r, p, r["a"] - a0 if p is None else r["a"] - (v[p]["a"] + v[p]["was"] + v[p]["dur"])))
    RUNS.append((it, info[k]["command"] in ("quick", "vitest")))
by = {}
for r in info.values(): by.setdefault(r["who"], []).append((T(r["since"]), T(r["endedAt"])))
THINK = [b[0] - a[1] for v in by.values() for a, b in zip(sorted(v), sorted(v)[1:]) if 0 < b[0] - a[1] < 1800]
def play(seed, clankers, inall, cap=1.0, half=False, past=False, hours=12, vary=True):
    R = random.Random(seed); V = random.Random(seed + 999); top = max(1, round(inall * cap)); free = inall; ends = []; looks = []; wait = {}; n = 0; turn = 0; out = []; busy = 0; stop = hours * 3600; lost = 0
    nexts = [(R.uniform(0, 600), c) for c in range(clankers)]; heapq.heapify(nexts); live = {}
    def begin(t, c):
        nonlocal n
        it, dev = R.choice(RUNS); live[c] = [len(it), [None] * len(it), it, dev]
        for m, (r, p, gap) in enumerate(it):
            if p is None: n += 1; heapq.heappush(looks, (t + gap, n, c, m, t + gap))
    while nexts or looks or ends:
        t = min(x[0][0] for x in (nexts, looks, ends) if x)
        if ends and ends[0][0] <= t:
            _, h, c, m = heapq.heappop(ends); free += h; L = live[c]; L[0] -= 1
            for k, (r, p, gap) in enumerate(L[2]):
                if p == m: n += 1; heapq.heappush(looks, (t + gap, n, c, k, t + gap))
            if L[0] == 0: heapq.heappush(nexts, (t + R.choice(THINK), c))
            continue
        if nexts and nexts[0][0] <= t:
            _, c = heapq.heappop(nexts)
            if t < stop: begin(t, c)
            continue
        _, me, c, m, a = heapq.heappop(looks); r = live[c][2][m][0]; dev = live[c][3] and not r["big"]
        wait[me] = (r, a); w = t - a; most = min(inall if r["most"] >= 13 else r["most"], top)
        def need(x, xw):
            mo = min(inall if x["most"] >= 13 else x["most"], top); le = min(x["least"], mo)
            if not x["big"] or xw >= x["patience"]: return le
            return mo if not half or xw < 180 else max(le, min(mo, math.ceil(inall / 2)))
        ahead = [x for k, (x, _) in wait.items() if k < me]; kept = 0 if past and dev else sum(min(x["least"], x["most"]) for x in ahead)
        if past and dev and ahead: most = min(most, 4)
        if free - kept >= min(need(r, w), most):
            h = min(most, free - kept); free -= h; d = r["dur"] * (r["had"] / h) ** POWER * (math.exp(V.gauss(0, sd(r["dur"]))) if vary else 1); busy += h * d
            heapq.heappush(ends, (t + d, h, c, m)); del wait[me]; out.append((r["tests"] == "scenarios-whole", r["big"], dev, w, w + d)); lost += w
        else: heapq.heappush(looks, (t + 1, me, c, m, a))
    m = lambda v: sum(v) / len(v) / 60 if v else float("nan")
    return dict(landing=m([o[4] for o in out if o[0]]), long=m([o[3] for o in out if o[1]]), short=m([o[3] for o in out if not o[1]]), dev=m([o[3] for o in out if o[2]]), busy=busy / inall / stop, suites=len(out))
P = {"today's": {}, "most 0.7, then half": dict(cap=.7, half=True), "and dev runs past": dict(cap=.7, half=True, past=True)}
def one(a): p, c, w, s, v = a; return a, play(s, c, w, vary=v, **P[p])
if __name__ == "__main__":
    print("how much the same tests vary, by how long they take:"); [print(f"  {a:>4}-{b:<6.0f} s  typically x or / {math.exp(SD[a,b]):.2f}   with the odd ones {math.exp(spread(pool[a,b])):.2f}   from {len(pool[a,b])}") for a, b in SIZES]
    print(len(RUNS), "runs to draw from;", len(THINK), "gaps between a clanker's runs, middle", round(sorted(THINK)[len(THINK)//2]), "s")
    C, W, R = (2, 4, 6, 8), (8, 13, 20), range(6); jobs = [(p, c, w, s, True) for p in P for c in C for w in W for s in R] + [("today's", 4, 13, s, False) for s in R]
    with ProcessPoolExecutor(6) as ex: got = dict(ex.map(one, jobs, chunksize=3))
    def av(p, c, w, k, v=True): x = [got[p, c, w, s, v][k] for s in R]; x = [y for y in x if y == y]; return sum(x) / len(x) if x else float("nan")
    for w in W:
        for c in C: print(f"{w:2} workers {c} clankers  busy {av(chr(116)+'oday'+chr(39)+'s',c,w,'busy'):4.0%} |", " | ".join(f"{p}: landing {av(p,c,w,'landing'):5.1f} long {av(p,c,w,'long'):4.1f} short {av(p,c,w,'short'):4.1f} dev {av(p,c,w,'dev'):4.1f}" for p in P))
    print("4 clankers, 13, today's, no variance:", {k: round(av("today's", 4, 13, k, False), 2) for k in ("landing", "long", "short", "dev")})
