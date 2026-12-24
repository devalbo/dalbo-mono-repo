"""python3 -I last_polled.py: how long since each clanker was last polled, from the rows in store/. Reads only.
cl-albo1's trial, 2026-12-24, for slice-046c's `dalbo view clankers`; not dalbo's code. A poll with `--check` is the
hook's, which marks nothing seen, so it's counted apart."""
import glob
import json
import os
from datetime import datetime, timezone

NOW = datetime.now(timezone.utc)
STORE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../store")
polled, looked, did = {}, {}, {}
for path in glob.glob(STORE + "/**/*.jsonl", recursive=True):
    for line in open(path):
        if '"commandRan"' not in line:
            continue
        row = json.loads(line)
        if row.get("type") != "commandRan":
            continue
        who, at = row["author"], row["startedAt"]
        did[who] = max(did.get(who, ""), at)
        if row["commandName"] != "poll" or row["commandOutcome"] != "done":
            continue
        kept = looked if "--check" in row["commandTyped"] else polled
        kept[who] = max(kept.get(who, ""), at)


def ago(at):
    if not at:
        return "never"
    minutes = int((NOW - datetime.fromisoformat(at.replace("Z", "+00:00"))).total_seconds() // 60)
    return f"{minutes} min" if minutes < 120 else f"{minutes // 60} h {minutes % 60} min"


print(f"at {NOW:%H:%M} UTC   last polled   last ran a command")
for who in sorted(polled, key=polled.get):
    print(f"{who:15} {ago(polled[who]):13} {ago(did[who])}")
