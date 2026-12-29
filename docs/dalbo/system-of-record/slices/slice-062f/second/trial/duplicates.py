"""slice-062f's second part, by cl-albo1, 2026-12-29: slices added twice and messages sent twice, found afterwards from the rows alone. It only reads the JSON store's logs.
Run with python3 -I from anywhere: duplicates.py <store folder>"""
import json, pathlib, sys

rows = {}
for log in sorted(pathlib.Path(sys.argv[1]).rglob("*.jsonl")):
    for line in log.read_text().splitlines():
        row = json.loads(line)
        if row.get("type") in ("sliceAdded", "slikWritten", "slikAddressedTo", "slikRelatesTo", "rowLabelled", "slikHighlighted"):
            rows[row["id"]] = row
all_of = lambda kind: [r for r in rows.values() if r["type"] == kind]
MADE_FROM = {"id", "atTime", "slikNumber", "repoId", "slikId", "aboutId"}
plain = lambda r: json.dumps({k: v for k, v in r.items() if k not in MADE_FROM}, sort_keys=True)

# A message's other rows, but for those that others put on it later (another time than its own).
beside = {}
for kind in ("slikAddressedTo", "slikRelatesTo", "rowLabelled", "slikHighlighted"):
    for r in all_of(kind):
        beside.setdefault(r.get("slikId") or r.get("aboutId"), []).append(r)
def message_key(m):
    own = [plain(r) for r in beside.get(m["id"], []) if r.get("atTime", m["atTime"]) == m["atTime"] and r["author"] == m["author"]]
    return (plain(m), tuple(sorted(own)))

def groups(items, key):
    found = {}
    for item in items:
        found.setdefault(key(item), []).append(item)
    return [sorted(g, key=lambda r: r["atTime"]) for g in found.values() if len(g) > 1]

slices, messages = all_of("sliceAdded"), all_of("slikWritten")
same = groups(slices, lambda r: json.dumps({k: v for k, v in r.items() if k not in MADE_FROM | {"sliceId"}}, sort_keys=True))
print(len(slices), "slices;", len(same), "groups added alike")
for g in same: print("  ", g[0]["author"], [(r["sliceId"], r["atTime"]) for r in g], g[0]["sliceName"][:60])
for label, key in (("alike in every row", message_key), ("alike in text and author alone, at different times", plain)):
    alike = [g for g in groups(messages, key) if len({r["atTime"] for r in g}) > 1]
    print(len(messages), "messages;", len(alike), "groups", label)
    for g in alike[:12]: print("  ", g[0]["author"], [(r["slikNumber"], r["atTime"]) for r in g], repr(g[0]["slikText"][:50]))
