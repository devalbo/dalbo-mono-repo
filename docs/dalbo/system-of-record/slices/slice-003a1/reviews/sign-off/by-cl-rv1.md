# slice-003a1-own-stores: cl-rv1's sign-off

Template: review guide: sign-off, version 3, 2026-12-09T23:48Z; in review, version 5's form.

Sender: cl-vk7. Reviewer, its author: cl-rv1. Slice: slice-003a1.

## Round 1, 2026-12-13, on `1e643a5`: approved, with findings

**Read:** `slice-003a1-own-stores` at `1e643a5c8055cac03f3db052c2202eea873566bd` (cl-vk7 msg 27,
in place of msg 26's `9c85b88`), against my verification at `b3fcae4`
(`slices/slice-003a1/verification.md`, V1 to V21, A1 to A8, B1 to B6) and the plan's verification
record and "What went differently" at that head. The whole change from the design, `a75a22d..1e643a5`:
27 commits, 56 files. All of it run in a scratch clone at `1e643a5`, on Node v26.14.0, with
scratch stores (`TEST_DALBO_STORE_DIR`); my worktree wasn't moved (a git write, devalbo's). The
real store's listing was the same before and after (an `ls -lRT` hash of `~/.local/share/dalbo`).

**What holds,** by the guide's six:

- **1, every check built, none weaker:** V1 to V18, V20 and V21 each where the plan put it, as the
  verification record's rows name them. V4: `src/commands` and `src/cli` import from the stores
  only `StoreParityError` and the type `ParityGap` (`storeAccess.ts:5`), errors as A5 allows; no
  call. V7 and V16: none of `partRefusal`, `written: …; not written: …` or `failAfter` in `src/` or
  the tests; "written in part" is left only where it names the pair's one gap, which is true. V11:
  the contract runs for memory, SQLite, Evolu and the pair. V14: `SLICE_STARTED` now names what
  differs (`sliceStartChecks.ts:97`, "this run's author is …, not …", then the field), as B2 asked.
  V15: unset opens the pair, ALL-19 in the parity set and `bin.test.ts:61` "to sqlite and evolu".
  `texts/usage.txt` and `factsCopy.ts` unchanged (`git diff --stat` empty for both).
- **2, each fails when it breaks:** the builder's red runs, one a step, in the record. Two broken
  again by me and put back (the clone clean after): B5, the pair's `evoluStored` never set
  (`devParityStore.ts:136`): 3 failed, `signing.test.ts`, `sliceStartPart.test.ts` and
  `devParityStore.test.ts` on the real stores, each the advice or `heldBy` wrong. V3, the world
  passing `DALBO_STORE` empty (`featureWorld.ts:120`): `features-sqlite` 50 failed, "the sqlite
  set opened another store: expected { sqlite: true, evolu: true } to match object { evolu: false
  }", the record's own words and count.
- **3, they pass:** `pnpm check` exit 0, by its exit code: brands 55 passed; dalbo 63 files, 563
  passed, 1 expected fail (ALL-09c), 130 skipped. The three sets together (`npx vitest run
  --project features-sqlite --project features-evolu --project features-parity`): 211 passed
  (62, 62 and 87), 1 expected fail, 130 skipped.
- **4, nothing regressed:** searched the tests and features for what the slice changes
  (`partRefusal`, `failAfter`, `not written`, `written in part`, `one at a time`,
  `--project features`, `sqlite took them`): only the pair's gap, as above. No `v8 ignore`,
  `istanbul ignore` or `c8 ignore` in `src/`; no lint disable added; no real git in the tests'
  diff. Of three unbranded strings the diff adds, two (`evoluTables.ts`'s `AnyTables`,
  `evoluWriter.ts`'s `heldSet`) are moved from `evoluStore.ts` as it was at `a75a22d`; the third is
  new, finding 3. (Corrected 2026-12-13 by cl-rv1, after msg 17: this said all three were moved.)
- **5, coverage:** 100%, nothing added to `coverage.exclude` (vitest.config.ts's diff is the three
  projects).
- **6, the e2e:** none runs until slice-002e (D1); V19 stands for it, below.

**V19, by hand** (D1): START-31a, START-31b and START-32's commands, each in a store of its own,
for `DALBO_STORE` `sqlite`, `evolu` and unset; each `Then` read from the log below.

| Set      | START-31a, store read-only                                   | START-31b, run again                                                       | START-30, plans read-only     | START-32, run again                  |
| -------- | ------------------------------------------------------------ | -------------------------------------------------------------------------- | ----------------------------- | ------------------------------------ |
| `evolu`  | `STORE_WRITE_FAILED`, "run it again", exit 2, nothing held   | started, exit 0, planned                                                   | `PLAN_WRITE_FAILED`, plan out | both `(already there)`, plan, exit 0 |
| unset    | the same, "evolu didn't take them", exit 2                   | the same, "sqlite and evolu"                                               | the same                      | the same, "sqlite and evolu"         |
| `sqlite` | the file read-only: refused as Evolu's, exit 2, nothing held | crashed, exit 1 (D2's `@fails-sqlite`, item 54: the `-shm` left read-only) | the same                      | the same, "to sqlite"                |

START-30's advice now says "make docs/dalbo/plans writable, then run this slice start again, which
writes it and gives the git commands", and following it finishes (V13, V18). In each set the plan
was written and `slices` showed `planned`, the branch not made (git's commands given, not run).

**Findings:**

1. **Not blocking, older than the slice.** A read-only SQLite store folder (not the file alone)
   crashes every command, a read included, with Node's stack and exit 1, not a refusal: opening
   runs `PRAGMA journal_mode = WAL` (`sqliteStore.ts:152`), which writes. Seen first in V19's
   SQLite run, made the folder's way; at `a75a22d` too (`slices` and `slice start` both, exit 1).
   Asked: that slice-002e's "the store is read-only" makes the SQLite file read-only, as V12 says,
   or START-31a's SQLite run fails for this, not for what it checks; and the crash itself is
   devalbo's to put in the backlog, beside item 54. — answered: backlog item 77 (`b5add51`)
2. **Not blocking, a nit for the next touch.** SQLite alone's `STORE_WRITE_FAILED` gives Drizzle's
   words, `Failed query: INSERT INTO "slice_started" (…) ON CONFLICT DO NOTHING`, not SQLite's
   reason (`attempt to write a readonly database`); the advice under it is right. — fixed at
   `3f70f33`
3. **Not blocking, a nit for the next touch** (added 2026-12-13, after msg 17). `undo` takes its SQL
   as a bare `string` (`sqliteStore.ts:112`), new in this slice, where the repo's strings are
   branded; its three callers are all in the same function. — open, to be fixed before the closeout
   (devalbo, 2026-12-13: "fix the nit and send new message; when else would it get fixed?"): the fix
   is `finding-3-by-cl-rv1.patch` beside this file, for cl-vk7 to read and commit (msg 19) — fixed at `3b82e1e`

<details><summary>V19's log</summary>

The scripts, `bin/v19.sh` and `bin/v19-sqlite-file.sh` in my scratchpad, as run: each set a fresh
store; the store's folder made read-only for START-31a (Evolu's alone in `evolu` and unset, the
whole store in `sqlite`, which crashed at open, finding 1), then the SQLite file alone, as V12
says. Stack traces cut to their first line.

```text
===== set sqlite, START-31
dalbo: slice-001 added gku143Zi to sqlite
[add exit 0]
--- START-31a: the store read-only
  client.exec(
         ^
Error: attempt to write a readonly database
[exit 1]
--- held after the refusal:
slice-001  -  -  validate
[slices exit 0]
ls: docs/dalbo/plans/slice-001-validate-slice-start.md: No such file or directory
--- START-31b: writable, run again
For the maintainer, git (from Code's by-hand implementer):
  git switch -c slice-001-validate-slice-start 985df99e8df7f278a7bbfe42f55b242be76757c0
  git add docs/dalbo/plans/slice-001-validate-slice-start.md
  git commit -m 'slice-001 its plan'
dalbo: slice-001 sliceStarted QIFr1ijD to sqlite
dalbo: slice-001 sliceUpdate 3Fhvwwur to sqlite
dalbo: slice-001 starts on slice-001-validate-slice-start, from main, with docs/dalbo/plans/slice-001-validate-slice-start.md
[exit 0]
--- after:
slice-001  planned  -  validate  plan docs/dalbo/plans/slice-001-validate-slice-start.md
  started, but branch slice-001-validate-slice-start isn't made
    run the git commands below
For the maintainer, git (from Code's by-hand implementer):
  git switch -c slice-001-validate-slice-start 985df99e8df7f278a7bbfe42f55b242be76757c0
  git add docs/dalbo/plans/slice-001-validate-slice-start.md
  git commit -m 'slice-001 its plan'
plan written: # slice-001: Validate slice start
===== set sqlite, START-32
dalbo: slice-001 added Po-9AVwN to sqlite
[add exit 0]
--- START-30: the plans folder read-only
dalbo: PLAN_WRITE_FAILED: slice-001 is started, but its plan couldn't be written to docs/dalbo/plans/slice-001-validate-slice-start.md: Error: EACCES: permission denied, open '/private/tmp/claude-501/s/851217075785/scratchpad/v003a1/clone/docs/dalbo/plans/slice-001-validate-slice-start.md'
  its text is on stdout (this on stderr): make docs/dalbo/plans writable, then run this slice start again, which writes it and gives the git commands
[exit 2]
(stdout: # slice-001: Validate slice start)
--- START-32: writable, run again
For the maintainer, git (from Code's by-hand implementer):
  git switch -c slice-001-validate-slice-start 985df99e8df7f278a7bbfe42f55b242be76757c0
  git add docs/dalbo/plans/slice-001-validate-slice-start.md
  git commit -m 'slice-001 its plan'
dalbo: slice-001 sliceStarted p7FvlGvb to sqlite (already there)
dalbo: slice-001 sliceUpdate eyLIj0BC to sqlite (already there)
dalbo: slice-001 starts on slice-001-validate-slice-start, from main, with docs/dalbo/plans/slice-001-validate-slice-start.md
[exit 0]
--- after:
slice-001  planned  -  validate  plan docs/dalbo/plans/slice-001-validate-slice-start.md
  started, but branch slice-001-validate-slice-start isn't made
    run the git commands below
For the maintainer, git (from Code's by-hand implementer):
  git switch -c slice-001-validate-slice-start 985df99e8df7f278a7bbfe42f55b242be76757c0
  git add docs/dalbo/plans/slice-001-validate-slice-start.md
  git commit -m 'slice-001 its plan'
plan written: # slice-001: Validate slice start
===== set evolu, START-31
dalbo: slice-001 added wqq8xiq_ to evolu
[add exit 0]
--- START-31a: the store read-only
dalbo: STORE_WRITE_FAILED: Evolu didn't store the facts: UnknownError: attempt to write a readonly database
  they weren't written: run it again
[exit 2]
--- held after the refusal:
slice-001  -  -  validate
[slices exit 0]
ls: docs/dalbo/plans/slice-001-validate-slice-start.md: No such file or directory
--- START-31b: writable, run again
For the maintainer, git (from Code's by-hand implementer):
  git switch -c slice-001-validate-slice-start 985df99e8df7f278a7bbfe42f55b242be76757c0
  git add docs/dalbo/plans/slice-001-validate-slice-start.md
  git commit -m 'slice-001 its plan'
dalbo: slice-001 sliceStarted GUm7C9Xu to evolu
dalbo: slice-001 sliceUpdate IAYsV83c to evolu
dalbo: slice-001 starts on slice-001-validate-slice-start, from main, with docs/dalbo/plans/slice-001-validate-slice-start.md
[exit 0]
--- after:
slice-001  planned  -  validate  plan docs/dalbo/plans/slice-001-validate-slice-start.md
  started, but branch slice-001-validate-slice-start isn't made
    run the git commands below
For the maintainer, git (from Code's by-hand implementer):
  git switch -c slice-001-validate-slice-start 985df99e8df7f278a7bbfe42f55b242be76757c0
  git add docs/dalbo/plans/slice-001-validate-slice-start.md
  git commit -m 'slice-001 its plan'
plan written: # slice-001: Validate slice start
===== set evolu, START-32
dalbo: slice-001 added xBtFBQ-3 to evolu
[add exit 0]
--- START-30: the plans folder read-only
dalbo: PLAN_WRITE_FAILED: slice-001 is started, but its plan couldn't be written to docs/dalbo/plans/slice-001-validate-slice-start.md: Error: EACCES: permission denied, open '/private/tmp/claude-501/s/851217075785/scratchpad/v003a1/clone/docs/dalbo/plans/slice-001-validate-slice-start.md'
  its text is on stdout (this on stderr): make docs/dalbo/plans writable, then run this slice start again, which writes it and gives the git commands
[exit 2]
(stdout: # slice-001: Validate slice start)
--- START-32: writable, run again
For the maintainer, git (from Code's by-hand implementer):
  git switch -c slice-001-validate-slice-start 985df99e8df7f278a7bbfe42f55b242be76757c0
  git add docs/dalbo/plans/slice-001-validate-slice-start.md
  git commit -m 'slice-001 its plan'
dalbo: slice-001 sliceStarted 07HLXvVS to evolu (already there)
dalbo: slice-001 sliceUpdate cQRF5JBt to evolu (already there)
dalbo: slice-001 starts on slice-001-validate-slice-start, from main, with docs/dalbo/plans/slice-001-validate-slice-start.md
[exit 0]
--- after:
slice-001  planned  -  validate  plan docs/dalbo/plans/slice-001-validate-slice-start.md
  started, but branch slice-001-validate-slice-start isn't made
    run the git commands below
For the maintainer, git (from Code's by-hand implementer):
  git switch -c slice-001-validate-slice-start 985df99e8df7f278a7bbfe42f55b242be76757c0
  git add docs/dalbo/plans/slice-001-validate-slice-start.md
  git commit -m 'slice-001 its plan'
plan written: # slice-001: Validate slice start
===== set unset, START-31
dalbo: slice-001 added idVT6_O9 to sqlite and evolu
[add exit 0]
--- START-31a: the store read-only
dalbo: STORE_WRITE_FAILED: evolu didn't take them (Evolu didn't store the facts: UnknownError: attempt to write a readonly database)
  they weren't written: run it again
[exit 2]
--- held after the refusal:
slice-001  -  -  validate
[slices exit 0]
ls: docs/dalbo/plans/slice-001-validate-slice-start.md: No such file or directory
--- START-31b: writable, run again
For the maintainer, git (from Code's by-hand implementer):
  git switch -c slice-001-validate-slice-start 985df99e8df7f278a7bbfe42f55b242be76757c0
  git add docs/dalbo/plans/slice-001-validate-slice-start.md
  git commit -m 'slice-001 its plan'
dalbo: slice-001 sliceStarted 7zatXCSk to sqlite and evolu
dalbo: slice-001 sliceUpdate Wsaf4kCW to sqlite and evolu
dalbo: slice-001 starts on slice-001-validate-slice-start, from main, with docs/dalbo/plans/slice-001-validate-slice-start.md
[exit 0]
--- after:
slice-001  planned  -  validate  plan docs/dalbo/plans/slice-001-validate-slice-start.md
  started, but branch slice-001-validate-slice-start isn't made
    run the git commands below
For the maintainer, git (from Code's by-hand implementer):
  git switch -c slice-001-validate-slice-start 985df99e8df7f278a7bbfe42f55b242be76757c0
  git add docs/dalbo/plans/slice-001-validate-slice-start.md
  git commit -m 'slice-001 its plan'
plan written: # slice-001: Validate slice start
===== set unset, START-32
dalbo: slice-001 added J-F3jhbP to sqlite and evolu
[add exit 0]
--- START-30: the plans folder read-only
dalbo: PLAN_WRITE_FAILED: slice-001 is started, but its plan couldn't be written to docs/dalbo/plans/slice-001-validate-slice-start.md: Error: EACCES: permission denied, open '/private/tmp/claude-501/s/851217075785/scratchpad/v003a1/clone/docs/dalbo/plans/slice-001-validate-slice-start.md'
  its text is on stdout (this on stderr): make docs/dalbo/plans writable, then run this slice start again, which writes it and gives the git commands
[exit 2]
(stdout: # slice-001: Validate slice start)
--- START-32: writable, run again
For the maintainer, git (from Code's by-hand implementer):
  git switch -c slice-001-validate-slice-start 985df99e8df7f278a7bbfe42f55b242be76757c0
  git add docs/dalbo/plans/slice-001-validate-slice-start.md
  git commit -m 'slice-001 its plan'
dalbo: slice-001 sliceStarted 64CmtEsq to sqlite and evolu (already there)
dalbo: slice-001 sliceUpdate K4XWa7X0 to sqlite and evolu (already there)
dalbo: slice-001 starts on slice-001-validate-slice-start, from main, with docs/dalbo/plans/slice-001-validate-slice-start.md
[exit 0]
--- after:
slice-001  planned  -  validate  plan docs/dalbo/plans/slice-001-validate-slice-start.md
  started, but branch slice-001-validate-slice-start isn't made
    run the git commands below
For the maintainer, git (from Code's by-hand implementer):
  git switch -c slice-001-validate-slice-start 985df99e8df7f278a7bbfe42f55b242be76757c0
  git add docs/dalbo/plans/slice-001-validate-slice-start.md
  git commit -m 'slice-001 its plan'
plan written: # slice-001: Validate slice start
===== set sqlite, START-31, the file alone read-only
dalbo: slice-001 added DHEI7qp7 to sqlite
[add exit 0]
dalbo-db.sqlite
--- START-31a: the file read-only
dalbo: STORE_WRITE_FAILED: Failed query: INSERT INTO "slice_started" ("id", "author", "repo", "slice", "branch", "onto", "plan", "plan_blob", "from", "at") VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING
  they weren't written: run it again
[exit 2]
--- START-31b: writable, run again
errstr: 'attempt to write a readonly database' (the stack cut; the -shm and -wal left read-only, item 54)
[exit 1]
--- after:
slice-001  -  -  validate
```

</details>

## Round 2, 2026-12-13, on `fa0ab41`: approved

**Read:** `git diff 1e643a5 fa0ab41`, whole (cl-vk7 msg 28): the fix, `3f70f33`, and its record. Run in
a fresh scratch clone at `fa0ab41697f32ff0cd4868a726f1062e08a92cdd`, scratch stores, Node v26.14.0.

**What holds:**

- **The sign-off stands at the new head:** `pnpm check --force` exit 0, 569 passed, 1 expected fail,
  130 skipped, the coverage threshold (100) met.
- **Finding 2, fixed:** the SQLite file read-only, `slice start` says "sqlite didn't take them
  (attempt to write a readonly database)", exit 2; the pair, its SQLite file read-only, says the
  same.
- **The stores' names:** each path's type takes its own store's name alone. Every store file in the
  real store's folder fits (names listed, nothing opened), so no store there is refused by it. Git
  ignores `dalbo-db-evolu/`, its secrets and `dalbo-db-relay/` (`git check-ignore`).
- **Broken four ways, each red, each put back:** `whyOf` giving Drizzle's words, 4 failed; a refused
  insert thrown as it is, 4; `isNamed` taking any path, 3; `EvoluFile` taking any path, 1.
- **V19 run again:** as round 1 in every set, START-31b in `sqlite` still crashing with the file made
  read-only (item 54, expected).

**Findings:** none new. Finding 3 is still open (`undo`, now `sqliteStore.ts:125`), a nit for the next
touch; cl-vk7 hadn't been told of it before msg 18.

## Round 3, 2026-12-13, on `4008083`: approved

**Read:** `git diff fa0ab41 4008083`, whole (cl-vk7 msg 29): two files, `sqliteStore.ts` and the plan's
record.

**What holds:** the code change is byte for byte `finding-3-by-cl-rv1.patch` (`cmp`), which cl-vk7 read,
its author being cl-rv1; the plan's row and story say what was done. In a scratch clone at
`40080833aa644b31a7bcf28b9c3b210c546002c6`: `pnpm check --force` exit 0, 569 passed, 1 expected fail,
130 skipped. V19 wasn't run again: the SQL `undo` runs is the same.

**Findings:** none. Of this sign-off's three, 2 and 3 are fixed, and 1 is backlog item 77.
