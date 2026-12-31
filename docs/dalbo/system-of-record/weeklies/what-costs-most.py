# What costs us most, counted the same way each week (devalbo, 2026-12-31: "store the tool/time analysis with the weeklies
# so we find it/compare it when we do our next weekly"). By cl-ops1. Reads files alone, and writes nothing.
#
# usage: python3 -I what-costs-most.py <first day, YYYY-MM-DD> <last day> <dalbo's folder for this repo, with its check logs>
# Beside it, from the main checkout: pnpm dalbo usage --since <the first day>T00:00:00Z, for polls, labels, messages and
# `view`'s refusals; and dailies/block-times.py <day>, for how long messages waited.
import collections, json, os, re, sys
from datetime import datetime

first, last, logs = sys.argv[1:4]
here = os.path.dirname(os.path.abspath(__file__))
when = lambda t: datetime.fromisoformat(t.replace('Z', '+00:00'))
within = lambda t: first <= t[:10] <= last
rows = lambda name: [json.loads(l) for l in open(os.path.join(logs, name)) if l.strip()]

asks = collections.Counter()
folder = os.path.join(here, '..', 'backlogs', 'for-devalbo')
for name in sorted(os.listdir(folder)):
    if name.startswith('from-') and name.endswith('.md'):
        for day in re.findall(r'(?m)^### .*? - (?:done|answered) (\d{4}-\d\d-\d\d)', open(os.path.join(folder, name)).read()):
            asks[name[5:-3]] += within(day)
print(f'asks closed: {sum(asks.values())}', dict(asks))

runs = {}
for r in rows('check-runs.log.jsonl'):
    if r['is'] == 'began' and within(r['at']):
        runs[r['run']] = r
    elif r['is'] == 'ended' and r['run'] in runs:
        runs[r['run']]['end'] = r
ended = [r for r in runs.values() if 'end' in r]
minutes = sum((when(r['end']['at']) - when(r['at'])).total_seconds() / 60 for r in ended)
failed = sum(r['end']['how']['is'] == 'failed' for r in ended)
print(f'whole checks: {len(runs)}, {len(ended)} ended, {failed} failed, {minutes:.0f} minutes added up')

tasks = collections.defaultdict(lambda: [0, 0.0, 0.0])
for r in rows('check-results.log.jsonl'):
    one = r['result']
    if r['run'] in runs and not one.get('fromCache'):
        t = tasks[f"{one['place']}:{one['check']}"]
        t[0] += 1
        t[1] += (one.get('tookMs') or 0) / 6e4
        t[2] += (one.get('waitedMs') or 0) / 6e4
top = sorted(tasks.items(), key=lambda x: -x[1][1])[:10]
for name, (n, took, waited) in top:
    print(f'  {name}: {n} runs, {took:.0f} min, {waited:.0f} of it waiting for workers')
took = sum(t[1] for _, t in top)
if took:
    print(f'  the ten: {100 * sum(t[2] for _, t in top) / took:.0f}% waiting')
