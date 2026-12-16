# The dailies' part 12: tests by kind, and the by-name lists, from a vitest run's JSON reports (each package's
# `.check/numbers/<kind>-tests.json`, as `pnpm check` writes them). By cl-ops1, 2026-12-13, in a scratch folder; kept
# here 2026-12-16 (devalbo: "make scripts/tools for the recurring parts"). Reads only; writes the two files named.
#
# usage: python3 -I count-tests.py <dalbo's .check/numbers> <tests.md> <lists out> <counts.json out>
#   unit is counted apart: each package's unit-tests.json numTotalTests, summed.
import json, re, sys, collections
N = sys.argv[1]
OLD = sys.argv[2]
def items(kind):
    d = json.load(open(f"{N}/{kind}-tests.json"))
    out = collections.OrderedDict()
    for f in d["testResults"]:
        fn = f["name"]
        fn = "docs/dalbo/features/" + fn.split("features/")[-1] if "features/" in fn else "packages/dalbo/" + fn.split("packages/dalbo/")[-1]
        for t in f["assertionResults"]:
            anc = [a for a in t["ancestorTitles"] if not a.startswith("Feature:")]
            name = " > ".join(anc + [t["title"]])
            out.setdefault(fn, [])
            if name not in out[fn]:
                out[fn].append(name)
    return out
sc = items("scenarios"); it = items("integration"); pr = items("property")
integ = collections.OrderedDict(); e2e = collections.OrderedDict()
for fn, names in sorted(sc.items()):
    for n in names:
        (e2e if "@e2e" in n else integ).setdefault(fn, []).append(n)
for fn, names in sorted(it.items()):
    integ.setdefault(fn, []).extend(names)
prop = collections.OrderedDict(sorted(pr.items()))
old = set(l[2:].strip() for l in open(OLD) if l.startswith("- "))
def section(title, d):
    n = sum(len(v) for v in d.values())
    lines = [f"## {title} ({n})", ""]
    for fn, names in d.items():
        lines += [f"**`{fn}`**", ""] + [f"- {x}" for x in names] + [""]
    return n, lines
ni, li = section("Integration, by name", integ)
ne, le = section("E2e, by name", e2e)
np_, lp = section("Property, by name", prop)
new = {k: [(fn, x) for fn, v in d.items() for x in v if x not in old] for k, d in (("integration", integ), ("e2e", e2e), ("property", prop))}
open(sys.argv[3], "w").write("\n".join(li + le + lp))
json.dump({"integration": ni, "e2e": ne, "property": np_, "integration_scenarios": sum(len(v) for k, v in integ.items() if k.startswith("docs")), "new": new}, open(sys.argv[4], "w"), indent=1)
print(ni, ne, np_, {k: len(v) for k, v in new.items()})
