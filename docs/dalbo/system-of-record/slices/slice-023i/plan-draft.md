# slice-023i: long tests that say nothing are counted, and the dailies clear them

Branch `slice-023i-quiet-tests`. Decided by devalbo.

Affects: `packages/vitest-preset`: its reporter, and the end of `pnpm daily`; a list, `quiet-tests.approved.json`, at the root; the dailies' part, on `records`

**State: approved by devalbo,** 2026-12-28 (UTC), "yes", with each cleaning slice taking the test that's quiet longest; the third version, agreed by all four readers, 2026-12-28 (UTC), by cl-albo1, read against `main` at `2b366c8a`. All four agree its shape. A part of slice-023 (`7CnDDD4h`). slice-031h2, which it waited for, is on `main`.

## Why this slice

slice-031h2 fails a suite that's quiet for two minutes. Nothing says which tests are on their way there. In the daily of 2026-12-27, 24 tests took 30 seconds or more, 19 of them two minutes or more. How long each was quiet isn't known: the stress cases tell of each try since slice-031h2, and nothing keeps when.

## Interview

- devalbo, 2026-12-24: "let's do a smell check for tests that take a while and don't report progress increments and ratchet it down in the dailies".
- devalbo, the same day: "a suite that doesn't make or record measurable progress needs to be broken into smaller chunks/increments... 2 minutes is the upper bound for no progress report (on a loaded system)"; "think progress bars"; "a suite is responsible for the "well behaved citizen" nature of its tests".

- devalbo, 2026-12-28: "i want the checks all cleaned up and running reliably and well so we can get to thinking about performance improvements, but on well-defined behavior we can trust".

## Goal

Each daily names every test that's quiet for 30 seconds or more, and the list of them only gets shorter.

## Done when

- [ ] **Each test's longest quiet stretch is measured:** from its start, or its last part told of, to the next, or its end. A long test that tells of its parts isn't on the list.
- [ ] **The list only goes down:** a test newly quiet for 30 s or more is a finding of that daily, broken up, and added only with devalbo's words.
- [ ] **The daily names the longest,** and the next cleaning slice takes it: one whose test was cut up or made to tell of its parts has its row taken off in the same commit. (Approved by devalbo, 2026-12-28.)
- [ ] **A run that measured nothing says so,** and never "none".
- [ ] Seen to fail: a planted test quiet for 30 s; and the same one telling of its parts passes.
- [ ] The docs in the same commits: `test-design.md`, the dailies' part, the preset's README.

## Design and contracts

### The subslices

One, whole: a builder, and a reviewer who writes its tests.

### The design

Contract: [quietTests.contract.ts](quietTests.contract.ts).

1. **Measured by the preset's reporter,** `progressReporter`, which Vitest tells of each test started, each part told of by `annotate`, and each end. It keeps each test's longest stretch between two of those, and at the run's end writes them beside the run's report, `.check/numbers/<run>-quiet.json`: those of 5 seconds or more, and how many tests it measured.
2. **What's held is a stretch of one test, and never the suite's.** The suite's two minutes are slice-031h2's: with several at once a suite is seldom quiet, though one of its tests may be.
3. **Judged at the end of `pnpm daily` alone, never in `pnpm check`.** How long a test takes is the machine's doing as well as the test's, and a check that failed for the load would teach us to run it again. The daily runs every kind, the stress cases among them.
4. **30 seconds,** a quarter of the two minutes, since a loaded computer takes several times as long. A guess, to be looked at once there are counts.
5. **The list is of tests by name,** with the package and the run, and not a count, so one cleared can't hide a new one. **A test goes on at 30 s, and comes off only in the commit that changes it,** cut up or made to tell of its parts, by whoever does. Never by a quick day: cl-vk7 found 76 tests over 30 s at some time in this computer's reports, 68 of them under 20 at another. One that's under 30 s and passed is said to be, and its row stays; one taken off that's still quiet is new in the next daily, and needs words.
   - **By its project as well as its file and name,** as a scenario is run once for each store. Two of one name are one row, by the longer.
   - **How each ended is kept.** One that failed in its first second was quiet for one second, and is said to have failed, not to be quick. One that failed after 30 s quiet is still a find. One skipped isn't one that's gone.
     A row whose test wasn't there is a finding too: it was renamed, or it's gone.
6. **Quiet outside any test,** in a `beforeAll`, is the suite's longest stretch with no test running: one number a run, said, on no row.
7. **A run that wasn't measured is named,** and then the whole answer is `not known`, never `none`: a run that was stopped, or one with no file.
8. **How one is cleared:** cut into several tests; or, where it's one try made many times, each try told of. Never by fewer tries, which would find less; and never by moving what's slow into a `beforeAll`.
9. **Its result is the one every checker gives** (slice-023h): `quiet-test`, in the package's folder, one for each. The day's load is said beside the list. The daily's exit is as it was: a quiet test is a finding of the day's, and no test failed.
10. **The list has slice-047d's form,** a row with no `most`, so a new row without its words fails `pnpm check` by `lists-held`.
11. **The first list is made from a daily,** and is devalbo's to approve. [quiet_tests.py](quiet_tests.py) goes: it knows only how long each took.

### What it changes, and what that reaches

- **Adds:** a file for each run, the list, the daily's last lines. **Reworks:** nothing. **Takes out:** `quiet_tests.py`.
- **After:** slice-047d, for the list's form. If it's ready first, it takes the form and is held once that lands.
- **The guide's pages, and their words:** `test-design.md`: "A test that takes 30 seconds tells of its parts, by `annotate`, or is cut into several." The dailies' part: "the tests `pnpm daily` names as quiet: the longest is a line of the next cleaning slice".

## Implementation steps

1. The reporter's measure, and its file.
2. The list, what judges it, and the daily's lines.
3. The first list, shown to devalbo; the docs.

## Validation

- **The reporter,** given a clock and Vitest's calls: a test that tells of nothing; one that tells of parts; one that goes quiet after its last; two at once, neither's stretch the other's; one that fails, or is stopped by its time limit; one skipped.
- **The judging:** new at 30 s; at 29.9; on the list and under 30 s, passed: said, its row kept; the same, failed at once; on the list and skipped; on the list and not there; one test on two stores, one of them quiet; two of one name; a run not measured.
- **Seen by hand once:** a planted test quiet for 31 s is named, and the same one telling of its parts isn't.
- `pnpm check`, then one `pnpm daily`: every kind measured, and each test on the list took at least as long as it was quiet.

## Timings

None: it runs no test of its own.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24 (UTC):** asked for by devalbo; drafted by cl-albo1, with a script for the next daily.
- **2026-12-24 (UTC):** added to dalbo, 16:02.
- **2026-12-28 (UTC), the second version:** read against slices 031h2, 023h and 047a as they landed, and given its contract.
- **2026-12-28 (UTC), the third version:** a row comes off when its test is changed, and never by a quick day. The second is `reviews/design/plan-second-84469804.md`.
- **2026-12-28 (UTC):** approved by devalbo, and handed to cl-ops1's build queue.
- **Next:** its build, after slice-057c.
