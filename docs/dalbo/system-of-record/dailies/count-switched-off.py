# The dailies' part 8: the checks switched off in the code, by kind (cl-albo1 msg 1024; devalbo, 2026-12-23: "we should
# keep track of their counts over time as a code/process/tooling smell"). By cl-ops1, until slice-040. Reads only.
#
# usage: python3 -I count-switched-off.py <worktree at main's head>
#   It looks for the words, so one inside a string counts too: each is printed with its line, to be read.
import re, subprocess, sys

KINDS = {
    '@ts-expect-error': r'(//|/\*)\s*@ts-expect-error', '@ts-ignore': r'(//|/\*)\s*@ts-ignore',
    '@ts-nocheck': r'(//|/\*)\s*@ts-nocheck', 'oxlint-disable': r'(//|/\*)\s*oxlint-disable',
    'eslint-disable': r'(//|/\*)\s*eslint-disable', 'coverage ignored': r'(//|/\*)\s*(v8|c8|istanbul|node:coverage)\s+(ignore|disable)',
    '.only': r'\b(it|test|describe|suite)(\.\w+)*\.only\b', 'formatter off': r'(//|/\*|#|<!--)\s*(oxfmt|prettier)-ignore',
}
tree = sys.argv[1]
files = subprocess.run(['git', 'ls-files', '*.ts', '*.tsx', '*.js', '*.mjs', '*.cjs'], cwd=tree, capture_output=True,
                       text=True, check=True).stdout.split('\n')
# docs/ has drafts of the reviewers' tests, whose words are there to be found and switch nothing off (2026-12-24).
files = [f for f in files if f and not f.startswith(('archive/', 'docs/'))]
if not files:
    sys.exit('no files read: nothing was counted')
found = {k: [] for k in KINDS}
for path in files:
    for n, line in enumerate(open(f'{tree}/{path}'), 1):
        for kind, words in KINDS.items():
            if re.search(words, line):
                found[kind].append(f'{path}:{n}: {line.strip()[:120]}')
print(f'switched off: {sum(map(len, found.values()))}, in {len(files)} files')
for kind, at in found.items():
    print(f'  {kind}: {len(at)}')
for at in found.values():
    for line in at:
        print(line)
