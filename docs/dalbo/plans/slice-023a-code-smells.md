# slice-023a: code smells counted in a list that only goes down, and their trend by landing

Branch `slice-023a-code-smells`. Decided by devalbo.

Affects: a new package, `packages/lint`; the root's moon tasks and `check` scripts; `DEV_CHECK_TYPES`; `PACKAGE_RULES`; each package.json's `imports`; the dailies. `pnpm check` gains one check.

**State: approved** 2026-12-24 (UTC) by devalbo: "yes", at blob `2ebaede1eca1f0927c72c1bd5dcbe17943eef891`. Drafted the same day by cl-albo1, from [slice-023's plan](../slice-023/plan-draft.md), which devalbo approved 2026-12-22; what differs is in Design, "Changed since it was approved". It waits for nothing to be built, and lands after slices 023b and 023c.

## Why this slice

bfg-mono-repo counts its code smells per package and lets no count go up. dalbo doesn't, so each slice can add some and nobody sees it.

## Interview

- devalbo, 2026-12-24: "i want to get code smell and checks from bfg monorepo all integrated ASAP"; then, of copying bfg's files, "yes, feel free to copy them" and "they should be reviewed, but hopefully not much to tweak/implement".
- The rest is in slice-023's plan, "Interview".

## Goal

`pnpm check` counts 23 code smells in each package's source and tests, and fails when a count goes up; and the dailies say how they're moving.

## Done when

- [x] **`code-smells` in `pnpm check` and `check:all`:** a count over its row fails, naming each site; one under it fails till the row is lowered. _Shown by: the two tasks run it; `command.test.ts`, "exits 1 for a count past its row, writing nothing", and the fixture, one past and one under._
- [x] **`code-smells.approved.json`** is set at the counts of the day it lands, by `--today`, which lowers rows from then on and never raises one unasked: that takes `--raise` and the words that approve it, a test for each (cl-ops1/391#1). _Shown by: `command.test.ts`, "lowers the list, unasked", "raises no row unasked" and "raises one by --raise, with the words on it"; the list is at today's 10,163, 21 of its rows raised for slice-031h's code, by devalbo's word._
- [x] **The dailies** have its part, the 26th, and its one line, by bfg's nine criteria (slice-023's plan, Design 1), a test each. _Shown by: `daily/landings.test.ts` and `daily/report.test.ts`._
- [x] **`#src/…` and `#tests/…` can be imported by** in every package. _Shown by: step 2, whose tests import by them; the fences' rows hold them._
- [x] bfg's fixture fails as it should: a count past its row, and a row for a smell that's gone. _Shown by: step 2, and `tests/integration/fixture.test.ts` since._
- [ ] The docs in the same commits: the style guide, the concepts' checks and the dailies' part, on `records`, and `AGENTS.md`'s list of checks where it changes.

## Design and contracts

### The subslices

One slice, whole: a builder, and one reviewer who isn't the builder, both named at its kickoff.

### The design

1. **Copied, then fitted, in commits of their own.** The first has bfg's files as they are at `7ce6e0de0`, with their tests, each with its source's path and commit at its head. Every one after it is a fitting. So the review reads the fittings, by `git diff` from the first, and doesn't read bfg's again.
2. **What's copied:** `tooling/scripts/src/ratchets/codeSmells/`, 10 files and 1,166 lines; its 9 tests; `bin/codeSmells.ts`; its fixture; `tooling/code-smells.oxlintrc.json`; and `lint/immutablePlugin.ts`, 283 lines, which it reads: slice-023d finds it there. **What else they import is dalbo's own,** not copied: the folder sizes' packages and file list from `packages/limits`, and its ports in place of bfg's `parts.ts` and `release/runner.ts`. From `lintDisables/` and `consumer/publishedExports.ts`, only the functions used.
3. **What's fitted:** the brands and limits are dalbo's; git and files are read through ports, as `packages/limits` does; no `stories` part, and `shared-test/` is tests'; every type branded, about 70 plain ones by cl-rp1's count, so the copying commit fails `pnpm check` till they are, which is fine for work in progress. The contract: [codeSmells.contract.ts](../slice-023/contract/codeSmells.contract.ts).
4. **The dailies' part is new,** since bfg has it planned and not on its `main`: slice-023's Design 1.
5. **Tried on `main` at `82b02916`** with bfg's own plugin: 909 files in 2 seconds, 8,826 sites without `raw-type`. The largest: `parent-import` 2,291, `no-aaa` 1,933, `deep-import` 1,632, `folder-reach` 1,490. No `any`, `cast`, `non-null` or `lint-disable`.
6. **Changed since it was approved:**
   - **23 smells, not 24:** `raw-type` is `naked-types`' (slice-038b).
   - **It goes before slice-040,** so `lint-disable` and `ts-suppression` are counted here as bfg does. slice-040 takes them out when it has its own list, and the trend reads it there.
   - **A slice with code committed before this lands sets its own rows once,** by `--today --raise`, as it merges `main` in, since it was written before the rule. Each row it raises has its `approvedBy`, naming the slice and the day of devalbo's yes, and devalbo is shown them before that slice lands, as any approved list is. Nothing else raises a row but devalbo.
   - **What decides a count** names oxlint's version in the root's `package.json`, since dalbo has no catalog.
   - **A package's own `limits` for a file's or a function's lines decide counts too,** by the two caps, so a land that changes one is told as the rules' (cl-albo1/1262).
7. **One dependency, for development:** `@oxlint/plugins` 1.98.0 (devalbo approved it 2026-12-22), and the reviewer approves it too.

## Implementation steps

1. bfg's files, copied.
2. The package: its row in `PACKAGE_RULES`, its brands, ports and tests; `imports` in each package.
3. The moon task, its name in `DEV_CHECK_TYPES`, `check` and `check:all`, and `pnpm dev-checks:write`.
4. The dailies' part.
5. The list, by `--today`, last, with `main` merged in.

**It lands after slices 023b and 023c, and with nothing else at its candidate:** its list is made at the head it lands from, and every slice being built has rows to set after it (391#3). **`merging.md` gains a line:** this list is never merged by hand: `main` is merged in, then `--today` is run (391#2).

## Validation

bfg's tests pass on the copy, and its fixture fails as it should; a smell added by hand to each of two packages is refused, and named. Then `pnpm check`, and `pnpm check:all` once, on its candidate.

## Timings

The check: 2 seconds on `main`, tried.

## Verification record

| Step     | Commit                                       | Verified by         | Came back                                                                                                                                                                                                                                                        |
| -------- | -------------------------------------------- | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1        | `075855ec`, `3bcaada2`                       | cl-vk7, its builder | bfg's 26 files as they are, then two more of its tests                                                                                                                                                                                                           |
| 2        | `82fc6863`                                   | cl-vk7              | the 23 rules and the check fitted; the fixture fails as it should: two counts past, one row for a smell that's gone                                                                                                                                              |
| 3, 4     | `454a27bc` on                                | cl-vk7              | 257 unit tests, coverage 100%; tried on real git in a scratch clone: a `let` added is refused and named, raised only by `--raise`, lowered by `--today`, and the dailies' part says each land                                                                    |
| 5        | the list's commit                            | cl-vk7              | `main` with slices 023b and 023c merged in; 9,719 smells in 179 rows, made by `--today`; the check passes against it. Not approved yet                                                                                                                           |
| 5, again | the merge of `main` with slices 040 and 023g | cl-vk7              | the fences' rows counted: 402 where the two sides part, 500 here, 414 on `main`, 512 merged, all of both sides' and nothing else; then 3 more, below. The list made afresh: 9,978 smells in 180 rows, and the check passes against it. `pnpm check` still to run |
| all      | `9116cf5e`                                   | cl-vk7              | slice-031h's head `049a975f` merged in, no conflict; 21 rows rose, 185 smells, all its code's. `pnpm check` passed, 14:15 to 14:27 UTC on 2026-12-24: 54 tasks, 11 cached, 12 m, beside a candidate's check                                                      |

## What went differently from the plan, and why

- **The lint's fences know `#tests/…` now.** Each package's `imports` let its `src/` reach its tests by that name, past the fence on `../tests/`, and one kind of test reach another's. Rows for both are in the fences' table, which failed first.
- **Two of bfg's tests more are copied,** of the immutable plugin's other two rules: the plan counted nine, and without them its coverage isn't 100%.
- **`packages/limits` has a second entry, `dalbo-limits/node-ports`,** the one place its checks run git, so this one lists the same files the same way.
- **A rule reads a package.json through a port,** given it by `bin/smellsPlugin.ts`. bfg's read the disk themselves.
- **A file's part goes by its path from the root,** where bfg's rules went by the whole path: a repo kept under a folder named `tests` would have been all tests.
- **`sourceSmells.ts` is two files,** the rules on imports in their own, and the rules are in a folder, `rules/`, for the folder limit.
- **The lint not running as it should is exit 2,** fewer files read than git lists or fewer rules than 23 among it, as `naked-types` has it. bfg's didn't look.
- **The dailies' line** says what was added and what was removed each, `+1 −17 by code`, where the design had the second alone.

- **Slice-040's `row.ts` and this one's were the same file by two names:** both moved it out of `rows.ts`. `planted.ts`, `main`'s, stays.
- **Slice-040's new fence, on what loads the parser, has 3 rows more, for `#src/switchedOff/…`,** a way of naming it that this slice brings.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24 (UTC):** drafted by cl-albo1, put first by devalbo.
- **2026-12-24 (UTC):** agreed by cl-rp1 and cl-ops1, `--today` put right (cl-ops1/391#1), and approved by devalbo.
- **2026-12-24 (UTC):** started by cl-ops1, and steps 1 to 4 built by cl-vk7. On this branch today: 9,287 smells in 173 rows, 61 of them at 1 or 2, counted in 1.3 s.
- **2026-12-24 (UTC):** `main` merged in, with slice-031g; `pnpm quick` runs this package and its checks with no change. cl-rp1's four findings mended (cl-rp1/510): no plain types in `oxlint.config.ts`; which files are read, and who lists them, are among what makes a land the rules'; the fixture is run through the real oxlint by an integration test; and the log's two arguments are held.
- **2026-12-24 (UTC):** `main` merged in, with slices 023b and 023c, and the list made: 9,719 smells in 179 rows, its `approvedBy` saying it isn't approved yet. knip is told of the plugin oxlint loads by its path.
- **2026-12-24 (UTC):** `main` merged in, with slices 040 and 023g, and the list made afresh: 9,978 smells in 180 rows, 259 more than before, nearly all in the code those two slices brought to `packages/limits` and `packages/vitest-preset`.
- **2026-12-24 (UTC):** the list approved by devalbo as it is: "i'm ok with 23a list as is... it's just supposed to get smaller anyway". `main` merged in once more, with the stress cases' mend: no count moved.
- **2026-12-24 (UTC):** slice-031h merged in before its land, by cl-ops1's order, and `pnpm check` passed. Then `AGENTS.md`'s ten lines, by cl-albo1's patch.
- **2026-12-24 (UTC):** the 21 rows approved by devalbo: "1 - ok".
- **Next:** cl-rp1's word on this head; the candidate.
