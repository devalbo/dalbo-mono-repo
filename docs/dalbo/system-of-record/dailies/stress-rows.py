# The day's stress rows, copied and shown (slice-031e's contract, "What a day keeps"). By cl-ops1. Used once slice-031e is
# on `main`, after `pnpm daily`; reads the tree, writes `../historic/dailies/<date>/stress-rows.jsonl` alone.
#
# usage: python3 -I stress-rows.py <date> <worktree at main's head> <since, UTC, as 2026-12-24T18:00:00Z>
#   `since` is when the day's `pnpm daily` began: a row before it, or at another commit, is a run by hand, and is counted
#   and left out. Exit 1 if a try failed, or if there are no rows at all.
import json, os, subprocess, sys
from datetime import datetime

date, tree, since = sys.argv[1:4]
when = lambda t: datetime.fromisoformat(t.replace('Z', '+00:00'))
start = when(since)
head = subprocess.run(['git', 'rev-parse', 'HEAD'], cwd=tree, capture_output=True, text=True, check=True).stdout.strip()
kept, left = [], 0
for n, line in enumerate(open(os.path.join(tree, 'packages/dalbo/.check/numbers/stress-rows.jsonl')), 1):
    if not line.strip():
        continue
    try:
        row = json.loads(line)
        ours = row['atCommit'] == head and when(row['atTime']) >= start
    except (ValueError, KeyError) as error:
        sys.exit(f'stress-rows.jsonl:{n}: not a row: {error!r}')
    if ours:
        kept.append(row)
    else:
        left += 1
if not kept:
    sys.exit(f"no rows at {head[:8]} since {since}, and {left} of other runs: stress didn't run")
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'historic', 'dailies', date)
os.makedirs(out, exist_ok=True)
with open(os.path.join(out, 'stress-rows.jsonl'), 'w') as f:
    f.writelines(json.dumps(r) + '\n' for r in kept)
failed = [r for r in kept if r['failed']]
print(f"{len(failed)} of {len(kept)} cases had a try fail; {sum(r['tries'] for r in kept)} tries; {left} rows of other runs left out")
print('| Case | Stores | At once | Tries | Failed | First at seed | Took | Longest wait |\n| --- | --- | --- | --- | --- | --- | --- | --- |')
for r in sorted(kept, key=lambda r: (r['case'], r['storeSet'])):
    wait = '-' if r['longestWaitMs'] is None else f"{r['longestWaitMs']:.0f} ms"
    seed = '-' if r['firstFailedSeed'] is None else r['firstFailedSeed']
    print(f"| {r['case']} | {r['storeSet']} | {r.get('dalbosAtOnce', '-')} | {r['tries']} | {r['failed']} | {seed} | {r['tookMs'] / 1000:.0f} s | {wait} |")
sys.exit(1 if failed else 0)
