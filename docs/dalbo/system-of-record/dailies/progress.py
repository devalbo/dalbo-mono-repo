# How far along a run is, counted and not guessed: a whole check's tasks, or the stress cases. By cl-ops1, 2026-12-24
# (devalbo: "maybe you need a better way to know how many tests are running for assisting landings"), after "up to four"
# stress cases left were eleven. Reads files alone: it starts, stops and writes nothing. Until `dalbo monitor` (slice-042).
#
# usage: python3 -I progress.py check <the check's output> <the output of the last whole check that passed>
#        python3 -I progress.py stress <worktree> <UTC time the run began, as 2026-12-24T14:06>
import glob, json, os, re, sys

UNITS = {'h': 3600, 'm': 60, 's': 1, 'ms': 0.001}


def seconds(said):
    return sum(int(n) * UNITS[u] for n, u in re.findall(r'(\d+)(ms|h|m|s)', said))


def shown(s):
    return f'{int(s) // 60} m {int(s) % 60} s'


def tasks_of(path):
    """Each task that ended, with its time; and those that began, in the order they did."""
    ended, begun = {}, []
    for line in open(path, encoding='utf-8', errors='replace'):
        m = re.search(r'▮▮▮▮ ([\w-]+:[\w-]+) \(([^)]*)\)', line)
        if not m:
            continue
        name, said = m.groups()
        if name not in begun:
            begun.append(name)
        if said.startswith('running for'):
            continue
        time = re.match(r'((?:\d+(?:ms|h|m|s) ?)+),', said)
        if time or 'cached' in said:
            ended[name] = seconds(time.group(1)) if time else 0
    return ended, begun


def check(now, last):
    ended, begun = tasks_of(now)
    before, _ = tasks_of(last)
    text = open(now, encoding='utf-8', errors='replace').read()
    left = [t for t in before if t not in ended]
    waiting = {}
    for name, held in re.findall(r'([\w-]+:[\w-]+) \| dalbo workers: waiting for \d+ workers?; held by (.*)', text):
        waiting[name] = held
    for name in re.findall(r'([\w-]+:[\w-]+) \| .*?\d+ of \d+ workers', text):
        waiting.pop(name, None)
    print(f'{len(ended)} of {len(before)} tasks done, {len(left)} left, by the last whole check\'s list')
    new = [t for t in begun if t not in before]
    if new:
        print('not in that list:', ', '.join(new))
    for t in sorted(left, key=lambda t: -before[t]):
        state = f'waiting, workers held by {waiting[t]}' if t in waiting else 'running' if t in begun else 'not begun'
        print(f'  {t}: {state}; took {shown(before[t])} last time')
    for stage, how in re.findall(r'^check: (static|tests): (.*)$', text, re.M):
        print(f'  stage {stage}: {how}')
    files = len(re.findall(r'\| +✓ ', text))
    print(f'test files done: {files}; failures printed: {len(re.findall(r"[|] +(?:FAIL|✗|×|❯) ", text))}')


def stress(tree, since):
    """Each case on each store set it runs on: `with-evolu` or `with-sqlite` on two, any other on all four."""
    want = []
    for path in glob.glob(os.path.join(tree, 'docs/dalbo/features/stress/*.feature')):
        for line in open(path, encoding='utf-8'):
            case = re.search(r'@test-id:(STRESS-\w+)', line)
            if case:
                one = re.search(r'@store-setup:with-(evolu|sqlite)', line)  # STRESS-06 is `with-sqlite`, since slice-033c
                sets = [one.group(1), 'all-together'] if one else ['sqlite', 'evolu', 'jsonl-fs', 'all-together']
                want += [(case.group(1), s) for s in sets]
    path = os.path.join(tree, 'packages/dalbo/.check/numbers/stress-rows.jsonl')
    rows = [json.loads(l) for l in open(path)] if os.path.exists(path) else []
    done = {(r['case'], r['storeSet']): r for r in rows if r['atTime'] >= since}
    left = sorted(w for w in want if w not in done)
    print(f'{len(done)} of {len(want)} done, {len(left)} left; {sum(r["tries"] for r in done.values())} tries, '
          f'{sum(r["failed"] for r in done.values())} failed')
    print('left:', ', '.join(f'{c} on {s}' for c, s in left) or 'none')


{'check': check, 'stress': stress}[sys.argv[1]](*sys.argv[2:4])
