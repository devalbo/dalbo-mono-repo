"""The listed files a branch edits that still have naked types: what the reconciler sends back.

devalbo, 2026-12-24: a file in `naked-types.approved.json` that's edited at all "has to go down to zero naked types", no
check holds it, and "the reconciler should really watch for it". Reads git alone, and writes nothing.

**Listed files alone: a branch's new files aren't on the list, and aren't seen here** (cl-vk7 msg 426: slice-031g had 129
in those beside 43). A moved file is as a new one, and comes
down to none too (devalbo, 2026-12-24, asked if it may keep its row: "no"). The check itself refuses them, once `main` with slice-038b is merged in:
`node packages/limits/bin/nakedTypes.ts`.

    python3 -I naked-left.py <repo> <branch or head> [<main>] [<where the list is, if the branch hasn't it>]

Exit 0: none left. 1: some are, each with its count.
"""

import json
import subprocess
import sys


def git(repo, *args):
    return subprocess.run(["git", "-C", repo, *args], check=True, capture_output=True, text=True).stdout


repo, head = sys.argv[1:3]
main = sys.argv[3] if len(sys.argv) > 3 else "main"
listed_at = sys.argv[4] if len(sys.argv) > 4 else head
listed = json.loads(git(repo, "show", f"{listed_at}:naked-types.approved.json"))
# Rows since slice-047d; `files` in a commit from before it.
rows = {r["file"]: r["most"] for r in listed["rows"]} if "rows" in listed else listed["files"]
# Added, changed or renamed since the branch left main; a deleted file has none left.
edited = [f for f in git(repo, "diff", "-z", "--name-only", "--diff-filter=d", f"{main}...{head}").split("\0") if f]
left = [(rows[f], f) for f in edited if rows.get(f, 0) > 0]
for count, file in sorted(left, reverse=True):
    print(f"{count:5}  {file}")
print(f"{len(left)} listed files edited with some left, {sum(c for c, _ in left)} naked types; {len(edited)} files edited; new files not looked at")
sys.exit(1 if left else 0)
