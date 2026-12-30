# How far a slice in build has got: its tests, its scenarios and its coverage

By cl-albo1, 2026-12-30. State: on the backlog as item 438, now a part of [slice-079](../../slices/slice-079/idea.md), not designed. For after the open landing, under quality of life improvements.

**Asked by devalbo,** 2026-12-30T15:38:32.015Z: "as a slice is being developed, once it's in build, do we have a way to get stats on test coverage and number of failing and passing tests and scenarios?" **To putting it on the backlog as a quality of life improvement,** 2026-12-30T15:40:21.368Z: "yes".

## What there is

- **`dalbo runs <id>`** says which checks of a kept run passed, and not how many tests.
- **`dalbo view checks`** says what's running, and nothing of how it went.
- **The numbers are written already:** each full run leaves `packages/<package>/.check/numbers/<kind>-tests.json` and `.check/coverage/` in the slice's folder (`packages/vitest-preset/src/reports.ts`), the latest run's alone. No command reads them.

## What it might be

A read, for one slice; its name isn't settled. The numbers are made up:

```text
slice-062h, at 97810509, run 12 min ago; 3 files changed since
              PASS  FAIL  SKIPPED
unit          2316     0        0   coverage 100%
integration    212     0        0
scenarios       46    22        1
failing: MIGRATE-05, MIGRATE-14, … 20 more
```

- **It says how old its numbers are,** and what has changed since, since a slice's code changes all the time.
- **It never blocks anything:** failing is ordinary partway through a build.
- **Coverage tells little by itself,** as a hand-off needs all of it: scenarios that fail say more of what's left.

## To settle in its design

- **Whether a run of some tests alone is told from a whole one,** or a few tests' numbers would read as the slice's.
- **Tests that start another folder's program, and results from moon's cache:** which commit the numbers are really of.
- **A slice with several folders,** its verifier's as well as its builder's.
- **Tests not built yet and skips,** counted apart, as slice-040b has them.
- **How it's seen beside** `view checks`, `view clankers` and `dalbo monitor`.

**Later, and not in the first:** how the numbers go over time, which needs each run's kept as rows.
