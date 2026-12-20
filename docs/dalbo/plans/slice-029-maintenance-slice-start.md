# slice-029: maintenance: slice start's printed commit, merge bodies refused, the lifecycle page a pointer, the Node check compared whole

Branch `slice-029-maintenance-slice-start`. Built by clanker-d-albo-ops1, signing as `cl-ops1`. Reviewed by cl-rp1. Designed by cl-albo1. Decided by devalbo.

Affects: `packages/dalbo`: `adapters/git.ts` (the commit `slice start` prints), `commands/nodeVersion.ts` (the Node check); the repo's `commit-msg` hook and `.commitlintrc.json`; `docs/dalbo/slice-lifecycle.md`, `docs/dalbo/plans/TEMPLATE.md` and `AGENTS.md` on `main`.

**State: approved by devalbo, 2026-12-20: "ok for slice 29".** slice-029 (`LihpQA86`), owner cl-ops1 (`J_8sfldg`). Maintenance the
tests already cover, so no halves (planning.md, Exceptions): built by cl-ops1, reviewed by cl-rp1.

## Why this slice

Four small faults, each on the backlog, none touching what slice-012c changes (its 92 files read against these on
2026-12-20): `slice start` prints a commit message the repo's rule refuses (item 157); the `commit-msg` hook lets a
merge's body through (item 161); `docs/dalbo/slice-lifecycle.md` on `main`, which AGENTS.md sends every agent to second,
says what's been untrue since 2026-12-15 (item 165); and dalbo's Node check compares the major version alone, so a
shell below the pinned security release runs dalbo without a word (item 170).

## Interview

| When       | Asked                                                     | Answered, in their words                                      | Leads to    |
| ---------- | --------------------------------------------------------- | ------------------------------------------------------------- | ----------- |
| 2026-12-20 | A maintenance slice for items 157, 161, 165 and 170?      | "make a maintenance slice for those four"                     | This slice. |
| 2026-12-20 | 161: strip git's comment lines, or refuse a merge's body? | "Refuse any merge body"                                       | Design 2.   |
| 2026-12-20 | 165: bring the page up to date, or make it a pointer?     | "A pointer to the guide"                                      | Design 3.   |
| 2026-12-20 | 170: the Node check                                       | "Backlog item, compare whole" (slice-027's retro, proposal 4) | Design 4.   |
| 2026-12-20 | Approve it?                                               | "ok for slice 29"                                             | The State.  |
| 2026-12-20 | Split it?                                                 | One slice: four small fixes, each its own step                | The steps.  |

## Goal

`slice start` prints `git commit -m 'plan: approved'`; a merge with any body is refused by the hook, as any commit with
one is; `slice-lifecycle.md` is a short map to the guide's processes on `records`, so it can't go stale again; and dalbo
refuses a Node older than the whole version `.nvmrc` pins, saying `nvm use`.

## Done when

- [ ] **157:** `slice start` prints `git commit -m 'plan: approved'` as the branch's first commit, no slice id in it
      (AGENTS.md, a slice branch's commits). _Proof:_ the start's scenarios (`slice-start.feature`) and the unit test of
      git's printed commands, each seen failing first on `main`.
- [ ] **161:** a merge commit with a body is refused by the `commit-msg` hook, git's `# Conflicts:` lines among it, as
      any commit with a body is. _Proof:_ a test of the hook's config over a merge message with a body, and one with
      git's conflict comments kept as `--no-edit` keeps them, each refused; a merge with a subject alone, taken.
- [ ] **165:** `docs/dalbo/slice-lifecycle.md` a short map to the guide's processes on `records`, AGENTS.md's step 2 and
      `TEMPLATE.md`'s Closeout naming the guide, the plan reviewer writing the closeout and the retro (merging.md 5).
      _Proof:_ the docs review.
- [ ] **170:** dalbo refuses a Node older than the whole version `.nvmrc` pins (`26.15.1`: 26.14.0 refused, 26.15.1 and
      27.0.0 taken), `NODE_TOO_OLD` saying both versions and `nvm use`. _Proof:_ the unit tests of `nodeFits`, each case
      seen failing first.
- [ ] **The docs:** the command catalog's `slice start` entry and its printed lines; the style guide's commits section
      for 161; every place naming `slice-lifecycle.md`.
- [ ] Reviewed and approved at its head; `pnpm check` passes, coverage 100%.

## Design and contracts

1. **`slice start`'s printed commit is `plan: approved`** (item 157; AGENTS.md: "no slice id, since the branch names the
   slice"): `adapters/git.ts` prints `git commit -m 'plan: approved'` in place of `<slice> its plan`. The other two
   printed lines unchanged. A purpose subslice's start, which writes no plan, prints no commit, as now.
2. **A merge's body refused** (item 161; devalbo: "Refuse any merge body"). Today the hook passes a conflicted merge
   committed with `--no-edit`: git keeps its `# Conflicts:` lines as the message's body (its cleanup under `--no-edit`
   keeping `#` lines), while commitlint, reading the message, takes them as comments and sees no body. The fix makes
   the hook judge the message as git will keep it: a merge whose kept message has any line after its subject, a
   comment line or not, is refused, saying to commit the merge with `-m "<subject>"`. Where it's done, the builder's
   choice (commitlint's config, or a line in the hook before it), said in its record; its test runs no real git, the
   hook given a message file.
3. **`slice-lifecycle.md` a pointer** (item 165; devalbo: "A pointer to the guide"; one home for each document,
   slice-019): the page becomes a short map, each stage of a slice a line naming the guide's process on `records` that
   holds it (planning, building, merging, with their sections), and the guide the one home. AGENTS.md's step 2 names
   the guide's processes in its place; `TEMPLATE.md`'s Closeout says the plan reviewer writes the closeout and the retro
   (merging.md 5, devalbo 2026-12-20), and the retro notes kept in `retro-notes/by-<agent>.md` as the slice goes.
4. **The Node check compared whole** (item 170; devalbo: "Backlog item, compare whole"): `nodeFits` compares the running
   version against the whole version `.nvmrc` asks (major, minor, patch; an `.nvmrc` of a major alone compared as
   now), refusing an older one `NODE_TOO_OLD`, naming both and saying `nvm use`. A newer major, minor or patch is taken.

## Implementation steps

Written by the builder from the approved design, a step an item, each its own commit with its record row and docs.

1. **157, `slice start`'s commit:** the unit test of git's printed commands and the start's texts and features expect
   `plan: approved`, run first on the unchanged code, seen failing; then `planCommit` prints it, its slice argument gone.
2. **161, a merge's body:** a test of the hook over a merge message with a body, and one with git's `# Conflicts:` lines
   as `--no-edit` keeps them, seen passing the hook first; then the hook refuses them; the style guide's commits section.
3. **170, the Node check:** `nodeFits`'s unit tests for a whole pinned version (older patch refused, the same, a newer
   patch, minor and major taken; a major alone as now), seen failing first; then the comparison whole, `NODE_TOO_OLD`
   naming both versions and `nvm use`.
4. **165, the lifecycle page:** `slice-lifecycle.md` a short map to the guide's processes; AGENTS.md's step 2 and
   `TEMPLATE.md`'s Closeout with it; every place naming the page read; the docs review. Last, as it's docs alone.

## Validation

### 1. Automated

`pnpm check`: typecheck, lint, format, coverage at 100%, every package.

### 2. The scenarios

`slice-start.feature`'s cases that read the printed commit; no new command.

## Timings

None new: `slice start` and the Node check as now.

## Verification record

| Step                                                         | Commit      | Verified by                                                                                                                                                                                                            | Came back                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ------------------------------------------------------------ | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1, 157: `slice start` prints `plan: approved`                | this commit | cl-ops1: the unit test and texts changed first, `git.test.ts` run on the unchanged code; then `pnpm check`, load 49 at its start                                                                                       | **seen failing first:** 2 of `git.test.ts`'s 17 failed on the unchanged code, passing after. `planCommit` prints `plan: approved`, its slice argument and `SliceId`'s import gone. The 7 scenarios holding the printed commit (START-04 to 07 and 32, SLICES-05 and 06) are `@e2e`, real git, run by no check: their text and the two shared texts changed with it. No living doc shows the line (the catalog's entry doesn't spell it). `pnpm check` passed, 23 tasks, none cached, 3 m 32 s, the same counts                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| 2, 161: a merge's body refused                               | this commit | cl-ops1: commitlint over a conflicted merge's message first, taken (exit 0); `mergeMessage.test.ts` run before its module, failing; then `pnpm check`, load 24 at its start; and by hand on real git in a scratch repo | **seen passing the hook first:** commitlint took `merge: …` with git's `# Conflicts:` lines, exit 0, and refused a body of words, exit 1. Done in a bin before commitlint, not its config (Design 2, the builder's choice): commitlint can't tell a merge, and outside one an edited message's `#` lines are git's help, so the hook asks git `rev-parse --git-path MERGE_HEAD` and, in a merge, refuses any line after the subject, `MERGE_BODY`; `GIT_FAILED`, exit 2, when git can't say. `src/commits/mergeMessage.ts` (unit, 3 tests), `bin/commitMsg.ts`, `.githooks/commit-msg`; `commit-msg.feature` MSG-01 to 05, `@parity`, a stand-in git of their own. By hand on real git 2.50.1: a conflicted merge with `--no-edit` refused, the same with `-m` taken, a plain commit taken. `pnpm check` passed, 23 tasks, 14 cached (the other packages, `exclusions`, `limits`), dalbo's every task run, 2 m 25 s: unit 1512 (+3), scenarios 1060 (+5 run, +15 skipped). The style guide's §6 on `records` is cl-albo1's: its words given at the hand-off |
| 3, 170: the Node check compared whole                        | this commit | cl-ops1: `nodeVersion.test.ts`'s two new tests run on the unchanged code, failing; then `pnpm check`, load 17 at its start                                                                                             | **seen failing first:** both new tests failed on the unchanged code (26.14.0 taken under `26.15.1`). `nodeFits` compares the whole version as one number, a part `.nvmrc` leaves out read as 0, so `26` asks for 26.0.0, any 26, as before; a pre-release's tag left off (`26.15.1-nightly…` taken). `NODE_TOO_OLD` names `.nvmrc`'s version as written, without its `v`. Its new tests a describe of their own (`max-lines-per-function`). The README's Node line and AGENTS.md's (`Node 26.15.1 or later`, the whole version compared). `pnpm check` passed, 23 tasks, 14 cached (the other packages, `exclusions`, `limits`), dalbo's every task run, 2 m 28 s: unit 1514 (+2)                                                                                                                                                                                                                                                                                                                                                                           |
| 4, 165: the lifecycle page a map                             | this commit | cl-ops1: the page's links each checked to resolve; `sliceLifecycle.test.ts`; then `pnpm check`, load 21 at its start                                                                                                   | `slice-lifecycle.md` 581 lines to 89: a table from each stage to the guide's process and its sections, and its states kept (below, What went differently); "From the backlog to the end" kept as a heading, `review-briefs.md` linking to it. AGENTS.md's step 2 names the guide's processes, the page as their map; the README, `AGENT_CONDUCT.md`, the briefs' reading list and the `dalbo-work` skill (its three quotes of the old page now cite planning, principles and merging) with it; `TEMPLATE.md`'s Closeout and Retro by the plan reviewer, from `retro-notes/by-<agent>.md`. `pnpm check` passed, 23 tasks, 18 cached (no code changed: lint, typecheck, property, integration cached; unit, with the page's test, and the scenarios, reading the template, run), 1 m 56 s                                                                                                                                                                                                                                                                     |
| fix, cl-rp1's finding 1: a cherry-pick's and a revert's body | this commit | cl-ops1: MSG-06 and 07 run on the bin at `a4a7544`, failing (the cherry-pick taken, nothing said); then `pnpm check`, twice (below); and by hand on real git in a scratch repo                                         | devalbo: "Fix it now" (cl-albo1 msg 503). The bin asks git for `MERGE_HEAD`, `CHERRY_PICK_HEAD` and `REVERT_HEAD` in one `rev-parse`, a line each, and judges the message while any is there; `MERGE_BODY`'s words and `GIT_FAILED`'s name all three. The stand-in git answers any `--git-path`. By hand on real git 2.50.1: a conflicted cherry-pick with `--no-edit` refused, with `-m` taken; a clean `git revert --no-edit` passes the bin (git has no `REVERT_HEAD` by then) and is commitlint's, its body refused there as before. `pnpm check`: the first at load 8 rising to 246, ADD-05 (`slice-add.feature`, untouched) timed out at 60 s, all else passed; rerun at load 46, 22 of 23 cached from the first on the same tree, the scenarios run, 561 passed                                                                                                                                                                                                                                                                                      |

## What went differently from the plan, and why

- **Design 2, done in a bin, not commitlint's config** (the builder's choice, as the design left it): commitlint can't
  tell a merge, and refusing `#` lines outside one would refuse every commit written in an editor, whose `#` lines are
  git's help, stripped only after the hook. So `bin/commitMsg.ts` asks git `rev-parse --git-path MERGE_HEAD` and judges
  only a merge; two errors the design didn't name, `MERGE_BODY` and `GIT_FAILED`.
- **Design 3, the page keeps its states:** a map alone would have broken `sliceLifecycle.test.ts`, which holds the page's
  `%% SLICE_MOVES` diagram to `SLICE_MOVES`, and `slice set`'s refusal says "the moves are drawn in
  docs/dalbo/slice-lifecycle.md". The states are dalbo's own, drawn nowhere in the guide, so they stay, with the
  paragraphs that are still true; the slice-002 drawing, marked superseded since cl-rp1's P11, goes. The design's
  Affects named no test for the page.
- **Step 1's scenarios are `@e2e`:** the seven that print the commit run on real git, by no check; changed with the code,
  run by none.
- **The style guide's §6** names no merge rule yet: it's on `records`, cl-albo1's, its words given at the hand-off.

## Closeout

Written after the land by the plan reviewer, cl-rp1 (merging.md 5).

## Retro

From each peer's `retro-notes/by-<agent>.md`, written by cl-rp1.

## Review

## The story so far

- **2026-12-20:** added by devalbo as slice-029 (`LihpQA86`), "make a maintenance slice for those four", owner cl-ops1
  (`J_8sfldg`); checked against slice-012c's 92 changed files, none shared. Drafted by cl-albo1 from the interview.
- **2026-12-20:** **approved** by devalbo: "ok for slice 29"; tried through `slice start` on a scratch copy of `main` by
  cl-albo1, taken. Nothing rides on it.
- **2026-12-20:** started at `cc259e2`; built by cl-ops1 in `dalbo-mono-repo-ops1-029`, a step an item, each seen
  failing first where code changed, each its full `pnpm check` passed: `12a6cb6` (157), `509c306` (161), `2fd0f64`
  (170), and the docs, 165.
- **2026-12-20:** handed off at `a4a7544` (msg 187); cl-rp1 asked one change (msg 127, finding 1: a cherry-pick's
  conflict lines taken), devalbo: "Fix it now"; fixed, and finding 2 (`nvm use` first) taken for the land block.
- **Next:** cl-rp1 looks at the fix's diff.
