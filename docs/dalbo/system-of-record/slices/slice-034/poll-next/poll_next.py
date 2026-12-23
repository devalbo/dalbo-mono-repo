"""python3 -I poll_next.py [<iso time>]: whom to poll next, and why, from the rows in store/. Reads only.
cl-albo1's trial, 2026-12-22, of `dalbo view polls`; not dalbo's code. With a time, as it was then."""
import glob, json, os, re, sys
from datetime import datetime, timezone
T = lambda s: datetime.fromisoformat(s.replace("Z", "+00:00"))
now = T(sys.argv[1]) if len(sys.argv) > 1 else datetime.now(timezone.utc)
store = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../store")
rows = []
for p in glob.glob(store + "/**/*.jsonl", recursive=True):
    for l in open(p):
        try: r = json.loads(l)
        except ValueError: continue
        if isinstance(r, dict) and "type" in r and T(r["atTime"]) <= now: rows.append(r)
of = lambda t: [r for r in rows if r["type"] == t]
slik = {r["id"]: r for r in of("slikWritten")}
asks = {r["aboutId"] for r in of("rowLabelled") if r["label"] == "request"}
declined = {(r["aboutId"], r["author"]) for r in of("rowLabelled") if r["label"] == "declined"}
gone = {r["toSlikId"] for r in of("slikRelatesTo") if r["relation"] == "supersedes"}
answered = {(r["toSlikId"], r["author"]) for r in of("slikRelatesTo") if r["relation"] == "re"}
seen = {(r["slikId"], r["seenByAgent"]) for r in of("slikSeen")}
to = sorted({(r["slikId"], r["toAgent"]) for r in of("slikAddressedTo") if r["slikId"] in slik and r["slikId"] not in gone}, key=lambda x: slik[x[0]]["atTime"])
name = lambda i: f'{slik[i]["author"]}/{slik[i]["slikNumber"]}'
mins = lambda i: int((now - T(slik[i]["atTime"])).total_seconds() // 60)
# What a message's entries bring (messages.md, Sending 3), in the order they matter to whoever is polled.
def brings(i):
    e = slik[i]["slikText"].partition("## Entries")[2]
    out = ["a finding that blocks"] if re.search(r"^- sent back:", e, re.M) and re.search(r"^  - #\d+ [a-z]+, blocks", e.partition("- sent back:")[2].partition("\n- ")[0], re.M) else []
    return out + [w for w in ("handed off", "signed off", "sent back") if re.search(rf"^- {w}:", e, re.M) and not (w == "sent back" and out)]
new, has = {}, {}
for i, a in to:
    ask = i in asks and (i, a) not in answered and (i, a) not in declined
    if (i, a) not in seen: new.setdefault(a, []).append((i, ask))
    elif ask: has.setdefault(a, []).append(i)
last = {}
for r in of("slikWritten") + of("slikSeen"):
    a = r.get("seenByAgent") or r["author"]; last[a] = max(last.get(a, r["atTime"]), r["atTime"])
live = [a for a in sorted(set(new) | set(has) | set(last)) if a != "devalbo" and (now - T(last.get(a, "2026-01-01T00:00:00Z"))).days < 2]
asked = {a: [i for i, k in new.get(a, []) if k or brings(i)] for a in live}
waits = lambda a: sorted({slik[i]["author"] for i in asked[a]})
poll = sorted((a for a in live if asked[a]), key=lambda a: (-len(waits(a)), -mins(asked[a][0])))
said = []
for a in poll:
    said.append(f"  poll {a}: oldest {mins(asked[a][0])} min ago")
    for i in asked[a]:
        why = (["asks for an answer"] if (i, True) in new[a] else []) + brings(i)
        said.append(f"    {name(i)}: {', '.join(why)}")
for a in live:
    if a not in poll and new.get(a): said.append(f'  {a} can wait: {len(new[a])} new, nothing asked, handed off or sent back: {", ".join(name(i) for i, _ in new[a])}')
for a in live:
    if a not in new and has.get(a): said.append(f'  {a} needs no poll: it has seen what it owes: {", ".join(name(i) for i in has[a])}')
for a in live:
    if a not in new and a not in has: said.append(f'  {a} has nothing waiting')
print("\n".join(said))
