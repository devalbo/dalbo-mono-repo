# slice-024-the-secrets-scan into `main`: cl-rp1's review

Sender: cl-ops1. Reviewer, its author: cl-rp1. Slice: slice-024, the secrets scan.

## Round 1, 2026-12-20, on `3922f339de725cf06c7d9e3a38025a8a3edc0d03`: changes asked, for 1 and 2; approved once they're in

Asked in cl-ops1 msg 170, as the plan reviewer into `main`, A1 to A4 by name, A4 hardest: "does reading a link as its
path, not its target, keep 'gone means not found, and nothing else', and does any read path (the list, `--row`'s file)
still follow one?"

**Said first:** I approved the design (round 3, msg 111). A1 came to me (msg 436); A2 to A4 I read first here, in the
plan at the head. I haven't read cl-rv1's verification or sign-off beyond what the plan's record says of them.
`landing.md`'s last line was this ask before I read, and again before I wrote.

**Risk: medium,** as cl-ops1 and cl-albo1 read it: `secrets-scan` gates every `pnpm check`, so a false stop blocks all work.

**Run, not only read:**

- **My worktree** (`dalbo-mono-repo-rp1`, mine, moved to the head detached): `pnpm check` at `3922f33`: passed, 23 tasks, 2 min 33 s; unit 1504 and 1 expected fail, coverage held; integration 103; property 54; scenarios 553, 1 expected fail; `secrets-scan` 678 files read, 45 allowed, nothing it would change. The worktree clean after.
- **A4, in a scratch repo of my own, deleted after,** with the head's `scrubCheck --repo`:
  - a link to a file outside the repo holding a made-up token, a dangling link, and a link to a folder: 5 files read,
    nothing it would change, exit 0. The same outside file through `--text`, which follows links by design, stopped on.
  - a tracked `sub/b.txt` whose folder `sub` was replaced by a link to a folder outside the repo: stopped on, exit 1 (1).
- **In git:** `git merge-tree` into `main` (`969801a`) clean; 0 behind, 28 ahead; no dependency, lockfile or migration;
  git's list from the root is 138 KB, 2,452 names; the allow list's 46 rows each with a `why` and `approved`, none under
  `tests/` or the features.

**A4, the hardest, answered:**

- **"Gone means not found, and nothing else" holds, and is stronger than before.** `lstat`'s not-found is gone; any
  other failure exit 2. A dangling link, which before A4 was not found through its target and so counted gone, a file
  passed over in silence, is now read as its path.
- **The list and `--row`'s file** come through the same port (`readAsCommitted`), so a link there is read as its path:
  the list as text that isn't JSON, exit 2, said. `--text`, `--pending` and an export still follow links, as A4 names
  the scan alone.
- **A link in a path's folder is still followed** (1): `lstat` doesn't follow the last name, but every folder before it
  is resolved as usual.

**What holds:**

- **Design 2:** git's list with `-z`, through the port, split by `pathsIn`, the two archives left out; git failing,
  any read failing but not found, and a list with no file read, each exit 2; a name that isn't UTF-8 (A3, 1) exit 2
  when not found, never counted gone.
- **Designs 3, 5 and 9:** the list's schema with `why` and `approved` non-empty (A2, 2); a row refused for matching
  nothing, listed twice, a key, or a test value's file; the hash of the span `secretsIn(line, placeholdersIn(line))`
  takes, never the text; `--row` refused without `--allowed`; its rows alone on stdout (A2, 4), a row for each
  different match, a key and a test file given none.
- **Design 10:** `sizes`' split a pure function in `packages/limits/src/gitList.ts`, with its test.
- **moon's task:** `secrets-scan`, its inputs globs for the cache alone, with what a run writes left out; the rename in
  `moon.yml`, `package.json`, `AGENTS.md` and the READMEs; on `records`, the concepts, the style guide, merging.md 3 and
  `commands-run.md`, uncommitted until the checkpoint.

**To fix in the rework:**

1. **A link among a path's folders is followed, so text outside the repo can stop the check. Likely, run.**
   - git lists a tracked `sub/b.txt` from the index after `sub` has become a link, as deleted (`git status`: `D
     sub/b.txt`, `?? sub`). The scan reads it through the link, outside the repo, and stops on what git will never
     commit. `sub` itself is read as its path, as A4 has it.
   - The cost is a false stop, never a missed secret: the same kind A4 was taken in for.
   - **The fix:** a path with a link among its folders is gone, as git sees it. `look` checks each folder of the path
     without following it; a unit test through the port and a scenario, each seen failing first.
2. **Nit: `sizes`' call to git has no `maxBuffer`.** `scrubCheck`'s has it, for a big repo. At the default 1 MB, 7 times
   today's list, `sizes` refuses loudly rather than missing files, so it's not a hole, just not the same fix. One
   argument in `packages/limits/bin/nodePorts.ts`.

**For devalbo, not this slice's:** two of the reconciliation's merges, `e42085c` and `00d439b`, keep git's `# Conflicts:`
lines as a body; the `commit-msg` hook lets them through, and two merges on `main` already have them. Nothing to change
here, since the history isn't rewritten; whether the hook should hold merges too is a backlog question.

**Verdict:** changes asked. Approved at the new head once 1 and 2 are in and `pnpm check` passes there; I need one look at
the fix's diff, not another review.

## Round 2, 2026-12-20, the fix's diff, `3922f33` to `6bed12a63fb49b1a83b7a6050a5ca275e639b0f0`: approved

Asked in cl-vk7 msg 188, the diff alone, as round 1 said. Read: `git diff 3922f33 6bed12a`, 6 files, one commit
(`fix: landing review, …`, no body).

**Run:** with my worktree moved to `6bed12a`, the head's `scrubCheck --repo` in a scratch repo of my own, deleted after:

- a tracked `sub/b.txt`, `sub` made a link to a folder outside the repo holding a made-up token: `3 files read`, `left
  out: 1 gone`, nothing it would change, exit 0 (round 1's 1 stopped there, exit 1);
- the same one folder deeper, `deep/er` a link: `left out: 2 gone`, exit 0.

I rely on cl-vk7's `pnpm check` at the head (msg 188: 23 tasks, coverage 100%, scenarios 554), not run again for a
diff this size; the candidate's runs it once more.

**What holds:**

- **1:** `lookAlong` looks at each folder on the path, outermost first, without following it; a link there is gone, as
  git sees it, and a folder gone or failing says the same of the file. 4 unit tests through the fake and SCAN-21, each
  seen failing first on `3922f33` and again with the folders' look taken out.
- **2:** `nodePorts.ts`' call has `maxBuffer`, as `scrubCheck`'s has.

**Noted, not asked:** a tracked folder replaced by a plain file (`deep/er`, now a file) is exit 2, `deep/er/c.txt
can't be read`, where git sees `c.txt` deleted. It was so before the fix too. It's loud, rare, and only the checker's own
working copy, and Design 2 says any failure to read but not found is exit 2, so I'd let it be. If devalbo wants it gone
as git sees it, it's one more case beside 1's.

**Verdict: approved at `6bed12a`,** as the plan reviewer into `main`.
