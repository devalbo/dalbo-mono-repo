# A cap on the heaviest suites together, tried on our suites' times: a rough model, by cl-albo1, 2026-12-24, from ../pool-model.py.
# The rules are slice-031h's as built at 72833668: 13 workers, long from 30 s, 4 at least, a tenth of the usual time waited for more.
import random, statistics as st
CORES, POOL, LEAST, LONG, HEAVY = 14, 13, 4, 30, 600
# The suites' times at 0.55 of ../pool-model.py's, by cl-rp1/561: so it gives what was measured, 460 s for one check alone, and 934, 1,240 and
# 1,358 s for slice-031h's three at once.
S = [(n, round(s * .55)) for n, s in [('scenarios', 7800), ('integration', 1200), ('property', 300), ('store-integration', 289), ('unit', 200)] + [('small', 20)] * 8]
def run(cap, known, starts, seed, middling=LEAST):
    r = random.Random(seed)
    T = [dict(c=c, n=n, s=s, left=s, at=t0 + r.random() * 3, w=0, got=None, end=None) for c, t0 in enumerate(starts) for n, s in S]
    t = 0
    while any(x['end'] is None for x in T):
        live = [x for x in T if x['end'] is None]
        free = POOL - sum(x['w'] for x in live if not x.get('extra'))
        hfree = cap - sum(x['w'] for x in live if x['s'] >= HEAVY)
        wait = [x for x in live if x['got'] is None and x['at'] <= t]; r.shuffle(wait)
        for x in wait:
            short = known and x['s'] < LONG; heavy = x['s'] >= HEAVY
            room = min(free, hfree) if heavy else free
            most = min(POOL, cap) if heavy else POOL
            want = most if x['s'] >= LONG else (max(1, round(POOL * x['s'] / LONG)) if known else 4)
            if not short:
                patience = x['s'] * .1 if known else 0
                need = want if t - x['at'] < patience else min(LEAST if heavy else middling, want)
                if room < need: continue
            x['w'] = max(1, min(want, room)); x['extra'] = room < 1; x['got'] = t
            if not x['extra']:
                free -= x['w']
                if heavy: hfree -= x['w']
        busy = [x for x in live if x['got'] is not None]; tot = sum(x['w'] for x in busy)
        for x in busy:
            x['left'] -= x['w'] * min(1, CORES / tot) * 2
            if x['left'] <= 0: x['end'] = t
        t += 2
    fin = [max(x['end'] for x in T if x['c'] == c) - s for c, s in enumerate(starts)]
    w = lambda f: [x['got'] - x['at'] for x in T if f(x)]
    return fin, w(lambda x: x['s'] < LONG), w(lambda x: LONG <= x['s'] < HEAVY)
m = lambda v: f'{st.median(v)/60:5.0f}{max(v)/60:5.0f}'
print('minutes: middle, worst   one alone  three at once  small wait  middling wait')
for known in (False, True):
    for cap, mid in ((13, 4), (13, 3), (10, 4), (10, 3), (9, 4), (8, 4)):
        a, b, sm, mi = [], [], [], []
        for s in range(8):
            a += run(cap, known, [0], s, mid)[0]; r = random.Random(s)
            f, x, y = run(cap, known, [0, r.randrange(300), r.randrange(300)], s, mid); b += f; sm += x; mi += y
        print(f"{'times known ' if known else 'a new worktree'} cap {cap:2} middling least {mid}  {m(a)}   {m(b)}     {m(sm)}   {m(mi)}")
