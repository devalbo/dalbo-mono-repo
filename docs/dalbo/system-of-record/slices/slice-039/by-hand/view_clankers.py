"""python3 -I view_clankers.py: every clanker in two lines: what each is on and when it last did anything, then whom to
poll. From the rows in store/, and reads only. cl-albo1's trial, 2026-12-23, of `dalbo view clankers`; not dalbo's code.
What it's on is inferred from its last act: a commit on a slice's
branch, or a message, by its entries and what it's about (devalbo: "status should really be able to be inferred")."""
import glob, json, os, re, subprocess
from datetime import datetime, timezone
T = lambda s: datetime.fromisoformat(s.replace("Z", "+00:00"))
now = datetime.now(timezone.utc)
store = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../store")
rows = []
for p in glob.glob(store + "/**/*.jsonl", recursive=True):
    for l in open(p):
        try: r = json.loads(l)
        except ValueError: continue
        if isinstance(r, dict) and "type" in r: rows.append(r)
of = lambda t: [r for r in rows if r["type"] == t]
slik = {r["id"]: r for r in of("slikWritten")}
gone = {r["toSlikId"] for r in of("slikRelatesTo") if r["relation"] == "supersedes"}
seen = {(r["slikId"], r["seenByAgent"]) for r in of("slikSeen")}
asks = {r["aboutId"] for r in of("rowLabelled") if r["label"] == "request"}
sid = {r["id"]: r["sliceId"].replace("slice-", "") for r in of("sliceAdded")}
about = {r["slikId"]: sid[r["aboutId"]] for r in of("slikHighlighted") if r.get("aboutId") in sid}
# What an act was, by a message's entries: the first of these it has.
ACTS = (("handed off", "handed off"), ("sent back", "sent back"), ("signed off", "signed off"), ("checked", "checked"), ("answered", "answered"))
ran, did, new = {}, {}, {}
def act(a, t, what):
    if t > did.get(a, ("",))[0]: did[a] = (t, what)
for r in of("commandRan"):
    a = r.get("author")
    if a: ran[a] = max(ran.get(a, ""), r["startedAt"])
for r in slik.values():
    e = r["slikText"].partition("## Entries")[2]
    verb = next((w for k, w in ACTS if re.search(rf"^- {k}:", e, re.M)), "wrote of")
    text = re.search(r"slices? ?-?(\d{3}[a-z]?\d?[a-z]?)", r["slikText"])
    on = about.get(r["id"]) or (text and text[1])
    if on: act(r["author"], r["atTime"], f"{verb} {on}")
# A commit on a slice's branch, in a worktree with the clanker's name in its folder's: it's building there.
git = lambda *a: subprocess.run(["git", "--no-pager", *a], capture_output=True, text=True, cwd=store).stdout
for w in git("worktree", "list", "--porcelain").split("\n\n"):
    who, b = re.search(r"-(albo1|ops1|rp1|rv1|vk7)(?:-|\n)", w), re.search(r"branch refs/heads/(slice-([0-9a-z]+)\S*)", w)
    if who and b:
        t = datetime.fromtimestamp(int(git("log", "-1", "--format=%ct", b[1])), timezone.utc).isoformat().replace("+00:00", ".000Z")
        a = f"cl-{who[1]}"; act(a, t, f"building {b[2]}"); ran[a] = max(ran.get(a, ""), t)
for r in of("slikAddressedTo"):
    i, a = r["slikId"], r["toAgent"]
    if i in slik and i not in gone and (i, a) not in seen: new.setdefault(a, []).append(i)
ago = lambda s: int((now - T(s)).total_seconds() // 60)
age = lambda m: "now" if m < 2 else f"{m}m" if m < 60 else f"{m // 60}h"
live = [a for a in sorted(ran) if a.startswith("cl-") and ago(ran[a]) < 48 * 60]
print(" · ".join(f'{a[3:]} {did.get(a, ("", "?"))[1]} {age(ago(ran[a]))}' for a in live))
wait = [a for a in live if any(i in asks for i in new.get(a, []))]
wait.sort(key=lambda a: min(slik[i]["atTime"] for i in new[a] if i in asks))
print("poll: " + (", ".join(f"{a[3:]} ({len(new[a])})" for a in wait) or "nobody"))
