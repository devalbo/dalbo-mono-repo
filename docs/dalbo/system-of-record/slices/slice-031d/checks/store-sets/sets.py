# Two runs of the scenarios, compared by scenario and store set: what each ran, what one ran and the other didn't, and the
# time each set took, each scenario's own, summed. By cl-vk7, 2026-12-23, slice-031d's SETS-2.
# usage: python3 -I sets.py <before's scenarios-tests.json> <after's>
import collections, itertools, json, re, sys

# The report doesn't name a set, but has one entry a feature for each, always in one order, which differs from run to run.
# So the order is worked out from what runs on one store alone, and it's an error if any other order fits too.
SETS = ("sqlite", "evolu", "jsonl-fs", "together")
ALONE = {"sqlite-only": "sqlite", "evolu-only": "evolu", "json-only": "jsonl-fs", "all-together": "together", "sqlite-and-evolu": "together"}
SKIPPED = ("pending", "skipped", "todo", "disabled")

def entries(path):
    seen = collections.Counter()
    for file in json.load(open(path))["testResults"]:
        yield seen[file["name"]], [t for t in file["assertionResults"] if t["status"] not in SKIPPED]
        seen[file["name"]] += 1
    assert set(seen.values()) == {4}, seen

def ran(path):
    held = list(entries(path))
    alone = {(at, ALONE[m[1]]) for at, tests in held for t in tests if (m := re.search(r"@store-setup:([\w-]+)", t["title"])) and m[1] in ALONE}
    fits = [order for order in itertools.permutations(SETS) if all(order[at] == only for at, only in alone)]
    assert len(fits) == 1, (path, fits, alone)
    out, time, failed = collections.Counter(), collections.Counter(), []
    for at, tests in held:
        for t in tests:
            told = re.search(r"@test-id:([\w-]+)", t["title"])
            name = (told[1] + " " if told else "") + re.sub(r" \(@[^)]*\)", "", t["fullName"])
            out[(fits[0][at], name)] += 1
            time[fits[0][at]] += (t.get("duration") or 0) / 1000
            if t["status"] == "failed": failed.append((fits[0][at], name))
    return out, time, failed

(a, at, af), (b, bt, bf) = ran(sys.argv[1]), ran(sys.argv[2])
for s in sorted(set(at) | set(bt)):
    n = lambda c: sum(v for (p, _), v in c.items() if p == s)
    print(f"{s}: {n(a)} then {n(b)}; {at[s]:.0f} s then {bt[s]:.0f} s")
print(f"all: {sum(a.values())} then {sum(b.values())}; {sum(at.values()):.0f} s then {sum(bt.values()):.0f} s; failed {len(af)} then {len(bf)}")
for word, c in (("only before", a - b), ("only after", b - a)):
    print(f"\n{word}: {sum(c.values())}")
    for (s, name), k in sorted(c.items()): print(f"  {s}  {name}" + (f"  x{k}" if k > 1 else ""))
for s, name in bf: print("FAILED after:", s, name)
