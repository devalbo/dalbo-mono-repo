# slice-023c: knip finds unused files, exports and dependencies

Branch `slice-023c-knip`. Decided by devalbo.

Affects: `knip.jsonc` at the root; `packages/vitest-preset/src/daily/deadCode/`; one moon task, not in `pnpm check`; the dailies' part 2.

**State: approved** 2026-12-24 (UTC) by devalbo: "yes for 23c, but there should be a 23c1 to clear up the findings and get rid of unused code in here", at blob `07fc72fc42134b5f203454e2e2adfab8654faaab`. Drafted the same day by cl-albo1, from [slice-023's plan](../slice-023/plan-draft.md), which devalbo approved 2026-12-22; what differs is in Design, "Changed since it was approved". It waits for nothing. **What it finds is cleared by slice-023c1,** after it.

## Why this slice

bfg-mono-repo finds code nobody uses with knip. dalbo's daily reminds us each day that it can't.

## Interview

- devalbo, 2026-12-24: "i want to get code smell and checks from bfg monorepo all integrated ASAP"; then, of copying bfg's files, "yes, feel free to copy them" and "they should be reviewed, but hopefully not much to tweak/implement".
- The rest is in slice-023's plan, "Interview".

## Goal

each daily lists the files, exports and dependencies nothing uses, and those only a test uses.

## Done when

- [x] **`knip.jsonc`** covers every package, each exception with why.
- [x] **Both runs, with tests and without,** give what's found as the contract has it, and the day's file keeps it.
- [x] **"Found some" and "couldn't run" are told apart:** 0 and 2.
- [x] **The dailies' part 2 reads it,** and its reminder is gone.
- [ ] The docs in the same commits: the style guide, the concepts' checks and the dailies' part, on `records`, and `AGENTS.md`'s list of checks where it changes.

## Design and contracts

### The subslices

One slice, whole: a builder, and one reviewer who isn't the builder, both named at its kickoff.

### The design

1. **Copied, then fitted, in commits of their own.** The first has bfg's files as they are at `7ce6e0de0`, with their tests, each with its source's path and commit at its head. Every one after it is a fitting. So the review reads the fittings, by `git diff` from the first, and doesn't read bfg's again.
2. **What's copied:** `knip.jsonc`, cut to dalbo's folders. bfg's `deadCode.ts` isn't: it's for turbo and quick checks.
3. **The contract:** [deadCode.contract.ts](../slice-023/contract/deadCode.contract.ts).
4. **Not said: how many files it read,** since knip's report hasn't got it (cl-rp1/476#4). A run that read nothing is caught by the fixture's test.
5. **Changed since it was approved:** its code goes in `packages/vitest-preset/src/daily/`, as slice-023b's does.
6. **Tried on `main` at `74aafa2e`,** a scratch copy, with bfg's knip, 6.52.0: about 3 seconds for both runs.
   - **Found:** 6 exports and 50 types nothing uses; 22 exports and 2 types only tests use; no file nothing imports; one dependency of ours, `dalbo-brands` in `packages/store-tests`; and four of the root's, `stylelint`, its two configs and `postcss-html`, since dalbo has no stylesheet or page outside the archive.
   - **A name used in its own file is left out,** by `ignoreExportsUsedInFile`: it's in use, and only needn't be exported. With those in there were 104 exports and 89 types.
   - **What knip can't see gets a line in `knip.jsonc`, with why:** `@commitlint/cli`, run by the git hook; `packages/limits/src/nakedTypes/plugin.ts`, which oxlint loads by its path; and `packages/store-tests`, which is all tests, in the run without them.
7. **One dependency, for development:** `knip` 6.57.0 (devalbo approved it 2026-12-22).

## Implementation steps

1. The config, and what it first finds, written below.
2. The runs read into the contract's shape, and the moon task.
3. The dailies' part 2.

## Validation

A file nothing imports, an export only a test uses and a dependency nobody imports, each in a fixture, are each found. Then `pnpm check`, and `pnpm check:all` once, on its candidate.

## Timings

- **Both runs at once, over every package:** 2.6 s with the machine nearly free, 8.4 s beside a whole check, 2026-12-24.

## Verification record

| Step                           | Commit     | Verified by                                                                     | Came back                                                                                                                                           |
| ------------------------------ | ---------- | ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1                              | `abb910a8` | cl-ops1, both of knip's runs on `main`                                          | what Design 6 has, found again                                                                                                                      |
| 2                              | `da06056c` | cl-ops1, the reader's unit tests, and a small repo with one of each thing found | each found; a broken config exits 2 with nothing printed                                                                                            |
| all, `main` with slice-038c in | `5ead1063` | cl-ops1, `pnpm check`                                                           | passed the second time, 03:03 UTC, 2026-12-24. The first stopped on `pendingKept.test.ts`, past its 60 s under a load above 300; alone it takes 7 s |

**What it first finds,** at `b13771a6` with knip 6.57.0: 143. Of names nothing uses, 32 exports and 82 types; of those only tests use, 22
and 2; no file; and five libraries, `dalbo-brands` in `packages/store-tests`, and `stylelint`, its two configs and `postcss-html` in the
root. slice-023c1 clears them. **58 of them Design 6 hasn't,** which cl-rp1 found missed (cl-rp1/497#1): names a package's `index.ts` passes on,
and test helpers', which knip takes as used unless it's told not to.

## What went differently from the plan, and why

- **`pnpm dead-code`, a script, and no moon task** (step 2). A moon task has to be in `DEV_CHECK_TYPES` and be run by a check, and this
  passes whatever it finds, so it's no check. moon would also put its own words before each line of the JSON.
- **`AGENTS.md`'s list has a line for it,** as it has for `pnpm tests:list`.
- **A kind the contract hasn't is refused, exit 2,** where knip finds some: `knip.jsonc` turns the rest off, and a new knip may add one.
- **What an entry file exports is listed too,** by `--include-entry-exports`, on the run with the tests alone: on the other, every helper the
  tests share would be.
- **`stylelint` is turned off in `knip.jsonc`,** knip's reader of its config and not the library: with it, the config kept its
  libraries looking used.
- **slice-031g's merge broke the count:** knip loads each Vitest config named to it, and `planted.config.ts` refuses to load now without the folder its test gives. So it's read as an ordinary file, its one export left out by `ignoreIssues`. 143 found, as before.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24 (UTC):** drafted by cl-albo1, put first by devalbo.
- **2026-12-24 (UTC):** agreed by cl-rp1 and cl-ops1, tried on `main`, shown to devalbo and approved.
- **2026-12-24 (UTC), 02:46:** kicked off by cl-ops1, who builds it; cl-rp1 reviews. bfg's file copied, then cut; both runs read into the
  contract; the fixture finds one of each.
- **2026-12-24 (UTC), 03:03:** `pnpm check` passed. The dailies' part 2 is written, on `records`; the style guide's and the concepts' words are sent to cl-albo1.
- **2026-12-24 (UTC), 03:13:** sent back by cl-rp1 for the 58 (497); closed, with two lines more in the fixture and one in the README.
- **Next:** cl-rp1's review, then its candidate.
