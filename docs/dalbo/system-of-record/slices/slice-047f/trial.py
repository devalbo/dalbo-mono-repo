# What each landing on main took out of the tests, by the names as written: a trial for tests-kept. By cl-albo1, 2026-12-24.
import re, subprocess, collections, sys, time
g = lambda *a: subprocess.run(["git", *a], capture_output=True, text=True).stdout
PATHS = ["packages/*.test.ts", "packages/*/tests/*.ts", "packages/*/shared-test/*.ts", "docs/dalbo/features/*.feature"]
TS = re.compile(r'''\b(?:it|test|prop|property)(?:\.\w+(?:\([^)]*\))?)*\(\s*(["'`])((?:\\.|(?!\1).)+)\1''', re.S)
FE = re.compile(r"^\s*(?:Scenario|Scenario Outline|Example):\s*(.+?)\s*$", re.M)
def names(rev, f):
    t = subprocess.run(["git", "show", f"{rev}:{f}"], capture_output=True, text=True).stdout
    return collections.Counter(re.sub(r"\s+", " ", m) for m in (FE.findall(t) if f.endswith(".feature") else [x[1] for x in TS.findall(t)]))
rows = []
for line in g("log", "--first-parent", "--format=%h %p|%s", "-10", "--skip=" + sys.argv[1], "main").strip().split("\n"):
    head, sub = line.split("|", 1); h, p = head.split()[:2]
    t0 = time.time()
    fs = [f for f in g("diff", "--name-only", "--no-renames", p, h, "--", *PATHS).split("\n") if f]
    was, now = collections.Counter(), collections.Counter(); per = {}
    for f in fs:
        a, b = names(p, f), names(h, f); was += a; now += b; per[f] = (sum(a.values()), sum(b.values()))
    gone = was - now; new = now - was
    def kind(f):
        m = re.match(r"packages/([^/]+)/(?:tests/([^/]+)|(shared-test))", f)
        return (m.group(1), m.group(2) or m.group(3)) if m else ("features", "stress" if "/stress/" in f else "scenarios")
    lost, more = collections.Counter(), collections.Counter()
    for f in fs:
        a, b = names(p, f), names(h, f)
        for n, k in (a - b).items(): lost[kind(f)] += min(k, gone[n])
        for n, k in (b - a).items(): more[kind(f)] += min(k, new[n])
    fell = [(k, lost[k], more[k]) for k in lost if lost[k] > more[k]]
    rows.append((h, sub[:58], len(fs), sum(gone.values()), sum(new.values()), sum(b - a for a, b in per.values()), round(time.time() - t0, 1), list(gone)[:2], fell))
for r in rows: print(*r[:7], r[8], sep=" | ")
print("\n".join(f"{r[0]}: {x[:110]}" for r in rows for x in r[7])[:3000])
