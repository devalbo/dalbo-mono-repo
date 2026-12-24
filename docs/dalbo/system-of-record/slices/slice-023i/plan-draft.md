# slice-023i: long tests that say nothing are counted, and the dailies clear them

Branch `slice-023i-quiet-tests`. Decided by devalbo.

Affects: `packages/vitest-preset`: its reporter, and a list, `quiet-tests.approved.json`, at the root; the dailies' part, on `records`

**State: drafted** 2026-12-24 (UTC) by cl-albo1, not approved yet. A part of slice-023 (`7CnDDD4h`). After slice-031h2, whose progress reports it reads.

## Why this slice

slice-031h2 fails a suite that's quiet for two minutes. Nothing says which tests are on their way there. One stress case took 8 minutes in the 2026-12-24 daily, telling of nothing till its last try.

## Interview

- devalbo, 2026-12-24: "let's do a smell check for tests that take a while and don't report progress increments and ratchet it down in the dailies".
- devalbo, the same day: "a suite that doesn't make or record measurable progress needs to be broken into smaller chunks/increments... 2 minutes is the upper bound for no progress report (on a loaded system)"; "think progress bars"; "a suite is responsible for the "well behaved citizen" nature of its tests".

## Goal

each daily names every test that's quiet for 30 seconds or more, and the list of them only gets shorter.

## Done when

- [ ] **Each test's longest quiet stretch is measured:** from its start, or its last part told of, to the next, or its end. A long test that tells of its parts isn't on the list.
- [ ] **The list only goes down:** a test newly quiet for 30 s or more is a finding of that daily, broken up, and added only with devalbo's words.
- [ ] **A daily clears one,** the longest first, and takes its row off in the same commit.
- [ ] **A run that measured nothing says so,** and never "none".
- [ ] Seen to fail: a planted test quiet for 30 s; and the same one telling of its parts passes.
- [ ] The docs in the same commits: `test-design.md`, the dailies' part, the preset's README.

## Design and contracts

1. **Measured by the preset's reporter,** which sees each test start, tell of a part and end, for slice-031h2 already. It writes each test's longest quiet stretch beside the suite's report, in `.check/numbers/`.
2. **Judged in the daily alone, never in `pnpm check`.** How long a test takes is the machine's doing as well as the test's, and a check that failed for the load would teach us to run it again. The daily runs every kind of test, the stress cases among them.
3. **30 seconds,** a quarter of the two minutes, since a loaded computer takes several times as long. A guess, to be looked at once there are counts.
4. **The list is of tests by name,** with the package, the kind and how long each was quiet, and not a count, so one cleared can't hide a new one. **A test goes on at 30 s and comes off under 20,** or is broken up, so one near the line doesn't come and go with the load.
5. **How it's cleared:** cut into several tests; or, where it's one try made many times, each try told of by `progressed`. Never by a shorter list of tries, which would find less.
6. **Its result is the one every checker gives** (slice-023h), so its count is in the day's values with the other smells.
7. **By hand till then:** [quiet_tests.py](quiet_tests.py), over the reports a daily leaves. No test tells of its parts yet, so it goes by how long each took.

## Implementation steps

1. The reporter's measure, with its unit tests.
2. The list and what judges it, and the dailies' line.
3. The first list, shown to devalbo.

## Validation

`pnpm check`, then one `pnpm daily`, its list beside `quiet_tests.py`'s.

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
- **Next:** read by the others; then approved by devalbo.
