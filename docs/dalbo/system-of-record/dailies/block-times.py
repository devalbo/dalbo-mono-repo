# How long each message waited to be seen, by who it was to, for a day (devalbo, 2026-12-24: "measure the block durations
# and causes for later analysis"). By cl-ops1. Reads the JSON store alone, and writes nothing.
#
# usage: python3 -I block-times.py <YYYY-MM-DD>
# A message is seen when its reader polls, and a clanker polls when devalbo says, so this is the wait for a poll. A message
# written late on the day before is counted from when it was written. One not seen yet is counted by itself.
import collections, json, os, statistics, sys
from datetime import datetime

day = sys.argv[1]
days = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'store', 'days')
when = lambda t: datetime.fromisoformat(t.replace('Z', '+00:00'))
written, to, seen = {}, [], {}
for name in sorted(os.listdir(days)):
    if not name.endswith('.log.jsonl') or name[:10] > day:
        continue
    for line in open(os.path.join(days, name)):
        r = json.loads(line)
        if r['type'] == 'slikWritten':
            written[r['id']] = r
        elif r['type'] == 'slikAddressedTo':
            to.append((r['slikId'], r['toAgent']))
        elif r['type'] == 'slikSeen':
            seen.setdefault((r['slikId'], r['seenByAgent']), r['atTime'])
waits, unseen = collections.defaultdict(list), collections.Counter()
for slik, agent in to:
    if slik not in written:
        continue
    at = seen.get((slik, agent))
    if at is None:
        unseen[agent] += written[slik]['atTime'][:10] == day
    elif at[:10] == day:
        waits[agent].append((when(at) - when(written[slik]['atTime'])).total_seconds() / 60)
print('| To | Seen | Middle wait | Nine in ten under | Longest | Not seen yet |')
print('| --- | --- | --- | --- | --- | --- |')
for agent in sorted(waits):
    w = sorted(waits[agent])
    print(f'| {agent} | {len(w)} | {statistics.median(w):.0f} m | {w[int(len(w) * 0.9) - 1 if len(w) > 1 else 0]:.0f} m | {w[-1]:.0f} m | {unseen[agent]} |')
