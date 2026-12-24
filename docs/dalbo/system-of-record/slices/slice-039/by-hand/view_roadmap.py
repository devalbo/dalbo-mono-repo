"""python3 -I view_roadmap.py [short|plan|full] [--show-grid]: the open slices, as slice-039 has `dalbo view roadmap`. Reads only.
short, the default: what's being built or has an owner, by state, then by roadmap.md's order, then those with no place. plan: the order meant, and what each gives. full: every open slice and column.
States and names are from the rows in store/; plan's order and words from roadmap.md, "The order now", since no row has them.
cl-albo1's, by hand till slice-039 is built, 2026-12-23; not dalbo's code. No --all, --owner, --state or --format."""
import glob, json, os, re, shutil, sys
FLAVORS = ["short", "plan", "full"]
words = [a for a in sys.argv[1:] if a != "--show-grid"]
grid = "--show-grid" in sys.argv
flavor = words[0] if words else "short"
if flavor not in FLAVORS or len(words) > 1: sys.exit(f"no flavor {' '.join(words)!r}: one of {', '.join(FLAVORS)}")
store = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../store")
rows = []
for p in glob.glob(store + "/**/*.jsonl", recursive=True):
    for l in open(p):
        try: r = json.loads(l)
        except ValueError: continue
        if isinstance(r, dict) and str(r.get("type", "")).startswith("slice"): rows.append(r)
rows.sort(key=lambda r: (r["atTime"], r["id"]))
S = {}
for r in rows:
    if "sliceId" not in r: continue
    s = S.setdefault(r["sliceId"], dict(name="-", parent=None, state=None, owner=None, added=None))
    if r["type"] == "sliceAdded": s.update(name=" ".join(r["sliceName"].split()), parent=r["parentSliceId"], added=s["added"] or r["atTime"])
    if r["type"] == "sliceStateSet": s["state"] = r["sliceState"]
    if r["type"] == "sliceOwnerSet": s["owner"] = r["sliceOwner"]
ENDED = {"landed-on-main", "landed-on-parent", "dropped"}
ORDER = ["building", "planned", None, "backlog"]
S = {i: s for i, s in S.items() if "." not in i}  # a purpose's part is never shown nor counted
parts = lambda i: [j for j, s in S.items() if s["parent"] == i]
is_open = lambda i: S[i]["state"] not in ENDED
def place(i):
    mine = [ORDER.index(S[i]["state"]) if S[i]["state"] in ORDER else 2] if is_open(i) else []
    return min(mine + [place(j) for j in parts(i)], default=9)
key = lambda i: (place(i), S[i]["added"] or "9", i)
HOLES = [("WAITS FOR", "slice-020"), ("ORDER", "no slice yet: item 101"), ("APPROVED", "slice-002c"), ("BUILT BY", "no slice yet: item 101"), ("WHAT YOU GET", "no slice yet: item 101")]
def stands(b):
    s = S.get(b, {}).get("state")
    return b + {"landed-on-main": ", landed: overdue", "dropped": ", dropped: no slice brings it"}.get(s, "")
def table(out, cut=True):
    """Columns to their widest, nothing cut. In a grid, for a person, the last is cut to the terminal, or to 100 where there's none, unless told not to."""
    w = [max(len(r[c]) for r in out) for c in range(len(out[0]))]
    if cut and grid: w[-1] = min(w[-1], max(20, shutil.get_terminal_size((100, 24)).columns - sum(w[:-1]) - (3 * len(w) + 1)))
    fit = lambda x, n: x.ljust(n) if len(x) <= n else x[: n - 1] + "…"
    line = lambda a, b, c: a + b.join("─" * (n + 2) for n in w) + c
    if grid: print(line("┌", "┬", "┐"))
    for k, r in enumerate(out):
        if grid and k: print(line("├", "┼", "┤"))
        cells = [fit(x, n) for x, n in zip(r, w)]
        print("│ " + " │ ".join(cells) + " │" if grid else "  ".join(cells).rstrip())
    if grid: print(line("└", "┴", "┘"))
def full():
    out = [["SLICE", "STATE", "OWNER", "PARTS"] + [h for h, _ in HOLES] + ["NAME"]]
    def show(i, depth):
        n, all_ = sum(map(is_open, parts(i))), parts(i)
        out.append(["  " * depth + i, S[i]["state"] or "-", S[i]["owner"] or "-", "-" if not all_ else f"{n} open" if n else "all ended"] + ["not built"] * len(HOLES) + [S[i]["name"]])
        for j in sorted(filter(is_open, all_), key=key): show(j, depth + 1)
    for i in sorted((i for i in S if is_open(i) and not (S[i]["parent"] in S and is_open(S[i]["parent"]))), key=key): show(i, 0)
    if len(out) == 1: print("nothing open")
    else:
        table(out, cut=False)
        print("\nnot built yet, in dalbo:")
        for h, b in HOLES: print(f"  {h:<14}{stands(b)}")

def order():
    """The rows of roadmap.md's table, "The order now"."""
    text = open(os.path.join(store, "../roadmap.md")).read().partition("\n## The order now\n")[2].partition("\n## ")[0]
    return [[c.strip() for c in l.strip().strip("|").split("|")] for l in text.split("\n") if re.match(r"\| *\d", l)]
def short():
    ranked = [i.split(",")[0] for _, i, _, _ in order()]
    # a part not added yet, as slice-042a, ranks its whole
    rank = lambda i: next((n for n, r in enumerate(ranked) if r == i or (r not in S and r[:-1] == i)), len(ranked))
    opened = [i for i in S if is_open(i)]
    own = lambda i: ORDER.index(S[i]["state"]) if S[i]["state"] in ORDER else 2
    shown = sorted((i for i in opened if S[i]["state"] == "building" or (S[i]["owner"] and S[i]["state"] != "backlog")), key=lambda i: (own(i), rank(i), S[i]["added"] or "9", i))
    table([["SLICE", "STATE", "NAME"]] + [[i, S[i]["state"] or "-", S[i]["name"]] for i in shown])
    print(f"\n{len(opened) - len(shown)} more open: view roadmap full")
    print("not built yet: " + ", ".join(h.lower() for h, _ in HOLES))
def plan():
    lines = order()
    if not lines: sys.exit("roadmap.md has no table under The order now")
    out, odd, n = [["#", "SLICE", "WHAT YOU GET", "WHERE IT IS"]], [], 0
    for _, i, gives, where in lines:
        s = S.get(i.split(",")[0])
        if s is None and i.startswith("slice-"): odd.append(f"{i} isn't in the store")
        if s and s["state"] in ENDED: odd.append(f"{i} is {s['state']}: take it out of roadmap.md"); continue
        n += 1; out.append([str(n), i, gives, where])
    table(out, cut=False)
    placed = {i.split(",")[0] for _, i, _, _ in lines}
    odd += [f"{i} is building, and not in the order" for i in S if S[i]["state"] == "building" and i not in placed and not parts(i)]
    for o in odd: print(f"\n{o}", end="")
    print("\nthe order, what you get and where it is: by hand, in roadmap.md; not built yet: item 101")
{"short": short, "plan": plan, "full": full}[flavor]()
