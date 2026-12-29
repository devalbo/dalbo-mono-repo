# Every smell count and check value, day by day, and which rose (devalbo, 2026-12-24: "the daily should record all the
# smell counts and check values each day for analysis and to make sure they don't go up and ideally go down"). By cl-ops1,
# until `dalbo daily` (item 45). Reads only: git, and each day's runs.json. Made afresh from them each time, so nothing
# here is kept twice.
#
# usage: python3 -I check-values.py <worktree of the code> [--write]
#   Prints each value at the first day kept, the day before and the last; `UP` where it rose since the day before.
#   --write: check-values.md, every value of every day, beside this file.
#   Exit 1 where one rose, 0 where none did. A rise isn't wrong by itself: the day's page says why, or it's a finding.
import json, os, re, subprocess, sys

tree, write = sys.argv[1], '--write' in sys.argv[2:]
here = os.path.dirname(os.path.abspath(__file__))
DAYS = os.path.join(here, '..', 'historic', 'dailies')
RUNS = os.path.join(here, '..', 'historic', 'runs')


def listed(head, name):
    p = subprocess.run(['git', 'show', f'{head}:{name}.approved.json'], cwd=tree, capture_output=True, text=True)
    return json.loads(p.stdout) if p.returncode == 0 else None


def rows(d):
    # `rows` in every list since slice-047d; before it, the first list or map there was
    if isinstance(d, dict) and 'rows' in d:
        return d['rows']
    return d if isinstance(d, list) else next(v for v in d.values() if isinstance(v, (list, dict)))


def lists(head):
    # each approved list at the commit the day read: how many rows, and what they allow in all
    got = {}
    naked = listed(head, 'naked-types')
    if naked:
        got['plain types: files listed'], got['plain types: how many'] = len(rows(naked)), sum(r['most'] for r in rows(naked)) if 'rows' in naked else sum(rows(naked).values())
    folders = listed(head, 'folder-sizes')
    if folders:
        got['folders past 12: how many'] = len(rows(folders))
        got['folders past 12: entries'] = sum(r['most'] if 'most' in r else r['entries'] for r in rows(folders))
    for name, says in (('coverage-exclusions', 'files left out of coverage'), ('limits', 'limits raised'),
                       ('secrets-scan-allowed', 'secrets scan: lines allowed'), ('switched-off-checks', 'switched off: rows allowed')):
        d = listed(head, name)
        if d is not None:
            got[says] = len(rows(d))
    conventions = listed(head, 'config-conventions')
    if conventions is not None:
        got['packages set up otherwise: rows allowed'] = len(conventions['rows'])
        p = subprocess.run(['git', 'show', f'{head}:config-conventions.json'], cwd=tree, capture_output=True, text=True)
        got['packages set up otherwise: not judged'] = len(json.loads(p.stdout)['notJudged'])
    for name, says in (('code-smells', 'code-smells'), ('lint-counts', 'oxlint design rules')):
        d = listed(head, name)
        if d is not None:
            got[f'{says}: rows'], got[f'{says}: allowed in all'] = len(d['rows']), sum(r['most'] for r in d['rows'])
            for r in d['rows']:
                key = f"{says}: {r.get('smell') or r.get('rule')}"
                got[key] = got.get(key, 0) + r['most']
    return got


def measured(parts):
    # what each part measured, by one name whichever way it was counted that day
    got = {}
    m = parts.get('8', {})
    seven = m.get('by_rule') or {k.split('/')[-1]: v for k, v in m.get('seven', {}).items()}
    for rule in ('complexity', 'max-depth', 'max-lines', 'max-lines-per-function', 'max-nested-callbacks', 'max-params', 'max-statements'):
        if seven:
            got[f'smells, the first seven: {rule}'] = seven.get(rule, 0)
    if 'warnings' in m:
        got['smells, the first seven: all'] = m['warnings']
    if 'layout_total' in m:
        got['oxlint by the day: layout'] = m['layout_total']
        got['oxlint by the day: design'] = sum(m['design'].values())
        got.update({f'oxlint by the day: {k}': v for k, v in m['design'].items()})
    if 'switched_off' in m:
        got['switched off in the code: all'] = sum(m['switched_off'].values())
        got.update({f'switched off in the code: {k}': v for k, v in m['switched_off'].items()})
    d = parts.get('2', {})
    got.update({f'unused: {k}': v for k, v in d.items() if isinstance(v, int) and not isinstance(v, bool)})
    if isinstance(d.get('by_kind'), dict):
        got.update({f'unused: {k}': v for k, v in d['by_kind'].items()})
    if 'total' in parts.get('26', {}):
        got['code-smells: counted'] = parts['26']['total']
    if isinstance(parts.get('4', {}).get('newer'), list):
        got['libraries with a newer version'] = len(parts['4']['newer'])
    return got



def counted(head):
    # what every checker counted at the commit the day read, as `pnpm counts:keep` kept it (slice-023h); none before it
    folder = os.path.join(RUNS, head)
    if not os.path.isdir(folder):
        return None
    got = {}
    for name in sorted(os.listdir(folder)):
        with open(os.path.join(folder, name)) as kept:
            d = json.load(kept)
        if d['format'] != 1:
            sys.exit(f'{head}/{name}: format {d["format"]}, and this reads 1')
        if d['checker'] == 'tests-kept':  # tests, where more is no fault
            continue
        got[f"{d['checker']}: all"] = sum(c['many'] for c in d['counts'])
        for c in d['counts']:
            key = f"{d['checker']}: {c['of']}"
            got[key] = got.get(key, 0) + c['many']
    return got


days, by_checker = {}, []
for day in sorted(d for d in os.listdir(DAYS) if re.fullmatch(r'\d{4}-\d\d-\d\d', d)):
    path = os.path.join(DAYS, day, 'runs.json')
    if not os.path.exists(path):
        continue
    kept = [r for r in json.load(open(path)) if not r.get('outcome', '').startswith('refused')]
    if not kept:
        continue
    parts = {}
    for r in kept:
        for p in r['parts']:
            if 'error' not in p.get('measured', {}):
                parts[p['part']] = p['measured']
    head = kept[-1]['machine']['head']
    now = counted(head)
    if now is None:
        days[day] = {**measured(parts), **lists(head)}
        continue
    by_checker.append(day)
    newer = 'libraries with a newer version'
    days[day] = {**now, **{k: v for k, v in measured(parts).items() if k == newer}}
if not days:
    sys.exit('no day read: nothing was compared')

names = sorted({n for d in days.values() for n in d})
order = list(days)
last, before = order[-1], order[-2] if len(order) > 1 else None
rose, fell = [], []
print(f'{len(names)} values over {len(order)} days; {before} to {last}:')
for n in names:
    now, then = days[last].get(n), days[before].get(n) if before else None
    if now is None or then is None or now == then:
        continue
    (rose if now > then else fell).append(n)
    print(f"  {'UP  ' if now > then else 'down'} {n}: {then:,} to {now:,}")
missing = [n for n in names if before and n in days[before] and n not in days[last]]
if by_checker and before and before not in by_checker and last in by_checker:
    missing = []
    print(f"  {last} is the first day by each checker's own counts: only what has the same name is beside {before}'s, the code smells and the libraries")
# a kind a checker found none of isn't in its file: gone to 0, not uncounted
if before in by_checker and last in by_checker:
    looked = {n.split(': ')[0] for n in days[last]}
    fell += [n for n in missing if n.split(': ')[0] in looked]
    for n in fell:
        if n in missing:
            print(f'  down {n}: {days[before][n]:,} to 0')
    missing = [n for n in missing if n not in fell]
    new = [n for n in days[last] if n not in days[before] and n.split(': ')[0] in {m.split(': ')[0] for m in days[before]}]
    rose += new
    for n in new:
        print(f'  UP   {n}: 0 to {days[last][n]:,}')
print(f'{len(rose)} rose, {len(fell)} fell' + (f'; not counted on {last}: ' + ', '.join(missing) if missing else ''))
if write:
    head = ['Value', *order]
    body = [[n, *(f'{days[d][n]:,}' if n in days[d] else '' for d in order)] for n in names]
    text = ['# Every smell count and check value, day by day', '',
            'Made by `check-values.py` from each day\'s `runs.json` and the approved lists at the commit it read; not written by hand. '
            'An empty cell is a value not counted that day. devalbo, 2026-12-24: "to make sure they don\'t go up and ideally go down".'
            + (f" Since {by_checker[0]}, each checker's own counts, as `pnpm counts:keep` keeps them in `historic/runs/` (slice-023h), "
               'named `<checker>: <what>`; before it, by the words and the lists.' if by_checker else ''), '',
            '| ' + ' | '.join(head) + ' |', '| ' + ' | '.join(['---'] + ['--:'] * len(order)) + ' |',
            *('| ' + ' | '.join(r) + ' |' for r in body), '']
    open(os.path.join(here, 'check-values.md'), 'w').write('\n'.join(text))
sys.exit(1 if rose else 0)
