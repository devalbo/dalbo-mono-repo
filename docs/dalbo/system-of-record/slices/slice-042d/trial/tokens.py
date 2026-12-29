"""slice-042d's trial, by cl-albo1, 2026-12-29: the net's tokens as steps, worked out from the message rows in the JSON store's logs. It only reads.
Run with python3 -I from anywhere: tokens.py <store folder> now | from <time> <steps>"""
import json, pathlib, sys

store = pathlib.Path(sys.argv[1])
KINDS = {"slikWritten", "slikAddressedTo", "slikSeen", "slikRelatesTo", "rowLabelled"}
rows = {}
for log in sorted((store / "days").glob("*.jsonl")):
    for line in log.read_text().splitlines():
        row = json.loads(line)
        if row["type"] in KINDS:
            rows[row["id"]] = row
of = {kind: [r for r in rows.values() if r["type"] == kind] for kind in KINDS}
name = {r["id"]: f'{r["writtenByAgent"]}/{r["slikNumber"]}' for r in of["slikWritten"]}
written = {r["id"]: r for r in of["slikWritten"]}
to = {}
for r in of["slikAddressedTo"]:
    to.setdefault(r["slikId"], []).append(r["toAgent"])
asks = {r["aboutId"] for r in of["rowLabelled"] if r["aboutKind"] == "slikWritten" and r["label"] == "request" and r["labelledAtEntry"]}
asks = {i for i in asks if len(to.get(i, [])) == 1}

events = []  # time, order at one moment, message, agent, what, by
for i in asks:
    events.append((written[i]["atTime"], 0, i, to[i][0], "asked", None))
for r in of["slikSeen"]:
    events.append((r["atTime"], 1, r["slikId"], r["seenByAgent"], "seen", None))
for r in of["rowLabelled"]:
    if r["aboutKind"] == "slikWritten" and r["label"] in ("accepted", "declined"):
        events.append((r["atTime"], 2, r["aboutId"], r["author"], r["label"], None))
for r in of["slikRelatesTo"]:
    by = r["slikId"]
    if r["relation"] == "re" and by in written:
        events.append((r["atTime"], 3, r["toSlikId"], written[by]["writtenByAgent"], "answered", by))
    if r["relation"] == "supersedes" and by in written:
        for agent in to.get(r["toSlikId"], []):
            events.append((r["atTime"], 4, r["toSlikId"], agent, "replaced", by))
events.sort(key=lambda e: (e[0], e[1], e[2], e[3]))

tokens, steps, gone = {}, [], set()
for at, _, message, agent, what, by in events:
    key = (agent, message)
    there = key in tokens
    if what == "asked":
        tokens[key] = {"at": at, "seen": None}
    elif not there:
        if what == "replaced" and by in to and agent in to[by] and key in gone and by not in asks:
            pass
        continue
    elif what == "seen":
        if tokens[key]["seen"]: continue
        tokens[key]["seen"] = at
    elif what == "accepted":
        continue
    else:
        was = tokens.pop(key); gone.add(key)
        if what == "replaced" and was["seen"] and by not in asks and agent in to.get(by, []):
            steps.append((at, agent, by, "in its place", message))
    steps.append((at, agent, message, what, by))

MARK = {"asked": "+", "seen": ".", "in its place": "+"}
if sys.argv[2] == "now":
    print(len(events), "events,", len(steps), "steps,", len(tokens), "tokens now")
    for agent in sorted({a for a, _ in tokens}):
        mine = sorted((v["at"], name[m], v["seen"]) for (a, m), v in tokens.items() if a == agent)
        print(agent, "owes", " ".join(n for _, n, s in mine if s), "| unseen", " ".join(n for _, n, s in mine if not s))
else:
    for n, (at, agent, m, what, by) in enumerate([s for s in steps if s[0] >= sys.argv[3]][: int(sys.argv[4])], 1):
        print(n, at[11:19], agent.ljust(8), MARK.get(what, "-"), name[m].ljust(14), what, name.get(by, "") if by else "")
