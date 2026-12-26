# slice-031h1 on slice-031h2: turns and the room kept from the heaviest, tried on made-up orders. By cl-albo1, 2026-12-24.
# It leaves out: kills, abandoned suites, two formats, and what a crowded computer costs.
import random, sys, time
FROM = int(sys.argv[1]) if len(sys.argv) > 1 else 0

def hold(limit, kept):            # the most the heaviest have between them
    return min(limit, max(limit - kept, 4))

def order(seed, naive):
    r = random.Random(seed)
    L = r.choice([13, 13, 13, 8, 6, 4, 2])
    H = hold(L, 4)
    own = {"a": L, "b": r.choice([L, max(1, L // 2)])}
    todo = []
    for i in range(r.randint(5, 25)):
        kind = r.choice(["heavy", "long", "short", "short", "short"])
        watching = r.random() < 0.06
        typed = not watching and r.random() < 0.1
        most = {"heavy": 13, "long": 13, "short": r.randint(1, 4)}[kind]
        least = {"heavy": 4, "long": 4, "short": 1}[kind]
        if typed: most = least = r.randint(1, 10)
        if watching: most = least = 1
        todo.append(dict(i=i, heavy=kind == "heavy" and not watching, kind=kind, watching=watching, typed=typed, most=most, least=least,
                         ws=r.choice("ab"), at=r.randint(0, 40), work=r.randint(1, 60), n=0, refused=False, done=False, began=None,
                         patience=r.randint(1, 12) if kind != "short" and not typed and not watching else 0))
    todo.sort(key=lambda s: (s["at"], s["i"]))
    worst = 0
    for t in range(6000):
        run = [s for s in todo if s["n"] and not s["done"]]
        for s in run:
            if not s["watching"]:
                s["work"] -= 1
                if s["work"] <= 0: s["done"] = True
        wait = [s for s in todo if s["at"] <= t and not s["n"] and not s["refused"]]
        seen = list(range(len(wait))); r.shuffle(seen)
        for k in seen:
            s = wait[k]
            if s["n"] or s["refused"]: continue
            live = [x for x in todo if x["n"] and not x["done"]]
            opened = sum(x["n"] for x in live if x["watching"])
            def used(f): return sum(x["n"] for x in live if f(x))
            free = L - used(lambda x: True)
            hfree = H - used(lambda x: x["heavy"])
            def room(x):
                own_open = sum(y["n"] for y in live if y["watching"] and y["ws"] == x["ws"])
                m = min(L - opened, own[x["ws"]] - own_open)
                return min(m, H) if x["heavy"] else m
            def least(x):
                if x["typed"]: return x["least"]
                m = min(x["least"], room(x))
                if not x["heavy"] and not naive and L > H: m = min(m, max(1, L - H - opened))
                return m
            def never(x): return room(x) < 1 or (x["typed"] and x["least"] > room(x))
            if never(s): s["refused"] = True; continue
            def ownfree(x): return own[x["ws"]] - used(lambda y: y["ws"] == x["ws"])
            ahead = [x for x in wait[:k] if not x["n"] and not x["refused"] and not never(x)
                     and not (x["ws"] != s["ws"] and ownfree(x) < least(x))]
            hl = sum(least(x) for x in ahead if x["heavy"]); ll = sum(least(x) for x in ahead if not x["heavy"])
            leave = ll + (hl if naive else min(hl, max(0, hfree)))
            n = min(s["most"], free - leave, ownfree(s) - sum(least(x) for x in ahead if x["ws"] == s["ws"] and not (x["heavy"] and not naive and hfree < least(x))))
            if s["heavy"]: n = min(n, hfree - hl)
            wants = min(s["most"], room(s)) if t - s["at"] < s["patience"] else least(s)
            if n >= wants: s["n"] = n; s["began"] = t
            live = [x for x in todo if x["n"] and not x["done"]]
            assert sum(x["n"] for x in live) <= L, "over the limit"
            assert sum(x["n"] for x in live if x["heavy"]) <= H, "over the heaviest's"
            for w in own: assert sum(x["n"] for x in live if x["ws"] == w) <= own[w], "over its own"
        if all(s["done"] or s["refused"] or (s["watching"] and s["n"]) for s in todo): break
    stuck = [s for s in todo if not s["n"] and not s["refused"]]
    waits = [s["began"] - s["at"] for s in todo if s["began"] is not None and s["kind"] == "short" and L == 13 and not s["typed"]]
    return len(stuck), waits

began = time.time()
for naive in (False, True):
    stuck = orders = 0; waits = []
    while time.time() - began < (14 if not naive else 20) and orders < 20000:
        n, w = order(FROM + orders, naive); orders += 1; stuck += n > 0; waits += w
    waits.sort()
    print("as it was" if naive else "the new rule", orders, "orders,", stuck, "with a suite stuck; a short suite on 13 waits: middle", waits[len(waits)//2], "19 in 20 under", waits[int(len(waits)*.95)], "worst", waits[-1])
