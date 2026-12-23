# The dailies' part 12: tests by kind, and the by-name lists, from a folder of vitest JSON reports, one a package's kind,
# `<package>.<kind>.json`. By cl-ops1, 2026-12-13; since 2026-12-23 read from a listing (a run of each config that skips
# every body, `-t "a name no test has"`, as slice-031e's `tests:list` does), so no other worktree's reports are needed.
#
# A test is counted once by name, not once a store. **Names are compared without their trailing tags,** which slice-031f
# rewrote on every scenario: a new tag isn't a new test. An Outline is a row each since then.
#
# usage: python3 -I count-tests.py <reports folder> <tests.md, as the last daily left it> <lists out> <counts.json out>
import collections, glob, json, os, re, sys

FOLDER, OLD, LISTS, COUNTS = sys.argv[1:5]
bare = lambda name: re.sub(r'\s*\((?:@[^\s()]+\s*)+\)$', '', name).strip()
reports = collections.defaultdict(dict)
for path in sorted(glob.glob(os.path.join(FOLDER, '*.json'))):
    package, kind = os.path.basename(path)[:-5].split('.')
    reports[kind][package] = json.load(open(path))

def named(kind, wanted=lambda test: True):
    out = collections.OrderedDict()
    for package, report in reports[kind].items():
        for f in report['testResults']:
            full = f['name']
            file = 'docs/dalbo/features/' + full.split('features/')[-1] if 'features/' in full else 'packages/' + full.split('/packages/')[-1]
            for t in f['assertionResults']:
                if wanted(t):
                    name = ' > '.join([a for a in t['ancestorTitles'] if not a.startswith('Feature:')] + [t['title']])
                    if name not in out.setdefault(file, []):
                        out[file].append(name)
    return collections.OrderedDict((k, v) for k, v in sorted(out.items()) if v)

waits = lambda t: any(tag.startswith('blocked-by:') for tag in t.get('tags', []))
e2e = named('scenarios', waits)
scenarios = named('scenarios', lambda t: not waits(t))
tests = named('integration')
integration = collections.OrderedDict([*scenarios.items(), *tests.items()])
lists = {'integration': integration, 'e2e': e2e, 'property': named('property')}
size = lambda d: sum(len(v) for v in d.values())

old = {bare(l[2:]) for l in open(OLD) if l.startswith('- ')}
now = {bare(n) for d in lists.values() for v in d.values() for n in v}
new = {k: [(f, bare(n)) for f, v in d.items() for n in v if bare(n) not in old] for k, d in lists.items()}
lines = []
for title, d in (('Integration', integration), ('E2e', e2e), ('Property', lists['property'])):
    lines += [f'## {title}, by name ({size(d)})', '']
    for file, names in d.items():
        lines += [f'**`{file}`**', ''] + [f'- {n}' for n in names] + ['']
open(LISTS, 'w').write('\n'.join(lines))
counts = {
    'unit': {p: r['numTotalTests'] for p, r in reports['unit'].items()},
    'seams': sum(r['numTotalTests'] for r in reports['seams'].values()),
    'integration': size(integration), 'integration_tests': size(tests), 'scenarios': size(scenarios),
    'scenario_runs': sum(r['numTotalTests'] for r in reports['scenarios'].values()),
    'e2e': size(e2e), 'property': size(lists['property']),
    'new': new, 'gone': sorted(old - now),
}
json.dump(counts, open(COUNTS, 'w'), indent=1)
print({k: v for k, v in counts.items() if k not in ('new', 'gone')}, 'unit in all', sum(counts['unit'].values()))
by_file = collections.Counter(f.split('/')[-1] for v in new.values() for f, _ in v)
print('new', {k: len(v) for k, v in new.items()}, 'gone', len(counts['gone']), by_file.most_common(14))
