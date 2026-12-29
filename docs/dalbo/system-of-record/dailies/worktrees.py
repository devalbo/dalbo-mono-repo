# The dailies' part 38: every worktree of this repo, and which are done. By cl-ops1, 2026-12-29, from the list made by hand
# on 2026-12-28. Reads only: what it finds done is devalbo's to remove (`git worktree remove <whole path>`, never `--force`).
#
# usage: python3 -I worktrees.py <the main checkout>
# Done: its head is in `main`, nothing in it is uncommitted, and it's nobody's standing folder. Sizes are MB, by `du`.
import subprocess, sys
from concurrent.futures import ThreadPoolExecutor

ROOT = sys.argv[1]
STANDING = {'', '-candidate', '-ops1-daily', '-records', '-rv1', '-vk7', '-rp1', '-ops1', '-albo1'}


def git(*words, folder=ROOT):
    return subprocess.run(['git', '-C', folder, *words], capture_output=True, text=True)


def looked_at(tree):
    path = tree['worktree']
    status = git('status', '--short', folder=path)
    size = subprocess.run(['du', '-sk', path], capture_output=True, text=True).stdout.split('\t')[0]
    return {
        'name': path.rsplit('/', 1)[-1].replace('dalbo-mono-repo', '', 1),
        'uncommitted': len(status.stdout.splitlines()) if status.returncode == 0 else None,
        'in main': git('merge-base', '--is-ancestor', tree['HEAD'], 'main').returncode == 0,
        'last commit': git('log', '-1', '--format=%cs', tree['HEAD']).stdout.strip(),
        'mb': int(size or 0) // 1024,
    }


trees = [dict(line.partition(' ')[::2] for line in block.splitlines())
         for block in git('worktree', 'list', '--porcelain').stdout.strip().split('\n\n')]
with ThreadPoolExecutor(4) as pool:
    rows = sorted(pool.map(looked_at, trees), key=lambda r: (r['last commit'], r['name']))
rest = [r for r in rows if r['name'] not in STANDING]
groups = {
    'done': [r for r in rest if r['in main'] and r['uncommitted'] == 0],
    'in main, with something uncommitted': [r for r in rest if r['in main'] and r['uncommitted']],
    'the folder is gone': [r for r in rest if r['uncommitted'] is None],
    'not in main': [r for r in rest if not r['in main'] and r['uncommitted'] is not None],
}
print(f"{len(rows)} worktrees, {sum(r['mb'] for r in rows) // 1024} GB; "
      + '; '.join(f"{len(g)} {name}, {sum(r['mb'] for r in g) // 1024} GB" for name, g in groups.items()))
for name, group in groups.items():
    print(f'\n{name}:')
    for r in group:
        print(f"  {r['name'].lstrip('-')}  {r['last commit']}  {r['mb']} MB" + (f"  {r['uncommitted']} uncommitted" if r['uncommitted'] else ''))
