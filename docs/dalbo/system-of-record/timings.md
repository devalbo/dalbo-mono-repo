# Timings, by check

How long each of `pnpm check`'s tasks took at each candidate into `main` or a parent, kept here because nothing else
keeps them: moon's `.moon/cache/runReport.json` holds the last run alone, overwritten at the next, and the candidates'
logs are in cl-ops1's scratch folder, which a reboot clears. Started by cl-ops1 at the 2026-12-15 daily (devalbo,
2026-12-15: "are we measuring timings for each package part of the dailies? that might be useful if we don't have a way
to access that data retroactively"). By hand until a part of the dailies, or dalbo, keeps it.

**What's measured:** each vitest run's own `Duration` in seconds, from the candidate's `pnpm check` log; "cached" where
moon replayed the task and nothing ran. The whole is moon's `Time:`. Every run on this one machine, its load not kept
before today.

## The vitest runs, dalbo's

| Candidate                 | Into, the slice                      | Log written (UTC) | Unit, coverage | Property  | Scenarios | Integration | Whole     | Tasks run of 16 |
| ------------------------- | ------------------------------------ | ----------------- | -------------- | --------- | --------- | ----------- | --------- | --------------- |
| `candidate-ops1-9`        | slice-003a2d, into slice-003a2's     | 2026-12-14 00:35  | 7.06           | 22.72     | 64.56     | 86.92       | 1 m 28 s  | 7               |
| `candidate-ops1-10`       | slice-003's interim landing, `main`  | 2026-12-14 00:42  | cached         | cached    | cached    | cached      | 0.13 s    | 1               |
| `candidate-ops1-11`       | slice-003a2a, into slice-003a2's     | 2026-12-14 04:33  | cached         | cached    | cached    | cached      | 0.13 s    | 1               |
| `candidate-ops1-12`       | slice-003a2, into `main`             | 2026-12-14 05:50  | 6.48           | cached    | 67.90     | cached      | 1 m 9 s   | 3               |
| `candidate-ops1-13`       | slice-013a, into `main`              | 2026-12-14 16:52  | 8.23           | 46.14     | 79.91     | 178.62      | 2 m 59 s  | 7               |
| `candidate-ops1-14`       | slice-015, into `main`               | 2026-12-14 20:45  | 7.46           | cached    | 99.36     | cached      | 1 m 40 s  | 3               |
| `candidate-ops1-15`       | slice-003a3, into `main`             | 2026-12-15 12:27  | 10.78          | 58.81     | 113.52    | 236.86      | 3 m 58 s  | 7               |
| `candidate-ops1-21`       | slice-022a, into `main`              | 2026-12-16 05:29  | 24.52          | 71.26     | 145.00    | 81.19       | 2 m 27 s  | 13 of 22        |
| `candidate-ops1-22`       | slice-022c, into `main`              | 2026-12-16 06:26  | 21.25          | 73.83     | 147.59    | 82.62       | 2 m 29 s  | 12 of 23        |
| `candidate-ops1-23`       | slice-016a, into `main`              | 2026-12-16 21:51  | 21.46          | 71.21     | 142.22    | 79.82       | 2 m 24 s  | 9 of 23         |
| `candidate-ops1-24`       | slice-024, into `main`               | 2026-12-20 16:00  | 21.32          | 73.04     | 148.62    | 81.52       | 2 m 31 s  | 14 of 23        |
| `candidate-ops1-27`       | slice-027, into `main`               | 2026-12-20 18:30  | 22.84          | 74.74     | 151.91    | 82.92       | 2 m 35 s  | 23 of 23        |
| `candidate-ops1-28`       | slice-029, into `main`               | 2026-12-20 20:09  | 21.08          | 74.67     | 157.22    | 87.22       | 2 m 39 s  | 9 of 23         |
| `candidate-ops1-29`       | slice-012c, into `main`              | 2026-12-20 23:06  | 49.94          | 68.75     | 209.34    | 77.22       | 3 m 32 s  | 9 of 23         |
| `candidate-ops1-30`       | slice-030, into `main`, failed       | 2026-12-21 00:53  | 122.06         | timed out | timed out | timed out   |           |                 |
| `candidate-ops1-30c`      | slice-030, into `main`               | 2026-12-21 00:59  | 35.10          | 73.37     | 223.39    | 81.77       | 3 m 46 s  | 4 of 23         |
| `candidate-ops1-31`       | slice-012d, into `main`              | 2026-12-21        | not kept       | not kept  | not kept  | not kept    | 7 m 1 s   | 9 of 23         |
| `candidate-ops1-32`       | slice-012e, into `main`              | 2026-12-21        | not kept       | not kept  | not kept  | not kept    | 8 m 41 s  | 9 of 23         |
| `candidate-ops1-35`       | slice-012f's script, into `main`     | 2026-12-21        | not kept       | not kept  | 736       | not kept    | 12 m 16 s | 10 of 24        |
| `candidate-ops1-36`       | slice-012f, answer 78, into `main`   | 2026-12-21        | not kept       | not kept  | not kept  | not kept    | 12 m 47 s | 10 of 24        |
| `f125945f`'s check        | slice-012f, part 12, `main`          | 2026-12-22 13:46  | cached         | cached    | 534.26    | cached      | 8 m 55 s  | 4 of 24         |
| `candidate-ops1-37`       | slice-033 with 033a and 033b, `main` | 2026-12-23 00:07  | 48.99          | 93.03     | 612.36    | 102.50      | 10 m 16 s | 24 of 24        |
| `candidate-ops1-38`       | slice-036, `main`                    | 2026-12-23        | 49.76          | 98.90     | 602.99    | 108.21      | 10 m 7 s  | 24 of 24        |
| `candidate-ops1-39`       | slice-031a, `main`                   | 2026-12-23        | not kept       | not kept  | not kept  | not kept    | 9 m 50 s  | whole           |
| `candidate-ops1-40`       | slice-031b, `main`                   | 2026-12-23        | 64.20          | 116.13    | 655.19    | 127.01      | 10 m 59 s | 44 of 44        |
| cl-vk7's, at the head     | slice-031f, `main`                   | 2026-12-23        | not kept       | not kept  | not kept  | not kept    | 11 m 8 s  | whole           |
| `check:whole`, cl-vk7's   | slice-031d, `main`                   | 2026-12-23        | not kept       | not kept  | not kept  | not kept    | 11 m 21 s | 45 of 45        |
| slice-039's mend          | `main`, `3912aa0c`                   | 2026-12-24 06:37  | 73.99          | 114.41    | 661.28    | 124.44      | 11 m 5 s  | 48 of 48        |
| slice-044                 | `main`, `09ad20c5`                   | 2026-12-25 02:37  | 44.04          | 111.08    | 941.40    | 81.07       | 15 m 47 s | 56 of 56        |
| slice-023h                | `main`, `4e351943`                   | 2026-12-27 01:58  | 73.8           | 109.3     | 1,010.8   | 155.9       | 17 m 5 s  | 60 of 60        |
| slices 046f1, 062b, 062c  | `main`, `a3ebef87`                   | 2026-12-29 05:24  | 87.1           | 68.0      | 1,962.6   | 232.6       | 36 m 45 s | 24 of 68        |
| slices 062d and 041       | `main`, `fb5da3f1`                   | 2026-12-29 21:23  | 182            | 58        | 1,914     | 216         | 35 m 24 s | not kept        |
| slice-057f and eight more | `main`, `d7c4090e`                   | 2026-12-31 07:41  | 141.9          | 302.6     | 1,373.9   | 296.6       | 23 m 32 s | not counted     |

The slices for 9 to 12 are from their `landing.md` files, which name each candidate; the times are the logs' own.
**Where the two differ, a log may be a later run's:** `landing.md` has 11 taking 2 m 35 s, where its log is a cached
replay of 0.13 s, and 12 with integration run again, where its log has it cached. Why isn't kept: a block run again
writes over its log, which may be it. The table is what the files hold now.
Integration, run whole three times, went 86.9 s, 178.6 s, 236.9 s: as slice-013a and slice-003a3 added integration
tests (78 to 99 under `tests/integration/` from 13 to 15). The load at 15 was 36 to 60.

**16 to 20 not kept:** their logs were in a scratch folder since cleared, and no daily took their times (part 15
lapsed from 2026-12-16; put right at the 2026-12-20 daily, by cl-ops1). 21 to 23 from logs still there, their times the
logs' own, the hour UTC from each log's last write. From 21 on, `pnpm check` has 22 then 23 tasks (moon), not 16;
integration is about 81 s again since slice-022a split the rebuild's test (236.9 s at 15). No load was kept for 21 to 24. **27 to 30c** (the 2026-12-21 daily): from their logs, the hour UTC from each log's last write; 25 and 26
have no log in the scratch folder, kept nowhere. 30 failed at a load of 64, its tests timing out (slice-030's
`landing.md`); 30b stopped at the secrets scan before any test ran, so has no row; 30c ran at a load of 13. Scenarios
went 152 s to 223 s from 27 to 30c, as slice-012c added 90 scenarios by name (`tests.md`): the next to watch.

**31 to 37** (the 2026-12-22 daily): the wholes from each slice's `landing.md`, whose loads are there; the kinds only where a log is still in the scratch folder, `f125945f`'s and 37's, and 35's scenarios as its `landing.md` says. 33 and 34 failed and have no row. 37 ran with `--force`, nothing cached, at load 5 rising to 50, its own; it has a seams run too, 27.21 s. **Scenarios went 223 s to 612 s from 30c to 37,** from 807 passing to 1,759: 0.28 s each, then 0.35.

**38 to 42** (the 2026-12-23 daily): 38's and 40's kinds from their logs, the rest their wholes alone, from each slice's `landing.md`. 40 has the stores' own tasks besides: store-evolu 27 s, store-sqlite 25, store-json 9, facts 6, store-tests' integration 56, seams 37. **From slice-031d on there are two checks:** `pnpm check:whole`, in this table, and the ordinary `pnpm check`, 6 m 34 s with nothing cached.

**Slice-039's mend** (the 2026-12-24 daily) is `main`'s head's own candidate, by moon's times for each task, begun at a load of 8. The other whole checks between it and slice-031d's are in each slice's `landing.md` and `check-estimates/by-cl-ops1.md`: 10 m 58 s to 15 m 49 s where they passed. Its other tasks over 5 s: dalbo's seams 44.1 s; store-tests' integration 61.0; the unit tests of vitest-preset 33.7, limits 32.4, store-evolu 32.3, store-sqlite 28.0, store-json 9.5 and facts 6.6; `test-tags` 6.4; the secrets scan 5.6. **limits' unit tests and vitest-preset's are new among the long ones.** The scenarios are still nearly all of it: every other task was done inside 2 m 5 s of its own.

**Slice-044** (the 2026-12-26 daily) is `main`'s head's own candidate, by moon's times for each task, begun at a load of 6 and ended at 53, others' tests sharing the workers. The scenarios' time has their wait for workers in it. Its other tasks over 5 s: store-tests' integration 62.4 s; dalbo's seams 24.3; the unit tests of limits 21.4, vitest-preset 15.7, store-sqlite 13.7, lint 10.6, store-evolu 7.5, facts 5.7 and store-json 5.6.

**Slice-023h** (the 2026-12-27 daily) is `main`'s head's own candidate, by moon's times for each task, begun at a load of 24 and ended at 46, others' tests sharing the workers. Its other tasks over 25 s: store-tests' integration 123.1 s; dalbo's seams 98.8; shared-dalbo-folder's integration 70.6; lint's integration 33.9; the unit tests of store-tests 117.4, store-sqlite 66.4, shared-dalbo-folder 53.6, limits 49.3, facts 37.7 and store-evolu 25.4.

**Slices 046f1, 062b and 062c** (the 2026-12-29 daily) is `main`'s head's own candidate, from `dalbo check`'s own log, which keeps each check's wait for workers apart: these times are without it. The waits: coverage 12 m 1 s, property 13 m 25 s, scenarios 4 m 3 s, integration 7 m 49 s. 44 of its 68 checks were taken from the cache. The scenarios began on 7 workers, and took 1.9 times what they did on 2026-12-27; 2,448 passed. No row was added on 2026-12-28.

## Every task, the last run

From `candidate-ops1-15`'s `runReport.json`, moon's wall time for each task, including what vitest doesn't count:
`dalbo:integration` 237.6 s, `dalbo:scenarios` 115.0, `dalbo:property` 59.6, `dalbo:coverage` 11.7, `dalbo:lint` 2.1,
`dalbo:typecheck` 0.9, `root:format` 0.4; brands' and vitest-preset's tasks cached, each under 0.1 s.
