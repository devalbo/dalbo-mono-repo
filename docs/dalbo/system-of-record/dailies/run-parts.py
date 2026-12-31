# Runs the dailies' scripted parts and keeps what each did, for diagnosis later (devalbo, 2026-12-15: "add better
# instrumentation to the components of the dailies as well if they might be useful for future diagnosis"). By cl-ops1,
# a stopgap until `dalbo daily` (item 45). Part 17 counts the backlog (devalbo, 2026-12-15: "keep track of backlog size
# during each daily run (additions, deletions, and transitions into underway)"). Reads only: no git write, no store write, no network but part 4's: the registry, and nodejs.org's index for the Node moon pins.
#
# usage: python3 -I run-parts.py <date> <worktree at main's head> [part …]
#   parts: 2 3 4 5 6 8 9 10 11 13 14 17 20 22 23 26 32 33 34 35 38 42 (all, by default), and 24, by kind, or 24-area, by package, then 31 and 39, asked for by number; 19 is weekly since 2026-12-31; 3, 10, 13, 14, 19, 20 and 22 by this folder's check-*.py (2026-12-16); 17, the backlog's size, numbered for now, the guide's numbering cl-albo1's
#
# Writes, in ../historic/dailies/<date>/:
#   runs.json   the run: the machine, the tools, and for each part its command, start and end (UTC), wall seconds,
#               exit code, load before and after, output lines and SHA-256, and what it measured
#   <part>.txt  each part's output, home paths as `~`
import hashlib, json, os, platform, random, re, subprocess, sys, time

date, tree = sys.argv[1], os.path.abspath(sys.argv[2])
wanted = sys.argv[3:] or ['2', '3', '4', '5', '6', '8', '9', '10', '11', '13', '14', '17', '20', '22', '23', '26', '32', '33', '34', '35', '38', '42']
here = os.path.dirname(os.path.abspath(__file__))
# each day's folder, moved out of dailies/ as slice-023h landed, 2026-12-27
DAYS = os.path.abspath(os.path.join(here, '..', 'historic', 'dailies'))
out = os.path.join(DAYS, date)
os.makedirs(out, exist_ok=True)
HOME = os.path.expanduser('~')


def utc():
    return time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())


def load():
    return [round(x, 2) for x in os.getloadavg()]


def sh(cmd, cwd=tree, env=None):
    e = dict(os.environ, **(env or {}))
    p = subprocess.run(cmd, cwd=cwd, env=e, capture_output=True, text=True, shell=isinstance(cmd, str))
    return p.returncode, (p.stdout or '') + (p.stderr or '')


def first(cmd):
    return sh(cmd)[1].strip().splitlines()[0] if sh(cmd)[1].strip() else ''


# A daily is over `main`'s head and nothing else, so an older folder, or one with changes in it, stops before any part
# (devalbo, 2026-12-24: "moving dailies folder to main is important... dailies log which version they run against, right?").
PATH = os.path.join(out, 'runs.json')
OLD = json.load(open(PATH)) if os.path.exists(PATH) else []


def keep(entry):
    # Written as each part begins and ends, and moved into place whole, so a run that's stopped or breaks is kept too
    # (devalbo, 2026-12-24: "we should be logging dailies results and outcomes, even if they don't go well").
    with open(PATH + '.new', 'w') as new:
        json.dump(OLD + [entry], new, indent=1)
    os.replace(PATH + '.new', PATH)


def refuse(why):
    keep({'machine': {'started': utc(), 'head': first('git rev-parse HEAD'), 'main': first('git rev-parse main')},
          'outcome': f'refused: {redact(why)}', 'parts': []})
    sys.exit(f'not run: {why}')


def outcome_of(rec):
    if 'error' in rec['measured']:
        return 'no reading'
    return 'passed' if not any(rec['exit_codes']) else 'ended, not all at exit 0'




def redact(text):
    return text.replace(HOME, '~').replace(HOME.replace('/', '-'), '-~')


def run(part, name, cmds, measure, env=None):
    rec = {'part': part, 'name': name, 'commands': [redact(c if isinstance(c, str) else ' '.join(c)) for c in cmds],
           'env': env or {}, 'started': utc(), 'load_before': load()}
    t0 = time.monotonic()
    texts, codes = [], []
    for c in cmds:
        code, text = sh(c, env=env)
        codes.append(code)
        texts.append(text)
    rec['wall_s'] = round(time.monotonic() - t0, 3)
    rec['ended'] = utc()
    rec['load_after'] = load()
    rec['exit_codes'] = codes
    text = redact('\n'.join(texts))
    open(os.path.join(out, f'{part}.txt'), 'w').write(text)
    rec['output'] = {'file': f'{date}/{part}.txt', 'lines': text.count('\n'),
                     'sha256': hashlib.sha256(text.encode()).hexdigest()}
    try:
        rec['measured'] = measure(text, codes)
    except Exception as e:  # a measure that breaks is said, not hidden
        rec['measured'] = {'error': repr(e)}
    print(f"part {part} {name}: {rec['wall_s']} s, exit {codes}, load {rec['load_before']} -> {rec['load_after']}")
    return rec


def outdated(text, codes):
    rows = re.findall(r'│ (\S+)(?: \((?:dev|optional)\))? +│ (\S+) +│ (\S+) +│', text)
    found = {'newer': [{'package': a, 'current': b, 'latest': c} for a, b, c in rows if a != 'Package']}
    # moon pins its own Node and pnpm for every task, over package.json (dailies.md part 4; cl-albo1 msg 489)
    pins = dict(re.findall(r'^(node|pnpm):\n  version: "([^"]+)"', text, re.M))
    latest = dict(re.findall(r'^latest (node|pnpm): v?(\S+)$', text, re.M))
    found['moon_pins'] = [{'tool': t, 'pinned': v, 'latest': latest.get(t), 'newer': latest.get(t) not in (None, v)}
                          for t, v in sorted(pins.items())]
    return found


def property_(text, codes):
    m = re.search(r'Tests +(.*)', text)
    d = re.search(r'Duration +([\d.]+)s', text)
    return {'tests': m.group(1).strip() if m else None, 'vitest_duration_s': float(d.group(1)) if d else None}


def timings(text, codes):
    runs = []
    for block in text.split('dalbo: timings, in ms, ')[1:]:
        total = float(block.split(' ')[0].rstrip(':'))
        steps = {k.strip(): float(v) for k, v in re.findall(r'^\s+(.+?)\s+([\d.]+)$', block, re.M)}
        real = re.search(r'^real ([\d.]+)', block, re.M)
        runs.append({'dalbo_ms': total, 'wall_s': float(real.group(1)) if real else None, 'steps_ms': steps})
    return {'runs': runs}


def smells(text, codes):
    # `pnpm lint-dailies` (slice-023b), one JSON object, then count-switched-off.py's lines. The seven are the rules
    # .oxlintrc.smells.json had till then, their numbers unbroken; exit 2, no JSON, is said as the measure's error.
    counts, end = json.JSONDecoder().raw_decode(text)
    seven = ['eslint/max-params', 'eslint/complexity', 'eslint/max-depth', 'eslint/max-lines-per-function',
             'eslint/max-lines', 'eslint/max-statements', 'eslint/max-nested-callbacks']
    of = lambda rule: sum(counts['design'].get(rule, {}).values())
# slice-040's own check, whose last line says how many, by kind: it reads comments, where count-switched-off.py, till
    # 2026-12-23, looked for the words and counted the check's own tests.
    said = re.search(r'switched-off-checks (.): (\d+) approved(?:: (.*?))?; and (\d+) @ts-expect-error', text[end:])
    off = {'@ts-expect-error': int(said.group(4)), 'approved rows': int(said.group(2)),
           'not approved': 0 if said.group(1) == '✓' else text[end:].count('✗')}
    return {'oxlint': counts['oxlintVersion'], 'rules_run': counts['rulesRun'],
            'design': {rule: of(rule) for rule in counts['design']}, 'layout_total': counts['layoutTotal'],
            'seven': {rule: of(rule) for rule in seven}, 'warnings': sum(map(of, seven)), 'switched_off': off}


def branches(text, codes):
    return {'rows': [dict(zip(['branch', 'behind', 'ahead', 'in_main', 'origin_missing', 'origin_extra'], l.split()))
                     for l in text.splitlines() if l.count(' ') == 5]}


UNDERWAY = {'building'}  # cl-albo1 msg 345: underway is `building`; `planned` is ordered, not begun
CARRY = os.path.join(here, '..', 'backlog-to-carry.md')


def items(text, closed_words=('Closed by', '~~')):
    # a numbered item at the line's start, outside "Up next" (whose numbers are ranks pointing at items)
    sec, found = None, {}
    for line in text.splitlines():
        if line.startswith('## '):
            sec = line[3:].strip()
        m = re.match(r'(\d+)\. (.*)', line)
        if m and sec != 'Up next':
            head = m.group(2)
            found[m.group(1)] = {'section': sec, 'closed': any(w in head[:80] for w in closed_words),
                                 'title': re.sub(r'[*~`]', '', head)[:100]}
    return found


def backlog(text, codes):
    slices = {}
    for line in text.split('=== slices\n', 1)[1].splitlines():
        f = line.strip().split('  ')
        if f and f[0].startswith('slice-'):
            slices[f[0]] = f[1] if len(f) > 1 else '-'
    req = items(sh('git show main:docs/requirements.md')[1])
    carry = items(open(CARRY).read())
    now = {'items_on_main': req, 'items_to_carry': carry, 'slices': slices}
    counts = {'on_main': len(req), 'on_main_open': sum(not v['closed'] for v in req.values()),
              'to_carry': len(carry), 'slices': len(slices),
              'by_state': {s: list(slices.values()).count(s) for s in sorted(set(slices.values()))}}
    # the last daily's record, to say what changed since
    prev = None
    for d in sorted(x for x in os.listdir(DAYS) if re.fullmatch(r'\d{4}-\d\d-\d\d', x) and x < date):
        p = os.path.join(DAYS, d, 'runs.json')
        for run_ in json.load(open(p)) if os.path.exists(p) else []:
            for part in run_['parts']:
                if part['part'] == '17' and 'now' in part.get('measured', {}):
                    prev = (d, part['measured']['now'])
    since = None
    if prev:
        d, old = prev
        allnow = {**{f'main:{k}': v for k, v in req.items()}, **{f'carry:{k}': v for k, v in carry.items()}}
        allold = {**{f'main:{k}': v for k, v in old['items_on_main'].items()},
                  **{f'carry:{k}': v for k, v in old['items_to_carry'].items()}}
        num = lambda key: key.split(':')[1]
        since = {
            'daily': d,
            'added': sorted(k for k in allnow if num(k) not in {num(o) for o in allold}),
            'carried_to_main': sorted(k for k in req if f'carry:{k}' in allold and f'main:{k}' not in allold),
            'removed': sorted(k for k in allold if num(k) not in {num(n) for n in allnow}),
            'closed': sorted(k for k in req if req[k]['closed'] and not old['items_on_main'].get(k, {}).get('closed')),
            'slices_added': sorted(s for s in slices if s not in old['slices']),
            'into_underway': sorted(f'{s}: {old["slices"].get(s, "none")} -> {st}' for s, st in slices.items()
                                    if st in UNDERWAY and old['slices'].get(s) not in UNDERWAY),
            'state_changes': sorted(f'{s}: {old["slices"][s]} -> {st}' for s, st in slices.items()
                                    if s in old['slices'] and old['slices'][s] != st),
        }
    return {'counts': counts, 'since': since, 'now': now}


BRANCHES = ("for b in $(git for-each-ref --format='%(refname:short)' refs/heads/); do "
            "m=$(git merge-base --is-ancestor $b main && echo yes || echo no); "
            "if git rev-parse -q --verify origin/$b >/dev/null; then o=$(git rev-list --count origin/$b..$b); "
            "x=$(git rev-list --count $b..origin/$b); else o=none; x=none; fi; "
            "echo $b $(git rev-list --count $b..main) $(git rev-list --count main..$b) $m $o $x; done")

if first('git rev-parse HEAD') != first('git rev-parse main'):
    refuse(f"{tree} is at {first('git rev-parse HEAD')}, and main is at {first('git rev-parse main')}")
if first('git status --short'):
    refuse(f'{tree} has changes that are not committed')
machine = {'started': utc(), 'load': load(), 'cpus': os.cpu_count(), 'platform': platform.platform(),
           'head': first('git rev-parse HEAD'), 'main': first('git rev-parse main'),
           'node': first('node --version'), 'pnpm': first('pnpm --version'),
           'moon': first('npx moon --version'), 'oxlint': first('npx oxlint --version'),
           'dalbo_author': os.environ.get('DALBO_AUTHOR')}
seed = random.randint(1, 99999)
parts = {
    '4': lambda: run('4', 'dependencies', [
        'pnpm outdated -r',
        'cat .moon/toolchains.yml',
        'echo "latest pnpm: $(npm view pnpm version)"',
        # the newest release of the Node major moon pins, from nodejs.org's index
        'major=$(sed -n \'/^node:/,/version/s/.*"\\([0-9]*\\)\\..*/\\1/p\' .moon/toolchains.yml); '
        'echo "latest node: $(curl -fsS https://nodejs.org/dist/index.json | python3 -I -c "import json,sys; '
        'print(next(r[\'version\'] for r in json.load(sys.stdin) if r[\'version\'].startswith(\'v$major.\')))")"',
    ], outdated),
    '5': lambda: run('5', f'fresh property seed {seed}',
                     [f'DALBO_SEED={seed} DALBO_TEST_RUN=daily npx moon run :property'],  # every package tagged `property` (slice-022c), those tagged `test-phase:daily+` too (slice-031f)
                     property_) | {'seed': seed},
    # what `pnpm dalbo` runs, without pnpm's own start, so its times go on beside the days' before (slice-045d)
    '6': lambda: run('6', 'a timing', ['/usr/bin/time -p node packages/dalbo/bin/here.ts dalbo slices >/dev/null'] * 3,
                     timings, env={'DALBO_TIMINGS': '1'}),
    '8': lambda: run('8', 'code smells', ['pnpm -s lint-dailies', 'node packages/limits/bin/switchedOff.ts'], smells),
    '9': lambda: run('9', 'branches', [BRANCHES], branches),
    '17': lambda: run('17', 'the backlog', ['echo "=== slices"; pnpm --silent dalbo slices'], backlog),
}
RECORDS = os.path.abspath(os.path.join(here, '..', '..', '..', '..'))
TOOL = lambda name: f'python3 -I {os.path.join(here, name)}'


def dead_code(text, codes):
    # exits 0 whatever it finds, 2 where knip couldn't run: then the output is no JSON, and that's said as the measure's error
    d = json.loads(text)
    counts = {}
    for f in d['found']:
        k = f"{f['kind']}, {'only tests use' if f['foundBy'] == 'production' else 'nothing uses'}"
        counts[k] = counts.get(k, 0) + 1
    return {'knip': d['knipVersion'], 'found': len(d['found']), 'by_kind': counts}


# knip's two runs (slice-023c), its list kept whole in 2.txt.
parts['2'] = lambda: run('2', "what nothing uses, and what only tests do", ['pnpm --silent dead-code'], dead_code)


def lines_first(text, codes):
    return {'first': text.splitlines()[:1], 'lines': text.count('\n')}


parts['3'] = lambda: run('3', 'links', [f'{TOOL("check-links.py")} {RECORDS} --other {tree}'], lines_first)
parts['10'] = lambda: run('10', 'the catalog against dalbo', [f'{TOOL("check-catalog.py")} {RECORDS} {tree}'], lines_first)
parts['13'] = lambda: run('13', 'findings riding', [f'{TOOL("check-findings.py")} {RECORDS}'], lines_first)
parts['14'] = lambda: run('14', 'sessions scanned', [f'{TOOL("check-sessions.py")} {os.path.join(RECORDS, "docs/dalbo/system-of-record/sliks")}'],
                          lines_first)
parts['19'] = lambda: run('19', 'command ideas aged', [f'{TOOL("check-named.py")} {RECORDS} {date}'], lines_first)
parts['20'] = lambda: run('20', "the guide's tags against the code's", [f'{TOOL("check-tags.py")} {RECORDS} {tree}'], lines_first)
parts['22'] = lambda: run('22', "what's not built yet", [f'{TOOL("check-waiting.py")} {tree}'], lines_first)


def daily(text, codes):
    # what failed is named in the part's own .txt by moon's summary
    return {'passed': codes[0] == 0, 'tasks': re.findall(r'^Actions: .*$', text, re.M)}


def stress(text, codes):
    return {'stress': re.findall(r'^\d+ of \d+ cases had a try fail.*$|^no rows at .*$', text, re.M)}


# Every kind of test but stress, and stress as a part of its own (devalbo, 2026-12-29T13:44:35.806Z: "run them as part of the
# dailies, as their own part of the run"). Each is named by hand, 39 after 24 and never beside it. 24 is what `pnpm daily` has moon do
# (`packages/vitest-preset/bin/check/dailyRan.ts`) with stress left out, which `pnpm daily` can't be asked for yet; so dalbo keeps no run
# of it, and runs.json does. One seed for them all; a failure says its own.
SEED = str(random.randrange(1, 100000))
TESTS = {'DALBO_SEED': SEED, 'DALBO_TEST_RUN': 'daily', 'DALBO_CHECK_FOR': f'the {date} daily'}
# Each level is a part of its own, one after another, so each has its own result, time and output, and one that failed is run again
# alone (devalbo, 2026-12-29: "maybe the dailies should run individual levels of checks bit by bit rather than try to do it all as a
# single command"). `24` asks for all four.
LEVELS = {'24-unit': 'coverage', '24-property': 'property', '24-integration': 'integration', '24-scenarios': 'scenarios-whole', '24-e2e': 'end-to-end'}


def level(part, check):
    return lambda: run(part, f'{check}, afresh, seed {SEED}',
                       [f'pnpm exec moon exec --on-failure continue --force --summary normal :{check}'], daily, env=TESTS)


for part, check in LEVELS.items():
    parts[part] = level(part, check)
# The same tests, a package at a time in place of a kind at a time, for `24-area` (devalbo, 2026-12-30T13:23:59.302Z: "i guess we
# could do suites first by kind one day, first by code area the next and see how that goes"). Which kinds a package has, moon says.
def areas():
    tasks = json.loads(subprocess.run(['pnpm', 'exec', 'moon', 'query', 'tasks'], cwd=tree, capture_output=True, text=True).stdout)['tasks']
    has = {p: [c for c in LEVELS.values() if c in tasks[p]] for p in tasks}
    # dalbo last, as it has the scenarios, which are most of the time
    return {f'24-area-{p}': [f'{p}:{c}' for c in has[p]] for p in sorted(has, key=lambda p: (p == 'dalbo', p)) if has[p]}


AREAS = areas() if '24-area' in wanted or any(p.startswith('24-area-') for p in wanted) else {}
for part, targets in AREAS.items():
    parts[part] = (lambda part, targets: lambda: run(part, f"{' '.join(targets)}, afresh, seed {SEED}",
                   [f"pnpm exec moon exec --on-failure continue --force --summary normal {' '.join(targets)}"], daily, env=TESTS))(part, targets)
wanted = [each for p in wanted for each in (LEVELS if p == '24' else AREAS if p == '24-area' else [p])]
parts['39'] = lambda: run('39', f'the stress cases, seed {SEED}',
                          ['pnpm stress', f'{TOOL("stress-rows.py")} {date} {tree} {utc()}'], stress, env=TESTS)


def smells_kept(text, codes):
    # one JSON object (slice-023a); exit 2, the list or git not read, prints no JSON and is said as the measure's error
    d = json.loads(text)
    return {**{k: d[k] for k in ('line', 'commit', 'since', 'total', 'raised', 'opportunities')},
            'rows': len(d['rows']), 'landings': len(d['landings'])}


def smells_read_last():
    # the commit the last part 26 read, by the day's name and then its place in runs.json; none the first time
    days = sorted(d for d in os.listdir(DAYS) if re.fullmatch(r'\d{4}-\d\d-\d\d', d) and d <= date)
    kept = [q['measured']['commit'] for d in days if os.path.exists(os.path.join(DAYS, d, 'runs.json'))
            for r in json.load(open(os.path.join(DAYS, d, 'runs.json'))) for q in r['parts']
            if q['part'] == '26' and 'commit' in q['measured']]
    return kept[-1] if kept else None


# The code smells and their trend by landing: in the list above since slice-023a landed, 2026-12-24.
if '26' in wanted:
    LAST = smells_read_last()
    parts['26'] = lambda: run('26', 'code smells by landing',
                              ['node packages/lint/bin/codeSmellsDaily.ts' + (f' --since {LAST}' if LAST else '')], smells_kept)
# Every setting, as it's in force, and what of the file isn't committed (slice-043, Design 10). A wrong `config.json` is
# exit 1 here, so the part isn't passed.
def settings_now(text, codes):
    rows = [l for l in text.splitlines() if re.match(r'\w+\.\w+ ', l)]
    return {'right': codes[0] == 0, 'settings': len(rows), 'set in the file': [l.split()[0] for l in rows if ' shipped  ' not in l],
            'not committed': [l for l in text.splitlines() if re.match(r'[ MADR?]{2} .*config\.json$', l)]}


# The computer's one record of its test runs, which nothing clears (slice-031h2's Design 7; cl-rp1/654): bytes, each file's
def shared_record(text, codes):
    sizes = {name.rsplit('/', 1)[-1]: int(size) for size, name in re.findall(r'^(\d+) (\S+)$', text, re.M)}
    # Over 50 MB, cl-albo1 is told: item 430 is taken up sooner (cl-albo1/2567, 2026-12-30).
    return {'bytes': sizes, 'all': sum(sizes.values()), 'tell cl-albo1, item 430': sizes.get('shared.sqlite', 0) > 50_000_000}


parts['32'] = lambda: run('32', "the shared record's size",
                          ['stat -f "%z %N" ~/.dalbo/machine/shared.sqlite ~/.dalbo/machine/shared.sqlite-wal'], shared_record)

parts['23'] = lambda: run('23', 'the settings in force',
                          ['pnpm --silent dalbo config', f'git -C {here} status --short -- ../config.json'], settings_now)
# Each test that took 30 s or more, by cl-albo1's script (slice-023i), from the reports `pnpm daily` left in this folder: so it's
# asked for by its number, after that run, and isn't in the list above. A report from a day before is said, since it isn't the daily's.
def quiet_now(text, codes):
    if codes[0] != 0:
        raise ValueError('no report read')
    ran = re.findall(r'^read: (.+?), \d+ tests timed, run (\S+)', text, re.M)
    return {'quiet': re.findall(r'^ *(\d+) s  (.+)$', text, re.M), 'reports': len(ran), 'from a day before': [n for n, d in ran if d != date]}


parts['31'] = lambda: run('31', 'tests quiet for 30 s or more',
                          [f'python3 -I {here}/../slices/slice-023i/quiet_tests.py {tree}'], quiet_now)
# What every checker counted at the commit this daily reads, kept once a commit: at `main`'s head the landing has kept them, and
# they're said to be there already (slice-023h). check-values.py reads them, after the last part.
def counts_kept(text, codes):
    return {'kept': len(re.findall(r'^kept: ', text, re.M)), 'already': len(re.findall(r'^already kept: ', text, re.M)),
            'not kept': re.findall(r'^not kept: (.+)', text, re.M)}


parts['33'] = lambda: run('33', "every checker's counts", [f"pnpm --silent counts:keep {os.path.join(DAYS, '..', 'runs')}"], counts_kept)


# The build of dalbo in use, held to `main`'s head, and who's on it (slice-045d, Design 8): a landing that made no build is
# seen here and nowhere else. The second command is exit 1 where it isn't `main`'s, so the part isn't passed.
def build_in_use(text, codes):
    used = re.search(r'the build in use is (\S+)', text)
    return {'build': used.group(1) if used else None, "main's head": codes[1] == 0, 'said': text.splitlines()[:3]}


# Every worktree, and which are done (the 2026-12-28 daily's list, by hand till then).
parts['38'] = lambda: run('38', 'the worktrees, and which are done', [f'{TOOL("worktrees.py")} {here}/../../../../../dalbo-mono-repo'], lines_first)


# What each clanker has still to answer (devalbo, 2026-12-30T22:58:24.526Z). Its page has a row a clanker a day, so a rise
# is seen there.
def boxes(text, codes):
    rows = [[c.strip() for c in l.strip('|').split('|')] for l in text.splitlines() if l.startswith('| ')]
    if codes[0] != 0 or len(rows) < 2:
        raise ValueError('no requests read')
    return {r[1]: dict(zip(rows[0][2:], r[2:])) for r in rows[1:]}


parts['42'] = lambda: run('42', 'what each clanker has still to answer', [f'{TOOL("message-boxes.py")} {date} {here}/../../../../../dalbo-mono-repo --write'], boxes)
parts['34'] = lambda: run('34', 'the build of dalbo in use',
                          ['pnpm --silent dalbo:use', 'pnpm --silent dalbo:use | grep -qF "is $(git rev-parse main | cut -c1-12)-"'], build_in_use)


# Every check that only reads the code, from no cache: a landing takes these from moon's cache since 2026-12-28, by devalbo:
# "let's have landing checks use cached results, then dailies can do everything afresh". The tests, afresh, are part 24.
def static_afresh(text, codes):
    return {'tasks': re.findall(r'^Tasks: .*$', text, re.M), 'from the cache': len(re.findall(r'\(cached', text))}


parts['35'] = lambda: run('35', 'every static check, afresh',
                          [f'sh {here}/static-checks.sh --force --summary normal'], static_afresh)
parts['11'] = parts['9']
runs = []
entry = {'machine': machine, 'outcome': 'begun, and not ended', 'parts': runs}
for p in wanted:
    if p == '11' and '9' in wanted:
        continue
    # What's kept if nothing after this line happens: a part begun, with no reading.
    runs.append({'part': p, 'started': utc(), 'outcome': 'begun, and not ended', 'measured': {'error': 'begun, and not ended'}})
    keep(entry)
    try:
        rec = parts[p]()
        runs[-1] = rec | {'outcome': outcome_of(rec)}
    except Exception as broke:  # one part's fault stops no other, and is kept
        runs[-1] |= {'ended': utc(), 'outcome': 'broke', 'measured': {'error': repr(broke)}}
        print(f'part {p} broke: {broke!r}')
    keep(entry)
machine['ended'] = utc()
entry['outcome'] = 'ended'
keep(entry)
path, old = PATH, OLD
# formatted as the records' check wants, by the tree's own oxfmt
sh([os.path.join(tree, 'node_modules/.bin/oxfmt'), '--config', os.path.join(tree, '.oxfmtrc.json'), path])
print(f'kept: {date}/runs.json, run {len(old) + 1}')
# last of all, since it reads the day just kept: every smell count and check value beside the day before's (devalbo,
# 2026-12-24: "record all the smell counts and check values each day"), and the whole table written again
print(sh(['python3', '-I', os.path.join(here, 'check-values.py'), tree, '--write'])[1], end='')
sh([os.path.join(tree, 'node_modules/.bin/oxfmt'), '--config', os.path.join(tree, '.oxfmtrc.json'), os.path.join(here, 'check-values.md')])
