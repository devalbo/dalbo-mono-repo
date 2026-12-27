# The dailies' part 22: what's not built yet, still not built. Each slice a test's `blocked-by:` or `not-built:` tag names
# is open: in the store, and neither `landed-on-main` nor `dropped` (cl-albo1 msg 1016; devalbo, 2026-12-23: "a "daily
# sanity check" should be that these types of failures are only for open/not-implemented slices"). By cl-ops1. Reads only.
#
# usage: python3 -I check-waiting.py <worktree at main's head> [a file of what `dalbo slices` prints]
#   Read: the tag lines of every .feature git lists, and a quoted tag in every .test.ts, but those in a `tags` folder,
#   which hold tags made up to test the tags with. A tag naming anything but a slice is listed, to be read by hand.
import re, subprocess, sys

tree = sys.argv[1]
if len(sys.argv) > 2:
    said = open(sys.argv[2]).read()
else:
    p = subprocess.run(['node', 'packages/dalbo/bin/dalbo.ts', 'slices'], cwd=tree, capture_output=True, text=True)
    if p.returncode:
        sys.exit(f'dalbo slices failed, exit {p.returncode}: {p.stderr.strip()[:300]}')
    said = p.stdout
states = {}
for line in said.splitlines():
    f = [x for x in line.strip().split('  ') if x]
    if f and f[0].startswith('slice-'):
        states[f[0]] = f[1].strip() if len(f) > 1 else '-'
if not states:
    sys.exit('no slice read from `dalbo slices`: nothing can be checked')

files = subprocess.run(['git', 'ls-files', '*.feature', '*.test.ts'], cwd=tree, capture_output=True, text=True,
                       check=True).stdout.split('\n')
tag = re.compile(r'(blocked-by|not-built):([\w.-]+)')
waiting, faults, other = {}, [], []
for path in filter(None, files):
    if path.startswith('archive/') or '/tags/' in path:
        continue
    for n, line in enumerate(open(f'{tree}/{path}'), 1):
        if path.endswith('.feature'):
            if not line.strip().startswith('@'):
                continue
            found = tag.findall(line)
        else:
            # a tag quoted inside a template is text a test reads, not a tag of its own (testsKept/written.test.ts, 2026-12-27)
            line = re.sub(r'`[^`]*"[^`]*`', '', line)
            found = [m for q in re.findall(r'''["'`]((?:blocked-by|not-built):[^"'`]+)["'`]''', line) for m in tag.findall(q)]
        for kind, name in found:
            if not name.startswith('slice-'):
                other.append(f'{path}:{n}: {kind}:{name} names no slice: read it by hand')
                continue
            waiting[(name, kind)] = waiting.get((name, kind), 0) + 1
            state = states.get(name)
            if state is None:
                faults.append(f"{path}:{n}: {kind}:{name}, and the store has no {name}")
            elif state in ('landed-on-main', 'dropped'):
                faults.append(f'{path}:{n}: {kind}:{name}, and {name} is {state}')
print(f'{len(faults)} faults; {sum(waiting.values())} tests waiting, on {len({s for s, _ in waiting})} slices')
for (name, kind), count in sorted(waiting.items()):
    print(f'  {name} ({states.get(name, "not in the store")}): {count} by {kind}')
print('\n'.join(faults + other))
sys.exit(1 if faults else 0)
