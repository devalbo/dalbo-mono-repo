# The dailies' part 10: the catalog (`docs/guide/commands.md`'s tree, the ideal) against `dalbo help` (what's built).
# By cl-ops1, 2026-12-16 (devalbo: "make scripts/tools for the recurring parts if it's easier for you, then you can
# use them tomorrow"), a stopgap until slice-016a makes the catalog data. Reads only; runs `dalbo help`, a read.
#
# usage: python3 -I check-catalog.py <records worktree> <main checkout>
#
# Prints three lists, each sorted:
#   built, not in help    a tree line marked `built` whose command `dalbo help` doesn't list
#   in help, not built    a command `dalbo help` lists whose tree line isn't marked `built`
#   not in the tree       a command `dalbo help` lists that the tree has no line for
# and the counts by status word (built, designed, named, by hand, parked), so a day's moves show.
import os, re, subprocess, sys, collections

records, main = (os.path.abspath(a) for a in sys.argv[1:3])
text = open(os.path.join(records, 'docs/guide/commands.md'), encoding='utf-8').read()
tree = text.split('## Every command, as a tree', 1)[1].split('```text', 1)[1].split('```', 1)[0]

# Each tree line: its depth, its words, its status (the text after the description's wide gap).
names, statuses, stack = {}, collections.Counter(), []
for line in tree.splitlines():
    m = re.match(r'^([│ ]*)(?:├──|└──) (\S.*?)\s{2,}(.*)$', line)
    if not m:
        continue
    depth = len(m.group(1)) // 4
    words = m.group(2).strip()
    if words[0] in '-<([':
        continue  # an option or an argument, not a command
    # Every plain word up to an option, an argument or a comma, so `roadmap plan` isn't taken for `roadmap`.
    first = re.match(r'[^\s,]+(?: [a-z][a-z0-9-]*(?=[\s,]|$))*', words).group(0)
    stack[depth:] = [first]
    status = re.split(r'\s{2,}', m.group(3))[-1].strip()
    name = ' '.join(stack)
    names[name] = status
    for word in ('built', 'designed', 'wish', 'named', 'by hand', 'parked'):  # `named:` read until it's gone from `main` (cl-albo1 msg 424)
        if word in status:
            statuses[word] += 1
            break
    else:
        statuses['other'] += 1

out = subprocess.run(['node', 'packages/dalbo/bin/dalbo.ts', 'help', '--author', 'cl-ops1'], cwd=main,
                     capture_output=True, text=True).stdout
helped = set()
for line in out.splitlines():
    m = re.match(r'^\s+(?:[A-Z_]+=\S+ )?dalbo ((?:[a-z][a-z0-9-]*)(?: [a-z][a-z0-9-]*)*)', line)
    if m and not line.rstrip().endswith(':') and ': ' not in line[m.end():m.end() + 2]:
        helped.add(m.group(1))  # a group's heading, `dalbo slice: a piece of work` (slice-016a), names no command

def built(status):
    return status.startswith('built')

print('statuses:', dict(sorted(statuses.items())))
print(f'{len(names)} commands in the tree; {len(helped)} in dalbo help')
print('built, not in help:', sorted(n for n, s in names.items() if built(s) and n not in helped))
print('in help, not built:', sorted(n for n in helped if n in names and not built(names[n])))
print('not in the tree:', sorted(n for n in helped if n not in names))

# A landed slice still said unlanded in the guide: a line naming a slice `landed-on-main` (from `dalbo slices`) beside
# "on its branch", "not landed", "until it lands" or "building" (the guide's pages are its catalog's company).
landed = set()
rows = subprocess.run(['node', 'packages/dalbo/bin/dalbo.ts', 'slices', '--author', 'cl-ops1'], cwd=main,
                      capture_output=True, text=True).stdout
for line in rows.splitlines():
    f = line.strip().split('  ')
    if len(f) > 1 and f[1] == 'landed-on-main':
        landed.add(f[0])
STALE = re.compile(r"on its branch|not landed|until it lands|, building")
stale = []
guide = os.path.join(records, 'docs/guide')
for here, _, files in os.walk(guide):
    for name in files:
        if name.endswith('.md'):
            path = os.path.join(here, name)
            for n, line in enumerate(open(path, encoding='utf-8'), 1):
                if STALE.search(line):
                    named = set(re.findall(r'slice-[0-9]+[a-z0-9]*', line)) & landed
                    if named:
                        stale.append(f'{os.path.relpath(path, records)}:{n}: {", ".join(sorted(named))}')
print('landed, still said unlanded:', stale)
