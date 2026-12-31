# What StrykerJS left in the shared folder, at the candidate

Who has which test worker: `packages/shared-dalbo-folder/src/`, the four files `node/rows.ts` and `open/{progress,suiteStarting,watching}.ts`, at `b21b774dbc740208505505b8d52ecd76510954eb`, 2026-12-30, by cl-vk7. By the package's unit tests alone. They're the files the trial began with, as they stand in the candidate, so slice-031h6's known gaps are held in them already.

**375 faults in about three minutes: 340 caught, 9 that ran too long, 2 that couldn't be tried, and 24 left.** With the new tests, on `slice-031h6.held`: 350 caught, the same 9 and 2, and 14 left. One of those 14 was a gap still (`rows.ts:106`), and was planted by hand once its test was written.

**Not handed over: it waits for the sweep** (devalbo, 2026-12-30T15:21:08.297Z; cl-ops1/1585). The branch stays at `7160bff17ed1b95af756ac38e2615cd9ea7c251b`, made from the candidate at `3e4db83228c40e24af755e5c64d703db3b7d801e`, tests alone, in `tests/unit/{open,reset,look}/`. At that commit the static checks, the package's unit and integration tests, coverage and `pnpm quick` passed. Nobody has reviewed it.

## The gaps, each real, and each held on that branch

| Where                       | What no unit test held                                                         | What it would have let by                               |
| --------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------- |
| `suiteStarting.ts:76`       | those waiting are taken in the order they asked, however the record gives them | another project kept waiting for the wrong suite's need |
| `suiteStarting.ts:106`      | a suite that joins a run is in the record while it waits                       | nobody sees it waiting, or why                          |
| `watching.ts:44`            | tidying ends as soon as each that's there has told of itself                   | two minutes' wait each time, for nothing                |
| `rows.ts:96`                | the reset reads the record's last change too                                   | a bad row there called "nothing found"                  |
| `rows.ts:61`, `:66`, `:106` | which table has the row that can't be read                                     | the wrong table said, or none                           |
| `progress.ts:46`            | the files a stuck suite was on, one from the next                              | their names run together                                |

## One more gap, for the sweep: not held on that branch

**A suite that waits doesn't count itself among those that may be abandoned** (`watching.ts:48`, `id !== me`). Without it, a suite whose run's command has gone ends itself, with nothing said. cl-vk7 had it among what changes nothing; cl-rv1 found it (1160, 29 and 30). By reading, by both: no test has been written, and it hasn't been planted by hand.

## What's left to be

- **The 9 that ran too long** take away what ends a wait, so the test waits for ever. That's them being caught, by my reading of each line.
- **`progress.ts:94`:** a suite that waits for a person is kept alive a little sooner. Nobody could see it.
- **`progress.ts:66`:** where the record was busy, the time a file was begun may be a second out.
- **The other 11** change nothing that could be seen, or are of a list that's never read when it's empty.
