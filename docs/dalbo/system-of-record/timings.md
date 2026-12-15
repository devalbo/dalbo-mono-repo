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

| Candidate           | Into, the slice                     | Log written (UTC) | Unit, coverage | Property | Scenarios | Integration | Whole    | Tasks run of 16 |
| ------------------- | ----------------------------------- | ----------------- | -------------- | -------- | --------- | ----------- | -------- | --------------- |
| `candidate-ops1-9`  | slice-003a2d, into slice-003a2's    | 2026-12-14 00:35  | 7.06           | 22.72    | 64.56     | 86.92       | 1 m 28 s | 7               |
| `candidate-ops1-10` | slice-003's interim landing, `main` | 2026-12-14 00:42  | cached         | cached   | cached    | cached      | 0.13 s   | 1               |
| `candidate-ops1-11` | slice-003a2a, into slice-003a2's    | 2026-12-14 04:33  | cached         | cached   | cached    | cached      | 0.13 s   | 1               |
| `candidate-ops1-12` | slice-003a2, into `main`            | 2026-12-14 05:50  | 6.48           | cached   | 67.90     | cached      | 1 m 9 s  | 3               |
| `candidate-ops1-13` | slice-013a, into `main`             | 2026-12-14 16:52  | 8.23           | 46.14    | 79.91     | 178.62      | 2 m 59 s | 7               |
| `candidate-ops1-14` | slice-015, into `main`              | 2026-12-14 20:45  | 7.46           | cached   | 99.36     | cached      | 1 m 40 s | 3               |
| `candidate-ops1-15` | slice-003a3, into `main`            | 2026-12-15 12:27  | 10.78          | 58.81    | 113.52    | 236.86      | 3 m 58 s | 7               |

The slices for 9 to 12 are from their `landing.md` files, which name each candidate; the times are the logs' own.
**Where the two differ, a log may be a later run's:** `landing.md` has 11 taking 2 m 35 s, where its log is a cached
replay of 0.13 s, and 12 with integration run again, where its log has it cached. Why isn't kept: a block run again
writes over its log, which may be it. The table is what the files hold now.
Integration, run whole three times, went 86.9 s, 178.6 s, 236.9 s: as slice-013a and slice-003a3 added integration
tests (78 to 99 under `tests/integration/` from 13 to 15). The load at 15 was 36 to 60.

## Every task, the last run

From `candidate-ops1-15`'s `runReport.json`, moon's wall time for each task, including what vitest doesn't count:
`dalbo:integration` 237.6 s, `dalbo:scenarios` 115.0, `dalbo:property` 59.6, `dalbo:coverage` 11.7, `dalbo:lint` 2.1,
`dalbo:typecheck` 0.9, `root:format` 0.4; brands' and vitest-preset's tasks cached, each under 0.1 s.
