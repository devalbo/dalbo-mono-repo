# slice-027: every dependency brought up to its latest, as the 2026-12-20 daily found them

Branch `slice-027-deps-latest`. Built by clanker-d-albo-ops1, signing as `cl-ops1`. Decided by devalbo.

Affects: the repo's tooling, lowest first: `package.json`'s `packageManager` (pnpm) and `pnpm-lock.yaml`, then the
root's dev dependencies (TypeScript, `@types/node`, moon, oxfmt, oxlint, oxlint-tsgolint), then `packages/dalbo`'s
(quickpickle); any code, test or document the new versions ask to change.

**State: drafted 2026-12-20 by cl-ops1, at devalbo's word ("pull in all updated dependencies as slice you will run
immediately"); approved by that word, no design review (an exception, in `landing.md`).**

## Why this slice

The 2026-12-20 daily's part 4 found ten dependencies newer than ours, two of them new since 2026-12-17 (finding 3), and
`AGENTS.md` asks each slice to look for what's out of date (devalbo, 2026-12-05: "we should make sure we're on latest
versions of libraries"). TypeScript is on a release candidate while its stable release is out. Each day they wait, the
step to the next is bigger.

## Interview

| When       | Asked                                                 | Answered, in their words                                                                              | Leads to                                                                                             |
| ---------- | ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| 2026-12-20 | the daily's finding 3, the newer list                 | "pull in all updated dependencies as slice you will run immediately"                                  | this slice, built by cl-ops1, started at once                                                        |
| 2026-12-20 | (AGENTS.md: each by its exact version)                | the same answer, for the list in Design 1                                                             | Design 1 is the approval, version by version                                                         |
| 2026-12-20 | Node 26.15.1, newer than moon's pin, into this slice? | "yes, but we can upgrade whole proejct as well"                                                       | Design 1's Node, `.nvmrc` and moon's pin; step 4a                                                    |
| 2026-12-20 | (my soul: code only to unblock)                       | "version updates is kind of an ops duty and it'll be awhile before we need to collect 12c work items" | built by cl-ops1 as ops' own work, not an exception; words for the soul to cl-albo1, cl-ops1 msg 177 |

Split: not asked; one slice, one step per group (Implementation steps), each its own commit.

## Goal

`pnpm outdated -r` lists nothing but the drizzle pair (whose "latest" tag is an older release candidate than ours), and
`pnpm check` passes on the new versions, with whatever they ask of the code, tests and docs changed with them.

## Done when

- [ ] Each version in Design 1 is the one installed and pinned: _Proof:_ `pnpm outdated -r` after the last step, its
      output in the verification record.
- [ ] `pnpm check` passes at the head, coverage 100%: _Proof:_ the run's summary in the record.
- [ ] What a new version changed is said: each formatter or lint change by file count and rule, each code change by why.
      _Proof:_ the verification record's rows and "What went differently".
- [ ] The records still pass their format check with the new oxfmt: _Proof:_ the check over `records`' `docs`, run
      after the formatter step.
- [ ] Reviewed at its head (Review), and landed through a candidate.

## Design and contracts

1. **The versions, exact, each pinned as now (no range):** pnpm `12.25.1` to `12.30.1` (`packageManager`);
   `typescript` `7.1.1-rc` to `7.1.2`; `@types/node` `26.6.11` to `26.6.12`; `@moonrepo/cli` `2.6.8` to `2.6.10`;
   `oxfmt` `0.81.0` to `0.83.0`; `oxlint` `1.96.0` to `1.98.0`; `oxlint-tsgolint` `7.0.2009` to `7.1.2000`;
   `quickpickle` `1.11.2` to `1.12.0`. **Not:** `drizzle-kit` and `drizzle-orm` (`1.0.0-rc.6`): their `latest` tag is
   `1.0.0-rc.5-5935859`, older. **Node `26.15.0` to `26.15.1`, the whole project** (an amendment, devalbo, 2026-12-20,
   asked whether to take it in moon's pin: "yes, but we can upgrade whole proejct as well"): moon's pin in
   `.moon/toolchains.yml`, and `.nvmrc` from `26` to `26.15.1`, so `nvm use` asks for the Node moon runs; `engines` stays
   `>=26`, the floor dalbo holds by the major alone (`nodeFits`). 26.15.1 is a maintenance release; 26.15.0 was the
   security one, which shells on nvm's 26.14.0 never had.
2. **A new rule or format is met, not silenced:** a lint rule that fires is fixed in the code, or, where fixing isn't
   this slice's, turned off by name with why, for devalbo to approve. A formatter change is applied whole and its diff
   read (AGENTS.md: "read the formatter's diff").
3. **Nothing else changes:** no dependency added or removed, no version past Design 1; but Design 4.
4. **Every check's cache is keyed on the lockfile** (an amendment, devalbo, 2026-12-20: "i'm good with (a) for 1 -
   locking dependencies is good as a rule"; cl-ops1's ask 1): `/pnpm-lock.yaml` among every task's `inputs`, so a
   dependency's change runs every task again. Found at step 2, whose first check passed in 1.8 s from the cache of the
   old versions. Its proof: a task cached, the lockfile changed, the same task run again, not cached.

## Implementation steps

1. pnpm, `packageManager` and the lockfile; `pnpm install`; `pnpm check`.
2. TypeScript and `@types/node`; `pnpm check`.
3. moon; `pnpm check`. Then Node 26.15.1 (an amendment, Design 1): moon's pin and `.nvmrc`; `pnpm check`; each
   shell's Node by `nvm install`, devalbo's.
4. oxfmt; the formatter run over what it checks, its diff read; the records' check run; `pnpm check`.
5. oxlint and oxlint-tsgolint; `pnpm check`; what fires, met (Design 2).
6. quickpickle; `pnpm check`.
7. `pnpm outdated -r`; the docs (README, AGENTS.md where a version is named); the hand-off.

## Validation

### 1. Automated

`pnpm check`: typecheck, lint, format, coverage at 100%, every package; `pnpm outdated -r`.

### 2. The scenarios

None added or changed; all of them run under the new quickpickle in `pnpm check`.

## Timings

`pnpm check`'s whole and each task's, before (`main`'s, `candidate-ops1-24`) and after, as a version may change them.

## Verification record

| Step                                          | Commit      | Verified by                                                                                                                                               | Came back                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| --------------------------------------------- | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1, pnpm 12.30.1                               | `eb1a87f`   | cl-ops1, `pnpm check`, load 6 at its start                                                                                                                | **not pnpm 12.30.1:** the run reset the pin (What went differently); passed, 23 tasks in 1 m 55 s: unit 1509 (1 expected fail), brands 55, limits 52, preset 34, property 54, integration 103, scenarios 554 (1 expected fail, 485 skipped); the lockfile changed in pnpm's own entries alone. Two runs before it failed on timeouts alone, at load 310 and 457, slice-012c's checks running beside it                                                                                                                                                                                                                                  |
| 1 again, pnpm 12.30.1 in moon's toolchain too | `ccfa7a9`   | cl-ops1, `pnpm check`, load 11 at its start; the pin read back after it                                                                                   | passed, 23 tasks, none cached, in 2 m 45 s: the same counts as above; `packageManager` still 12.30.1 after the run; `.moon/toolchains.yml`, `package.json` and the lockfile changed                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| 2, TypeScript 7.1.2 and `@types/node` 26.6.12 | `5dfb301`   | cl-ops1, `pnpm check --force`, load 14 at its start; the pins read back after it                                                                          | passed, 23 tasks, none cached, in 2 m 48 s, the same counts; a first run without `--force` passed in 1.8 s from the cache, 19 tasks, so isn't counted (my ask 1). No code changed: `vfs.d.ts` still needed, 26.6.12 not declaring `mount` or the provider's writes. The archive's `@evolu/nodejs` peer warning (`oxlint-tsgolint` 7.0.2005) is `main`'s too                                                                                                                                                                                                                                                                             |
| 3, moon 2.6.10                                | `c96093a`   | cl-ops1, `pnpm check --force`, load 18 at its start; the pins read back after it                                                                          | passed, 23 tasks, none cached, in 2 m 32 s, the same counts; `moon --version` 2.6.10 after it. No code or config changed                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Design 4, the cache keyed on the lockfile     | `f834006`   | cl-ops1: `moon run brands:typecheck`, then `pnpm check`                                                                                                   | **seen to fail first:** with `main`'s inputs and oxfmt 0.83.0 installed, the task came from cache (`e845602b`, step 2's); with Design 4, the same lockfile ran it again (`d5825487`), then cached. A lockfile's bytes alone (a newline added) don't move the hash: moon reads its versions. `pnpm check`: passed, below                                                                                                                                                                                                                                                                                                                 |
| 3, Node 26.15.1, moon's pin and `.nvmrc`      | `3ed0289`   | cl-ops1, `pnpm check`, load 39 at its start, 194 at its end; the pins read back after it                                                                  | passed, 23 tasks, none cached (moon's toolchain changed), 4 m 5 s, the same counts; proto has 26.15.1 beside 26.15.0. The shells' Node by devalbo's `node-ops1-1` and `node-ops1-2`                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| 4, oxfmt 0.83.0                               | `8a8dccb`   | cl-ops1, its `--check` over the repo and over `records` (`main`'s config) before formatting; `pnpm check`, not forced, load 44 at its start               | the formatter changes no file, here or in `records` (one there, cl-albo1's uncommitted `msg-491.md`, fails under 0.81.0 too). `pnpm check` passed, 23 tasks, **none cached, not forced**: the lockfile's change ran them all, Design 4 at work; 2 m 28 s, the same counts                                                                                                                                                                                                                                                                                                                                                               |
| 5, oxlint 1.98.0 and oxlint-tsgolint 7.1.2000 | `0ba6a97`   | cl-ops1, the lint over each package first; `pnpm check`, load 25 at its start                                                                             | 14 errors, all in `packages/dalbo`, met in the code (Design 2): 13 `no-deprecated`, tsgolint 7.1 reading zod 4.6.7's deprecated `message`, renamed `error` (the same string, the same messages) at each site it named; 1 `consistent-return`, the test helper `make` in `onTheTree.ts`, now a plain function returning its promise in both branches (`return await` broke `return-await` and `no-confusing-void-expression`, no `await` broke `require-await`). `pnpm check` passed, 23 tasks, none cached, 2 m 26 s, coverage 100%, the same counts. The archive's `@evolu/nodejs` peer (7.0.2005) further off, a warning as on `main` |
| 6, quickpickle 1.12.0                         | `916ac6e`   | cl-ops1, its code read against 1.11.2's; every feature read for an Outline with two `Examples` tables or a tagged one; `pnpm check`, load 35 at its start | 1.12.0 renders each `Examples` table of an Outline as its own, and adds a table's tags to its scenarios'; 1.11.2 read only the first and no tags. No feature has either, written around both, so nothing runs differently: `pnpm check` passed, 23 tasks, none cached, 2 m 42 s, scenarios 554 (1 expected fail, 485 skipped), as before. The notes giving 1.11.2's gaps as the reason for the id column, step 7                                                                                                                                                                                                                        |
| 7, `pnpm outdated -r` and the docs            | this commit | cl-ops1: `pnpm outdated -r`; the old versions sought across the repo; the daily's smells under both oxlints; `pnpm check`, below                          | `pnpm outdated -r` lists the drizzle pair alone, its `latest` the older `1.0.0-rc.5-5935859` (Design 1). `oxlint.config.ts`'s comment names 1.98.0; the features README and `slice-start.feature` give quickpickle's gap as before 1.12.0, the id column kept. The guide's six mentions (`style-guide.md`, `state.md`, `getting-started.md`, `gherkin.md`) are on `records`, cl-albo1's: its words in cl-ops1's message. Smells: 218 under 1.96.0 and 1.98.0 alike                                                                                                                                                                      |

## What went differently from the plan, and why

- **Step 1 committed without pnpm, at `eb1a87f` (2026-12-20):** moon pins its own pnpm, in `.moon/toolchains.yml`, and
  `pnpm check`'s own `pnpm install` at its start put `packageManager` and the lockfile back to it; the check I recorded
  ran on 12.25.1, and the commit held only the plan's row. Seen at step 2, when `pnpm add` said `using pnpm v12.25.1`.
  The Affects line missed `.moon/toolchains.yml`; the next commit changes it too, and each step's pin is read back after
  its check, and its diff read before its commit. Learned: moon's toolchain is where a tool's version is decided here,
  and the daily's part 4 doesn't read it (moon's Node, 26.15.0, as well).

- **Design 4 added at step 2 (2026-12-20):** step 2's first check passed in 1.8 s from moon's cache of the old
  versions, as no task's inputs named the lockfile; asked of devalbo (cl-ops1's ask 1), answered (a), every task keyed on
  `/pnpm-lock.yaml`, seen to fail first, and seen to work unforced at step 4. Until then, steps 2 and 3 ran `--force`.
  Learned: a check's time is read with its verdict.
- **Node added to Design 1 (2026-12-20):** the daily's part 4 didn't read moon's pins; reading them for this slice found
  Node 26.15.1, and that every shell ran nvm's 26.14.0, older than moon's security release 26.15.0. devalbo took the
  whole project to 26.15.1 and installed it (`node-ops1-1`, `node-ops1-2`); `run-parts.py` reads moon's pins now.
- **Code changed at step 5 (2026-12-20):** the plan expected the new versions might ask for code; oxlint-tsgolint 7.1
  reads deprecations, and zod 4.6.7 deprecates `message`: 13 renamed `error`, and one test helper's returns made
  consistent.
- **quickpickle 1.12.0 lifts the two gaps the features were written around (2026-12-20):** each `Examples` table read,
  and its tags. Nothing runs differently; whether the id column stays the form is devalbo's, asked at the hand-off.
- **Checks sharing the machine:** two runs at step 1 failed on timeouts alone, at loads of 310 and 457, with
  slice-012c's checks beside them; each step's check then waited for a quieter load.

## Closeout

## Retro

## Review

One code review at the hand-off, by cl-rv1, of the code and test changes the new versions asked for, unless devalbo
waives it; the version changes themselves are devalbo's approval (Design 1).

## The story so far

- **2026-12-20:** Drafted by cl-ops1 at devalbo's word, after the daily's finding 3; started at once.
- **2026-12-20:** Steps 1 to 7 built and checked; Design 4 and Node amended in at devalbo's word.
- **Next:** the hand-off: cl-rv1's review of the code changes (step 5's, Design 4's, the test helper), then a candidate.
