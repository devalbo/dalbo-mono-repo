# The dailies' part 19: command ideas, aged. Every command the catalog's tree marks `wish:` (`named:` until 2026-12-16,
# devalbo: "i like wish better than name/named"; both read until `main`'s pages are carried), with
# the day its line first came into `docs/guide/commands.md` on `records` (git's own record, `git log -S`), and those
# named, or last reviewed, at least 14 days before, for their review: still wanted, joined to another, or dropped
# (devalbo, 2026-12-15; 14 days, not 3, devalbo, 2026-12-20: "14 days", cl-albo1 msg 474).
DUE_DAYS = 14
# By cl-ops1, 2026-12-16 (devalbo: "make scripts/tools for the recurring parts"). Reads only, git's history included.
#
# usage: python3 -I check-named.py <records worktree> <yyyy-mm-dd, today>
import datetime, os, re, subprocess, sys

records, today = os.path.abspath(sys.argv[1]), datetime.date.fromisoformat(sys.argv[2])
page = 'docs/guide/commands.md'
text = open(os.path.join(records, page), encoding='utf-8').read()
tree = text.split('## Every command, as a tree', 1)[1].split('```text', 1)[1].split('```', 1)[0]
named, stack = [], []
for line in tree.splitlines():
    m = re.match(r'^([│ ]*)(?:├──|└──) (\S.*?)\s{2,}(.*)$', line)
    if not m or m.group(2)[0] in '-<([':
        continue
    depth = len(m.group(1)) // 4
    stack[depth:] = [re.split(r'[ ,]', m.group(2).strip())[0]]
    status = re.split(r'\s{2,}', m.group(3))[-1].strip()
    if 'wish' in status or 'named' in status:
        named.append((' '.join(stack), m.group(2).strip(), status))

rows = []
for name, words, status in named:
    found = subprocess.run(['git', '-C', records, 'log', '--reverse', '--format=%cs', '-S', words, '--', page],
                           capture_output=True, text=True).stdout.split()
    first = datetime.date.fromisoformat(found[0]) if found else None
    said = re.search(r'(?:wish|named): (\d{4}-\d\d-\d\d)', status)  # a date the row gives beats git's guess
    if said:
        first = datetime.date.fromisoformat(said.group(1))
    seen = re.search(r'reviewed (\d{4}-\d\d-\d\d)', status)  # a wish's age counts from its last review
    if seen:
        first = datetime.date.fromisoformat(seen.group(1))
    age = (today - first).days if first else None
    rows.append((age if age is not None else -1, name, first, status))
rows.sort(reverse=True)
due = [r for r in rows if r[0] >= DUE_DAYS]
print(f'{len(rows)} wishes; {len(due)} named {DUE_DAYS} days or more before {today}; {sum(1 for r in rows if r[0] < 0)} not yet committed')
for age, name, first, status in rows:
    print(f'{"due " if age >= DUE_DAYS else "    "}{age:>3} days  {first}  {name}  ({status[:80]})')
