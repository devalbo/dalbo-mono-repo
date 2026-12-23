# The dailies' part 20, for now: the guide's table of test tags (`docs/guide/test-design.md` on `records`) held to the
# code's list, `TAG_GROUPS` in `packages/vitest-preset/src/tags/tags.contract.ts` on `main` (slice-031f's contract: a
# test on a branch can't, since a branch hasn't `records`). Every group is in both, and each tag the table gives as an
# example is one the code takes. By cl-ops1, 2026-12-23. Reads only.
#
# usage: python3 -I check-tags.py <records worktree> <worktree at main's head>
import os, re, subprocess, sys

records, tree = map(os.path.abspath, sys.argv[1:3])
page = open(os.path.join(records, 'docs/guide/test-design.md'), encoding='utf-8').read()
rows = {}
for line in page.splitlines():
    cells = [c.strip() for c in line.strip().strip('|').split('|')]
    m = re.fullmatch(r'`([a-z-]+)`', cells[0]) if len(cells) == 4 else None
    if m:
        group = m.group(1)
        rows[group] = [t if t.startswith(group + ':') else f'{group}:{t}' for t in re.findall(r'`([^`]+)`', cells[2])]
given = [t for tags in rows.values() for t in tags]
script = '''
const { TAG_GROUPS, testTagSchema } = await import(process.argv[1]);
const wrong = process.argv.slice(2).filter((tag) => !testTagSchema.safeParse(tag).success);
console.log(JSON.stringify({ groups: Object.keys(TAG_GROUPS), wrong }));
'''
source = os.path.join(tree, 'packages/vitest-preset/src/tags/tags.contract.ts')
ran = subprocess.run(['node', '--input-type=module', '-e', script, source, *given], cwd=tree, capture_output=True, text=True)
if ran.returncode != 0:
    print("the code's list couldn't be read:", ran.stderr.strip()[:600])
    sys.exit(2)
import json
code = json.loads(ran.stdout)
faults = [f'in the code, not in the table: {g}' for g in code['groups'] if g not in rows]
faults += [f'in the table, not in the code: {g}' for g in rows if g not in code['groups']]
faults += [f'an example the code refuses: {t}' for t in code['wrong']]
print(f"{len(faults)} faults; {len(rows)} groups in the table, {len(code['groups'])} in the code; {len(given)} examples tried")
for f in faults:
    print(f)
sys.exit(1 if faults else 0)
