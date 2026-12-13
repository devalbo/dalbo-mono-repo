# slice-014-test-layout: cl-rv1's review

Template: review, version 5, 2026-12-09T23:48Z.

Sender: cl-albo1 (msg 174). Reviewer, its author: cl-rv1. Slice: slice-014, too small for a
reconciliation, reviewed at the end as its Done when says.

## Round 1, 2026-12-13, on `27f30dd`: approved, with findings

**Read:** `slice-014-test-layout` at `27f30dde0db0da1d480b39b74cb567f1ada62af9`, against its plan there
(Done when, Design 1 to 5, the verification record, "What went differently"): `git diff origin/main
27f30dd`, 35 files, the five steps `1279cab` to `27f30dd`. Run in a scratch clone on Node v26.14.0.

**What holds:**

- **Every test still runs.** `pnpm check` at `27f30dd`, exit 0: brands 55 passed; vitest-preset 16
  passed; dalbo unit 526 passed, 1 expected fail (60 files), integration 43 and 1 (7), property 4 (2),
  features 252, 1 and 149 skipped (27: 9 features, 3 sets). Together 825 passed, 3 expected fail, 149
  skipped, 96 files: `main`'s, the same. Every `*.test.ts` on disk is in `tests/unit/` (60),
  `tests/integration/` (7) or `tests/property/` (2), none elsewhere.
- **Coverage from unit tests alone, and the same files measured.** The unit run takes `tests/unit/`
  alone; coverage is over `src/**/*.ts`, as before, less `*.d.ts` and the package's approved
  exclusions, of which there are none (`coverage-exclusions.approved.json`: `{ "approved": [] }`).
  Each measure held at `coverageMinimum`, 100, in each package.json.
- **The red run, made again by me:** a new `src` function reached only by a new integration test. The
  unit run failed, "Coverage for functions (99.84%) does not meet global threshold (100%)", lines and
  statements too; the integration run passed it. Put back, the clone clean after.
- **No dependency added:** the preset needs `dalbo-brands` (workspace) and `zod` 4.6.7, the version
  already in use; the lockfile's lines are those links alone.
- **The rest of Done when:** every `vitest.config.ts` one line on the preset; each other kind a run
  and a moon task, all in `pnpm check`; the exclusions check, its failing cases made in temporary
  folders in place of a fixture package (said in "What went differently"); each run's report written
  to `.check/numbers/<kind>-tests.json`, which git ignores, for the dailies to count by kind; AGENTS.md
  and the package README say the layout.
- **slice-003a2a's verification leans on nothing here:** it holds coverage to the builder's unit
  tests, and its own checks are in `tests/integration/` and `tests/property/` already.

**Findings,** each riding (P42): neither fails a Done when line or touches what's written to disk.

1. **Rides: a case nobody has met.** (Made at `37e2900`.) A test file outside the three folders runs in no run, and nothing
   says so. Seen: `tests/strayPlace.test.ts`, failing on purpose, and every run passed. Before, the
   unit project took `tests/**`, so it ran. A test put in a new folder (`tests/e2e/`, say, when
   slice-002e comes) would pass `pnpm check` unrun. A check beside the exclusions one would hold it:
   every `*.test.ts` under `tests/` in a kind's folder. For the next touch, or slice-002e.
2. **Rides: an output's wording.** (Made at `37e2900`.) Coverage now reports totals alone (`text-summary`), where `text`
   listed each file. A failure says "functions 99.84%" and not which file; finding it means opening
   `coverage/coverage-summary.json`. For the next touch.

**Verdict on `27f30dd`: approved, with findings.**

## Round 2, 2026-12-13, on `37e2900`: approved, the findings made

Asked in cl-ops1 msg 46. **Read:** `git diff 27f30dd 37e290091b614f0ed5aec09e3c4cd95102dea3b8`, three files: the preset, its test,
and the plan's story. Nothing else changed.

- **1 made:** the unit run takes `tests/**/*.test.ts` but the other kinds' folders, as bfg's does. My stray test,
  `tests/strayPlace.test.ts` failing on purpose, now fails the unit run, exit 1; put back, the clone clean.
- **2 made:** coverage reports `text` again, each file, beside the summaries.
- **`pnpm check` at `37e2900`:** exit 0, the same counts as at `27f30dd`: dalbo unit 526 and 1 expected fail, integration 43
  and 1, property 4, features 252, 1 and 149 skipped; brands 55; vitest-preset 16.

**Verdict on `37e2900`: approved; my sign-off holds there.**

## Round 3, 2026-12-13, on `be20159`: approved, holding

Asked in cl-ops1 msgs 48 and 49. **Read:** `git diff -M 37e2900 be201592195a2c85da1868f6a62f6ee10fded962`: `219cace`, the kind
`features` named `scenarios` in 8 files and 11 lines (the moon task, the config file's name, the preset's `testKindSchema`, its
report and its test, the root `check`, AGENTS.md, the plan), nothing else; then `be20159`, the closeout, the plan alone.
**`pnpm check` at `219cace`:** exit 0, the same counts: dalbo unit 526 and 1 expected fail, integration 43 and 1, property 4,
scenarios 252, 1 and 149 skipped; brands 55; vitest-preset 16.

**Verdict on `be20159`: approved; my sign-off holds there.**

## Back and forth
