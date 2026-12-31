"""A hand-off's checklist, run: what's right, what isn't, and what only you can say.

A stand-in, by cl-ops1, 2026-12-28, till slice-068 is built and landed. devalbo: "add a slice for a handoff script that runs
through a checklist, then create an unofficial one to use until the slice can be built "correctly" and verified/landed
properly". Not reviewed, and it has no tests: where it says something odd, look yourself, and tell cl-ops1.

From your slice's worktree, once what a hand-off runs has passed on what you're handing over (the guide's merging 1):

    python3 -I ../dalbo-mono-repo-records/docs/dalbo/system-of-record/dailies/handoff.py [--head <branch or hash>] [--main <branch>] [--planted-from <hash>]

It takes a few seconds, runs no check of its own, and writes nothing: git and this computer's shared record are read.

    right   it's as it should be
    WRONG   put it right before the hand-off
    say     allowed, or for a person to judge: name it in the hand-off's message

Exit 0: nothing is wrong. 1: something is. 2: it couldn't look.
"""

import argparse
import json
import os
import re
import sqlite3
import subprocess
import sys

ap = argparse.ArgumentParser(add_help=True)
ap.add_argument("--head", default="HEAD")
ap.add_argument("--main", default="main", help="what it's compared with: the candidate's branch, where you've merged that in")
ap.add_argument("--planted-from", help="the commit your throwaway copy was made from, where the faults were planted")
args = ap.parse_args()


def git(*words, ok=True):
    ran = subprocess.run(["git", *words], capture_output=True, text=True)
    if ok and ran.returncode != 0:
        print(f"couldn't look: git {' '.join(words)}: {ran.stderr.strip()}")
        sys.exit(2)
    return ran.stdout


read = {}


def fetch(commit, files):
    """Many files at a commit by one git, since one each took half a minute on slice-051's 700."""
    asked = [f for f in dict.fromkeys(files) if (commit, f) not in read]
    if not asked:
        return
    ran = subprocess.run(["git", "cat-file", "--batch"], input="".join(f"{commit}:{f}\n" for f in asked).encode(), capture_output=True)
    out, at = ran.stdout, 0
    for file in asked:
        end = out.index(b"\n", at)
        words = out[at:end].split()
        at = end + 1
        if words[-1:] == [b"missing"]:
            read[commit, file] = None
            continue
        size = int(words[-1])
        read[commit, file] = out[at : at + size].decode("utf-8", "replace")
        at += size + 1


def text_at(commit, file):
    fetch(commit, [file])
    return read[commit, file]


def json_at(commit, file):
    text = text_at(commit, file)
    return None if text is None else json.loads(text)


IMPORTS = re.compile(r"^(?:import|export)\b[^;'\"]*?(?:from\s*)?['\"][^'\"\n]+['\"];?[ \t]*\n", re.M)


def no_imports(text):
    return re.sub(r"\s+", "", IMPORTS.sub("", text or ""))


wrong = 0


def said(verdict, line, more=()):
    global wrong
    wrong += verdict == "WRONG"
    print(f"{verdict:5}  {line}")
    shown = list(more)
    for one in shown[:15]:
        print(f"         {one}")
    if len(shown) > 15:
        print(f"         and {len(shown) - 15} more")


os.chdir(git("rev-parse", "--show-toplevel").strip())
head = git("rev-parse", "--verify", f"{args.head}^{{commit}}").strip()
main = git("rev-parse", "--verify", f"{args.main}^{{commit}}").strip()
base = git("merge-base", main, head).strip()
here = head == git("rev-parse", "HEAD").strip()
branch = git("rev-parse", "--abbrev-ref", args.head).strip()
if not branch:  # given by its hash: the slice's branch that's at it, so its own plan is read and not another's
    at_it = [b for b in git("branch", "--format=%(refname:short)", "--points-at", head).split() if re.match(r"slice-\d", b)]
    branch = at_it[0] if len(at_it) == 1 else head
print(f"the hand-off of {branch} at {head}\n  against {args.main} at {main}\n")

# 1. Where it stands
if not here:
    said("say", "that head isn't the one checked out here, so what isn't committed wasn't looked at")
else:
    dirty = git("status", "--short").splitlines()
    said("WRONG" if dirty else "right", "something isn't committed" if dirty else "everything is committed", dirty)
if not re.match(r"slice-\d", branch):
    said("say", f"it isn't on a slice's branch by name: {branch}")

changed = [f for f in git("diff", "-z", "--name-only", base, head).split("\0") if f]
kept = [f for f in git("diff", "-z", "--name-only", "--diff-filter=d", base, head).split("\0") if f]

# 1b. Where the faults were planted: devalbo, 2026-12-28, "yes" to cl-rp1's ask 51, a clean-up's in a throwaway copy, before its hand-off
if args.planted_from is None:
    said("say", "which commit your faults were planted from, in a throwaway copy: give it as `--planted-from <hash>`, or say that none were planted and why")
else:
    planted = git("rev-parse", "--verify", f"{args.planted_from}^{{commit}}").strip()
    if subprocess.run(["git", "merge-base", "--is-ancestor", planted, head]).returncode != 0:
        said("WRONG", f"the faults were planted from {planted[:8]}, which isn't in this head")
    else:
        since_planted = [
            f for f in git("diff", "-z", "--name-only", planted, head).split("\0")
            if f in changed and re.match(r"packages/[^/]+/(src|bin)/", f) and no_imports(text_at(planted, f)) != no_imports(text_at(head, f))
        ]
        said(
            "say" if since_planted else "right",
            f"faults were planted from {planted[:8]}, and source this branch changes has changed since: it's for the reviewer to read" if since_planted
            else f"faults were planted from {planted[:8]}, and no source has changed since but imports",
            since_planted,
        )

# 2. What a hand-off runs, by the shared record: `pnpm quick` at this head, or a whole `pnpm check`. devalbo, 2026-12-29: "yes, tell
# all four clankers", of the shorter list
ASKED = "is anyone else's work lost if this is broken, before the landing's check finds it? If so a whole `pnpm check` comes first; if not, say so, with what ran of the shorter list and what it came to"
passed = None
try:
    db = sqlite3.connect(f"file:{os.path.expanduser('~/.dalbo/machine/shared.sqlite')}?mode=ro", uri=True, timeout=5)
    runs = db.execute(
        'select "commit", command, who, endedAt, uncommitted from check_runs where command in (\'check\', \'check:all\') '
        "and exitCode = 0 order by endedAt desc"
    ).fetchall()
except sqlite3.Error as error:
    runs = None
    said("say", f"the shared record couldn't be read ({error}): say yourself where `pnpm check` passed")
if runs is not None:
    since = set(git("rev-list", f"{base}..{head}").split())
    on_branch = [r for r in runs if r[0] in since]
    whole = [r for r in on_branch if r[4] == 0]
    passed = next((r for r in whole if r[0] == head), None) or next(iter(whole), None)
    if on_branch and on_branch[0][4] != 0:
        r = on_branch[0]
        said("say", f"the last that passed was at {r[0][:8]} with {r[4]} files not committed: say what they were, since it's no pass of that commit alone")
    quick = db.execute(
        "select endedAt, who from check_runs where command = 'quick' and exitCode = 0 and uncommitted = 0 and \"commit\" = ? order by endedAt desc",
        (head,),
    ).fetchone()
    if passed is None or passed[0] != head:
        if quick:
            said("right", f"`pnpm quick` passed on this head, {quick[0][:16]}, by {quick[1]}")
        else:
            said("WRONG", "neither `pnpm quick` nor a whole `pnpm check` has passed on this head with everything committed")
    if passed is None:
        said("say", f"no whole `pnpm check` has passed on this branch: {ASKED}")
    elif passed[0] == head:
        said("right", f"`pnpm check` passed on this head, {passed[3][:16]}, by {passed[2]}")
    else:
        moved = [f for f in git("diff", "-z", "--name-only", passed[0], head).split("\0") if f]
        code = [f for f in moved if not f.endswith(".md")]
        if code:
            said("say", f"a whole `pnpm check` last passed at {passed[0][:8]}, and code has changed since: {ASKED}", code)
        else:
            said("say", f"`pnpm check` passed at {passed[0][:8]}, and only docs have changed since: run `static-checks.sh` on this head", moved)

# 2b. The runs `quick` doesn't make, that slice-040b's hand-off missed (cl-vk7/1015, 1017): the integration tests of each package that
# leans on one whose source changed, by way of others too, and `dead-code` where a file is new
sources = {m.group(1) for f in changed if (m := re.match(r"packages/([^/]+)/(?:src|bin)/", f))}
if sources:
    tree = git("ls-tree", "-r", "-z", "--name-only", head, "--", "packages").split("\0")
    folders = sorted({f.split("/")[1] for f in tree if re.match(r"packages/[^/]+/package\.json$", f)})
    fetch(head, [f"packages/{p}/package.json" for p in folders])
    about = {p: json_at(head, f"packages/{p}/package.json") for p in folders}
    folder_of = {about[p]["name"]: p for p in folders}
    leans = {p: {folder_of[n] for k in ("dependencies", "devDependencies") for n in about[p].get(k, {}) if n in folder_of} for p in folders}
    reached = set(sources)
    while more := {p for p in folders if p not in reached and leans[p] & reached}:
        reached |= more
    tested = sorted(p for p in reached if any(f.startswith(f"packages/{p}/tests/integration/") for f in tree))
    if tested:
        said("say", "the source of these changed: " + ", ".join(sorted(sources)) + ". Integration tests that can meet it: say which ran, and why any didn't", tested)
if any(re.search(r"\.(ts|mjs)$", f) for f in git("diff", "-z", "--name-only", "--diff-filter=AR", base, head).split("\0")):
    said("say", "a file of code is new or moved: run `pnpm dead-code`, and say that it names nothing of yours")

# 3. Plain types: a listed file that's edited comes down to none, but where only its imports changed
fetch(base, changed)
fetch(head, changed)


def types_at(commit):
    # rows since slice-047d; `files` in a commit from before it
    listed = json_at(commit, "naked-types.approved.json") or {}
    return {r["file"]: r["most"] for r in listed["rows"]} if "rows" in listed else listed.get("files", {})


types_now, types_then = types_at(head), types_at(base)
left = [(types_now[f], f) for f in kept if types_now.get(f, 0) > 0]
imports_only = [one for one in left if text_at(base, one[1]) is not None and no_imports(text_at(base, one[1])) == no_imports(text_at(head, one[1]))]
cleaned = [one for one in left if one not in imports_only]
if cleaned:
    said("WRONG", "listed files you edited still have plain types", [f"{n:4}  {f}" for n, f in sorted(cleaned, reverse=True)])
else:
    said("right", "no listed file you edited has a plain type left")
if imports_only:
    said("say", f"{len(imports_only)} listed files have plain types left, and only their imports changed, which is allowed in a commit of its own")
    # Whether they went in commits of their own (cl-rv1's note on slice-031i, through cl-rp1/983). A commit is one by itself where every file of code in it
    # changed its import lines alone; one that also moves files, or that `pnpm codemod` made, is for whoever reads this to know.
    wanted, beside = {f for _, f in imports_only}, {}
    for block in git("log", "--no-merges", "--format=%x00%H %s", "--name-only", f"{base}..{head}").split("\0")[1:]:
        lines = [one for one in block.split("\n") if one]
        commit, subject = lines[0].split(" ", 1)
        code = [f for f in lines[1:] if f.endswith((".ts", ".tsx", ".mts"))]
        if not wanted & set(code):
            continue
        others_in_it = []
        for f in code:
            then, now = text_at(f"{commit}^", f), text_at(commit, f)
            if then is None or now is None or no_imports(then) != no_imports(now):
                others_in_it.append(f)
        if others_in_it:
            beside[f"{commit[:9]} {subject}"] = (len(wanted & set(code)), len(others_in_it))
    if beside:
        said("say", "commits that change a listed file's imports, and other code beside them", [f"{k}: {n} listed, {m} files with more than imports" for k, (n, m) in beside.items()])
    else:
        said("right", "each of those went in commits with nothing but import lines")

# 4. The lists of what's allowed: none rises
rises = [f"naked-types: {f}: {types_then.get(f, 0)} to {n}" for f, n in types_now.items() if n > types_then.get(f, 0)]


def rows_of(commit, file):
    found = {}
    for where in ("rows", "forLater"):
        for row in (json_at(commit, file) or {}).get(where, []):
            words = [str(v) for k, v in row.items() if k not in ("most", "approvedBy", "approved", "why", "for")]
            found[f"{where}: {' '.join(words)}"] = row.get("most", 0)
    return found


for file in ("code-smells.approved.json", "lint-counts.approved.json"):
    then, now = rows_of(base, file), rows_of(head, file)
    rises += [f"{file.split('.')[0]}: {k}: {then.get(k, 0)} to {n}" for k, n in now.items() if n > then.get(k, 0)]
if rises:
    said("say", "a list's count rises: each needs devalbo's words, quoted in the plan. A row raised by the same change on `main` isn't told apart", rises)
else:
    said("right", "no count rises in `naked-types`, `code-smells` or `lint-counts`")
others = [
    f for f in changed
    if f.endswith(".approved.json") and "/fixtures/" not in f
    and f not in ("naked-types.approved.json", "code-smells.approved.json", "lint-counts.approved.json")
]
if others:
    said("say", "another approved list is changed: what's added or raised is devalbo's to approve", others)

# 5. Libraries
bumps = []
for file in [f for f in changed if f.endswith("package.json") and "/fixtures/" not in f]:
    then, now = json_at(base, file) or {}, json_at(head, file) or {}
    for part in ("dependencies", "devDependencies", "peerDependencies", "optionalDependencies"):
        a, b = then.get(part, {}), now.get(part, {})
        bumps += [f"{file}: {n} {a.get(n, 'not there')} to {b.get(n, 'taken out')}" for n in sorted(set(a) | set(b)) if a.get(n) != b.get(n)]
if bumps:
    said("say", "libraries change: devalbo's word for each new one, and a yes from a reviewer who isn't its builder", bumps)
else:
    said("right", "no library is added, taken out or changed")

# 6. The stores' shape
shape = [
    f for f in changed
    if re.match(r"packages/(store-[a-z]+|facts)/", f) and "/tests/" not in f and re.search(r"/(drizzle|migrations?)/|/schema\.ts$", f)
    and no_imports(text_at(base, f)) != no_imports(text_at(head, f))
]
if shape:
    said("say", "these may change what the stores keep: say whether there's a migration, which is held for its group", shape)

# 7. Tests taken out, by title
TITLE = re.compile(r"""(?:\b(?:it|test|describe)(?:\.[\w.]+)?\(\s*(['"`])(?P<t>(?:\\.|(?!\1).)*)\1|^\s*Scenario(?: Outline)?:\s*(?P<s>.+?)\s*$)""", re.M)


def titles(commit, files):
    found = {}
    for file in files:
        for m in TITLE.finditer(text_at(commit, file) or ""):
            title = m.group("t") or m.group("s")
            found[title] = found.get(title, 0) + 1
    return found


tests = [f for f in changed if re.search(r"\.(test\.ts|feature)$", f)]
moved_from = git("diff", "-z", "--no-renames", "--name-only", base, head).split("\0")
tests = sorted(set(tests) | {f for f in moved_from if re.search(r"\.(test\.ts|feature)$", f)})
before, after = titles(base, tests), titles(head, tests)
gone = [f"{t[:150]}" + (f" ({n} to {after.get(t, 0)})" if after.get(t) else "") for t, n in before.items() if after.get(t, 0) < n]
if gone:
    said("say", f"{len(gone)} titles of tests or groups are gone, renamed or fewer: name each that was taken out, and why", gone)
else:
    said("right", f"no test's title is gone, in {len(tests)} test files changed")

# 8. The plan's record
plans = [p for p in (f"docs/dalbo/plans/{branch}.md",) if text_at(head, p)]
if not plans:
    plans = [f for f in kept if re.match(r"docs/dalbo/plans/slice-[^/]+\.md$", f)]
    plans = plans if len(plans) == 1 else []  # with more than one, whose it is would be a guess
if not plans:
    said("say", "no plan was found by the branch's name: look yourself that its boxes are ticked and its record written")
else:
    plan = text_at(head, plans[0])
    parts = dict(re.findall(r"^## (.+?)\n(.*?)(?=^## |\Z)", plan, re.M | re.S))
    open_boxes = [line.strip()[:150] for line in parts.get("Done when", "").splitlines() if re.match(r"\s*- \[ \]", line)]
    said("WRONG" if open_boxes else "right", "boxes of Done when aren't ticked" if open_boxes else "every box of Done when is ticked", open_boxes)
    rows = [line for line in parts.get("Verification record", "").splitlines() if line.startswith("|")]
    said("right" if len(rows) > 2 else "WRONG", "the Verification record has its rows" if len(rows) > 2 else "the Verification record is empty")
    for name in ("Timings", "What went differently from the plan, and why"):
        body = parts.get(name, "").strip()
        said("right" if body else "WRONG", f"{name}: {'written' if body else 'nothing is written, and nothing different is said by saying so'}")

# 8b. Whoever hands it off has begun their retro notes (slice-057f's retro, 2026-12-31; devalbo, 2026-12-29T18:38:55.032Z)
who = os.environ.get("DALBO_AUTHOR", "")
names = git("for-each-ref", "--points-at", head, "--format=%(refname:short)", "refs/heads").split() + [args.head, git("rev-parse", "--abbrev-ref", "HEAD").strip()]
slices = list(dict.fromkeys(m.group(0) for name in names for m in [re.match(r"slice-\d+[a-z]?\d*[a-z]?\d*", name)] if m))
if not who or len(slices) != 1:
    said("say", "whether your retro notes are begun couldn't be looked at: " + ("DALBO_AUTHOR isn't set" if not who else "the branch names no one slice"))
else:
    notes = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "slices", slices[0], "retro-notes", f"by-{who}.md")
    begun = os.path.exists(notes) and os.path.getsize(notes) > 0
    said("right" if begun else "WRONG", f"your retro notes on {slices[0]} are {'begun' if begun else 'not begun'}: slices/{slices[0]}/retro-notes/by-{who}.md")

# 9. Beside `main`
behind = int(git("rev-list", "--count", f"{head}..{main}").strip())
tried = subprocess.run(["git", "merge-tree", "--write-tree", "--name-only", "--no-messages", main, head], capture_output=True, text=True)
clashes = tried.stdout.splitlines()[1:] if tried.returncode == 1 else []
if tried.returncode > 1:
    said("say", f"whether it clashes with `{args.main}` couldn't be tried: {tried.stderr.strip()[:200]}")
elif clashes:
    said("say", f"it's {behind} commits behind `{args.main}` and clashes in {len(clashes)} files: cl-ops1 says when to merge it in", clashes)
else:
    said("right", f"it doesn't clash with `{args.main}`, which is {behind} commits on")

print(
    """
Only you can say these, so say each in the hand-off:
  - each planted fault failed, and for a new check two kinds more: what switches off a thing it leans on, and another way of writing it
  - the tests the plan names were run, by name
  - the docs went in with the code: the catalog, the README, the features, the changelog's words
  - each file, function or block split for its size, and each approval, in devalbo's words, with where they are
  - what your code came to rest on, of a library, a tool or the computer, that the plan hadn't: a row each for "What it rests on", in the source's own words
  - what to look at hardest, and who's asked for what
"""
)
print(f"{wrong} to put right" if wrong else "nothing is wrong that it can see")
sys.exit(1 if wrong else 0)
