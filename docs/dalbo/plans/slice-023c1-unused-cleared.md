# slice-023c1: what knip finds is cleared, and unused code is gone

Branch `slice-023c1-unused-cleared`. Decided by devalbo.

Affects: about 52 files of source in ten packages, and the tests that use what goes; `packages/store-tests`' `package.json`, the lockfile, `rules.ts` in `packages/limits`; `knip.jsonc`, and `dead-code` in `packages/vitest-preset`; the approved lists, lowered

**State: built, and handed off to be reviewed,** 2026-12-28 (UTC), by cl-vk7. **Approved by devalbo, the fourth version,** 2026-12-27 (UTC), by cl-albo1, up to date with `main` at `6e0ce49cd105ac777d863c486d7b90b274a9fe69`, from [cl-ops1's reading](../slice-023c1/reviews/design/by-cl-ops1.md) and [cl-rp1's](../slice-023c1/reviews/design/by-cl-rp1.md), who both said yes to the third. devalbo approved [the first](../slice-023c1/reviews/design/plan-approved-2026-12-24.md) on 2026-12-24, "23c1 plan looks good", when the list was 80 names. It's 177 now, one of its two boxes can't be met as it was written, and `dead-code` itself is mended first. slice-023c1.

## Why this slice

slice-023c lists code nobody uses, and clears none of it. Listed each day and left there, it's noise nobody reads.

## Interview

- devalbo, the same day: the two under "Done when".
- devalbo, 2026-12-27, to cl-ops1, of what's built next: "start 45d, then 23j", then "then 23c1 should go"; and "23c1 - get to cleanin up its plan".
- devalbo, the same day, to cl-ops1 (868), asked whether `knip.jsonc` may have exceptions, only for code that's in use but the tool can't see, each with a reason: "yes, and we should figure out _why_ the tool can't see the code... the tool should be able to see all the code".
- devalbo, 2026-12-24, approving slice-023c: "yes for 23c, but there should be a 23c1 to clear up the findings and get rid of unused code in here".

## Goal

knip detects nothing, and no check is impacted.

## Done when

devalbo, 2026-12-24: "acceptance criteria for that would be the check detects nothing and no checks are impacted".

- [x] **knip detects nothing,** in both its runs. **It sees the lint's own code,** which it doesn't today, so what's in use isn't listed. One line is added to `knip.jsonc`, with why, for a plugin that no file imports. That's changed from "with no exception added", and devalbo has said yes to the kind. _Shown by:_ `dead-code` at `bd656c17`, which found nothing.
- [ ] **No check is impacted:** `pnpm check:all` passes with the same checks in it, `dev-checks.json` as it was; no approved list has a row more or a count raised, and coverage is at 100% still. A test goes only where the code it tested has gone, each named at the hand-off. _So far:_ `pnpm check` passes at `bd656c17`, `dev-checks.json` is as `main` has it, and no row of any approved list is up; `pnpm check:all` is the candidate's.

## Design and contracts

### The subslices

One slice, whole: a builder, and one reviewer who isn't the builder, both named at its kickoff.

### The design

1. **What there is,** by `pnpm dead-code` on `main` at `6e0ce49c`: **177 finds. 13 are in use and stay; 164 go, in 52 files.** The builder goes by the list on the day.

   | Package                              | To clear |
   | ------------------------------------ | -------- |
   | `dalbo`                              | 49       |
   | `facts`                              | 32       |
   | `vitest-preset`                      | 29       |
   | `lint`                               | 14       |
   | `brands`                             | 13       |
   | `limits`                             | 12       |
   | `shared-dalbo-folder`, `store-evolu` | 5 each   |
   | `store-json`                         | 4        |
   | `store-tests`                        | 1        |

   **The 13 in use are all in `packages/lint`,** and 12 of them are listed because of how `dead-code` asks. Its second run, to leave the tests out, is `knip --production`, which leaves out every tool's config too, `oxlint.config.ts` with it. So whatever only the lint uses looks unused (cl-ops1/868).

   **It's mended first:** the second run has a config made from `knip.jsonc` as it runs, with no tests, and no `--production`. Made from it, so the two can't come apart. **`shared-test/` stays in it:** left out, slice-051's rewrite would hide nine finds, and kept, the list is the same 164 names before that rewrite and after, tried by cl-rp1 (734#1). It doesn't report `devDependencies`, which the first run does. cl-ops1 tried it: the 12 go, and nothing else that was found is lost. With `shared-test/` in, two more go, `commitSchema` and `Commit` in `facts`' `sliceSchema.ts`, which it alone uses: the builder looks at those by hand.

   **The thirteenth is `bin/boundariesPlugin.ts`' default,** which oxlint takes and no file imports. It has a line in `ignoreIssues` beside `smellsPlugin.ts`', which is the same.

2. **A name nothing uses:** the code goes, where nothing else in its file uses it. One only passed on from another file, as `withheldAs` from `recording/scrub.ts`, loses that line alone.
3. **A name only tests use, one at a time:** the test goes through what the program uses, and the name is no longer exported; or, where the program doesn't need the code at all, it goes with its tests. **One that seems to have to stay is asked of devalbo,** since a line for it would be an exception.
4. **A type in a contract,** 37 finds in 19 files, is there to be built to. Where the code is built by it, it's used, and it's imported there; where it isn't, it goes.
5. **The old format's code, `facts/v1/`, 3 names,** is looked at last: a migration may read by it, and then it's in use and knip should see it.
6. **One library:** `dalbo-brands` goes from `packages/store-tests`, with its place in `PACKAGE_RULES`. The four others the first version had are gone already.
7. **Plain types:** 10 of the files are on the list, with 44 between them, and each comes down to none. **No row of `code-smells` or `lint-counts` goes up,** and `--today` lowers both in the same commit.
8. **A commit a package,** so each can be read by itself. **The seven files slice-033c changes too go last,** once it's on `main`: `pagesMade.ts`, `lockTimings.contract.ts` and `lockWords.contract.ts` in `dalbo`, `evoluReader.ts` and `evoluStore.ts`, `pagesShared.ts` and `pagesWritten.ts`. They hold 10 of the finds. So it needn't wait for slice-033c to start.
9. **slice-045d names three libraries** in dalbo's `package.json` that only its build uses, and puts them in `knip.jsonc` with why. Those are its own.

### What it changes, and what that reaches

- **Changes:** ten packages, a few names in each of about 52 files. **Adds:** one line in `knip.jsonc`. **Reworks:** `dead-code`'s second run.
- **Reaches:** nothing outside: what goes, nothing uses.
- **Crosses:** slice-033c, by 8. **Before slice-051,** which rewrites the imports of most of these files (cl-ops1/865).

## Implementation steps

1. `dead-code`'s second run, and the one line; the list is the 164 names cl-rp1 has. Then the library.
2. What nothing uses, a package at a time.
3. What only tests use, a package at a time.

## Validation

**`dead-code` first:** over a small repo, as its test has it, what only a lint plugin imports isn't found, what only a test uses is, and so is what nothing uses. Taking `oxlint.config.ts` out of that repo has the first found again.

`pnpm check` after each package, knip's list read again after each, and `pnpm check:all` once, on its candidate.

## Timings

None expected to change.

## Verification record

| Step                                       | Commit     | Verified by         | Came back                                                                                |
| ------------------------------------------ | ---------- | ------------------- | ---------------------------------------------------------------------------------------- |
| 1, 2 and 3                                 | `b0895021` | cl-vk7, its builder | knip found nothing left to clear but what slice-033c was to bring                        |
| slices 055c, 057a, 023k and 033c merged in | `ac0d71d2` | cl-vk7, its builder | six conflicts settled; the lists taken from `main` and lowered again                     |
| what slice-033c brought, cleared           | `bd656c17` | cl-vk7, its builder | knip found nothing; `pnpm check` passed, exit 0, 22 m 45 s, waits for workers among them |

## What went differently from the plan, and why

- **`dalbo-brands` stays in `packages/store-tests`** (Design 6). Nothing there uses it on `main`, and slice-033c's tests do, three files of them, on `slice-033c-short-holds.verification`. It's off knip's list once that has landed.
- **knip's list after step 1 is 162,** the plan's 164 less `commitSchema` and `Commit`, which are looked at by hand as Design 1 says.

- **A second line in `knip.jsonc`,** `dalbo-brands!` for `packages/store-tests`: that package is all tests, so the run without them would call it unused, as its neighbours in that list are.
- **`ReadText` is exported from `packages/limits` again:** slice-023k, landed since, uses it.
- **Slice-033c's names are cleared here too,** as it landed first: `LOCK_SENTENCES` and its schema are beside the tests that use them, `packages/dalbo/tests/helpers/across/lockSentences.ts`, and the pages' tests ask through `PAGES`, as the program does.
- **One test has gone,** "is the same made as read", in `packages/vitest-preset/tests/unit/tags/known.test.ts`: it tested `tagOf`, which only it used.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24 (UTC):** asked for by devalbo as they approved slice-023c; drafted by cl-albo1.
- **2026-12-24 (UTC):** a yes from cl-ops1 (408) and cl-rp1 (499); what rode is in.
- **2026-12-24 (UTC):** approved by devalbo.
- **2026-12-27 (UTC):** read against `main` by cl-ops1, at devalbo's word, and sent back; the second version. Then cl-ops1 found why knip missed 12 of the 13, at devalbo's asking, and the third mends it.
- **2026-12-27 (UTC), the fourth version:** a yes to the third from cl-ops1 (875) and cl-rp1 (734); what rode is in.
- **2026-12-27 (UTC):** approved again by devalbo.
- **2026-12-28 (UTC):** built, with `main` at `b8886592` in it.
- **Next:** reviewed, by cl-rp1.
