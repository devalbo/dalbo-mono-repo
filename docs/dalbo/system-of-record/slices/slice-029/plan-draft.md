# slice-NNN: maintenance: slice start's printed commit, merge bodies refused, the lifecycle page a pointer, the Node check compared whole

Branch `slice-NNN-<short>`. Built by clanker-d-albo-ops1, signing as `cl-ops1`. Reviewed by cl-rp1. Designed by cl-albo1. Decided by devalbo.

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

## Validation

### 1. Automated

`pnpm check`: typecheck, lint, format, coverage at 100%, every package.

### 2. The scenarios

`slice-start.feature`'s cases that read the printed commit; no new command.

## Timings

None new: `slice start` and the Node check as now.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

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
- **2026-12-20:** **started** by devalbo from `main` at `f464492`, in `dalbo-mono-repo-ops1-029`, installed offline; facts
  `tuO62XHU` and `nL7KGHgO`; the branch `slice-029-maintenance-slice-start` at `cc259e2` (`plan: approved`).
- **2026-12-20:** cl-rp1's landing review, round 1 (msg 127): changes asked for 1, a conflicted cherry-pick or revert
  committed with `--no-edit` taken by the hook, which asks only for `MERGE_HEAD`; devalbo, asked whether to fix it or
  let it ride: "Fix it now". 2, the land block to start with `nvm use`, every 26.14.0 shell refused after the land.
