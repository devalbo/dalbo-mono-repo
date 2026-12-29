# slice-031h4: no suite has more than nine workers, and one that waits asks for fewer

Branch `slice-031h4-fewer-as-it-waits`. Decided by devalbo.

Affects: `packages/shared-dalbo-folder`; `packages/vitest-preset/README.md`; the guide's page on landings

**State: approved by devalbo, "yes", 2026-12-28 (UTC); the third version, with its contract, 2026-12-28 (UTC), by cl-albo1,** read against `main` at `98f885d4` and the candidate of slices 062a and 057e, `75e484a6`. slice-031h4. Cut down by devalbo's word, by cl-ops1/1242, to land with slices 033d2, 062 and 063, and planned without waiting for the simulator. Its branch is cut once slices 062a and 057e are on `main`.

## Why this slice

A long suite asks for all 13 workers and refuses any fewer for a tenth of its usual time, 18 minutes for the whole scenarios. Meanwhile workers stand free. On 2026-12-28 a landing's scenarios asked at 19:59:23 UTC and started at 20:17:49, **with 4**: it waited 18 minutes to be given the fewest it could have.

## Interview

- devalbo, 2026-12-28: "clankers not clanking is a smell"; "i think there should be a maximum any suite should be able to claim (configurable)".
- The same day, of what done means: "yes". And asked whether to plan it for the next group without the simulator: "yes, ask albo1 to plan it and tell ops1 about its new status" (cl-ops1/1242).
- The same day: "it's ok for a bigger run to go a little longer than a clanker to be slowed from coding because it's waiting to run a quick check".
- Told that it's 9 always, a landing that's alone too, and not only while others want some: "i think we should cap any single suite at 9 workers, right?".
- Of the three-minute pause, that it goes when this lands: "yes".

## Goal

A landing starts within minutes with a good share of the workers, and leaves some for everybody else.

## Done when

What was agreed had seven points. These are four of them; the other three are put off, below.

- [x] **No suite has more than a set number of workers:** 9 of this computer's 13, always, unless `maxWorkersPerSuite` in its settings says otherwise. _Shown by:_ `workersInAll.test.ts`; `asksForFewer.test.ts`, on a computer nobody else uses, and a typed number over it refused.
- [x] **A suite that waits asks for all it may have, then for half after 3 minutes, and for its least once its patience is over,** as today. _Shown by:_ `askingNow.test.ts`; `asksForFewer.test.ts`, 9, then 7, then 4, in memory and in SQLite; `longAmidSmall.test.ts`, 2026-12-28's case.
- [x] **What's kept for a waiting suite is what it would take.** _Shown by:_ `asksForFewer.test.ts`, what its row says at each second; `fewer.test.ts`, as real processes.
- [x] **An older dalbo and a newer one never decide apart** who starts next. _Shown by:_ `bothAges.test.ts`, both in one queue, in many orders.
- [ ] **The three-minute pause at a landing's start is gone.** _At the landing, step 4:_ the guide's words and the file are cl-ops1's to take out, and nothing in the code looks for it.

**Put off, each with where it goes:**

| Point | What                                                                    | Where                                                                                    |
| ----- | ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| 3     | the choice of shapes, as a word in the settings                         | slice-031h5, whose contract has them: the simulator is what would try another            |
| 5     | how long workers stood free with somebody waiting, counted by the daily | a slice after this one                                                                   |
| 7     | a quick check goes before a bigger run that's waiting                   | a slice after this one: it changes who starts next, which an older dalbo has to agree to |

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't them.

### The design

1. **One function says what a suite asks for,** [askingNow.contract.ts](askingNow.contract.ts), taken out of `triedAt` in `suiteStarting.ts`. For the whole scenarios, which want 13 with a least of 4 and wait 18 minutes:

   | Waited          | Today: takes at most, starts with no fewer than | After |
   | --------------- | ----------------------------------------------- | ----- |
   | 0 to 3 minutes  | 13, 13                                          | 9, 9  |
   | 3 to 18 minutes | 13, 13                                          | 9, 7  |
   | after           | 13, 4                                           | 9, 4  |

2. **`workersFor` isn't changed.** It's the rule every dalbo has, whatever its version. What changes is what a suite says of itself.
3. **What it needs now is written in its row, as `least`,** which those behind keep free for it already. Today they keep 4 while it refuses fewer than 13, so 4 stand idle for it. After, they keep 9, then 7, then 4. An older dalbo reads the same row and works out the same. It's worked out from what the suite asked for as it began, and never from the row it's written in, or it would never come down. It's written with the look that changes it, the one that starts it too, by a new `needs` in `RecordChanges`: one column, and no row in `changes`, since nothing happened.
4. **The most is held always, and not only while others want workers.** cl-ops1's cut had a landing that's alone keep all 13. A suite keeps what it starts with, so the first quick check to come would then wait out the whole landing, some 15 minutes. A landing with 9 takes about a minute longer than with 13, by the one run with 9 there is. devalbo's words above settle which.
5. **A number somebody typed that's over it is refused as it asks,** as one over the computer's limit is today, naming `maxWorkersPerSuite` and its file; where it's unset it says so, and what to write there: `{ "pool": { "coresPercent": 95, "maxWorkersPerSuite": 13 } }`. Given 9 instead, the run would be stopped in the wrong words: Vitest keeps the number typed, and `progressTold` throws that the two differ (cl-vk7/788). So it's still that many or none. `pnpm stress` types 6.
6. **`most` in its row stays what it wanted.** The history then still says so, and half is worked out from it.
7. **The setting is this computer's,** `pool.maxWorkersPerSuite` in `~/.dalbo/settings.json`, which isn't there today. **Unset, it's 70% of the computer's workers,** rounded down: 9 of 13, and 21 of 30, where 9 would leave 21 free (cl-rp1/879). An older dalbo says that it passes it over, and goes on.
8. **What it says as it waits is what it needs now:** `waiting for 7 workers; held by …`. **That a typed number holds back whoever asks after it** is said by comparing it with the suites that are waiting, and no more with those running: one that started at once would keep 9 in its row, and the line would hardly ever be said.
9. **The pause goes with it:** the file `candidate-running-by-cl-ops1.txt`, whoever writes it, and whoever looks for it. cl-ops1 looks at the first three landings' checks after. If they're slower for it, the pause is put back.

**What it doesn't mend:** two long suites at once. The first keeps 9 and the second 7, so small ones behind both wait for one of them to start. By the simulator small suites still wait less than half as long as today, 1.3 minutes for 2.8.

### What it rests on

Nothing outside our own code.

### What it changes, and what that reaches

- **Adds:** `askingNow`; the setting; `needs`. **Reworks:** `triedAt` and what's said each minute. **Takes out:** the pause.
- **Suites on a branch that hasn't merged `main`** ask as before till it does. They and new ones share one queue, by one rule.
- **The history's `least`** is what a suite last needed, and no more its fewest. slice-031h5 reads a recorded suite's patience partly by whether it's one, which stays so.
- **slice-031i's runs compare 13 workers with 9,** typed: `maxWorkersPerSuite` is set to 13 while they go, and taken out after. Its plan says so too.
- **Crosses:** slices 062a and 057e, which change the package: it starts after them. slice-003a4, in four files there. slice-031h5, whose `askingRule` is built over this: its next version says so. slice-031h1 is looked at after, as this may be all it was for.
- **The guide's pages, and their words:** `packages/vitest-preset/README.md`, beside `maxCoresAllowed`: "`maxWorkersPerSuite`, the most one suite may have, 70% of the workers unless it's set. One that waits asks for that many, for half of what it wants after 3 minutes, and for its least at the end." `docs/guide/processes/merging.md`: "But while a candidate's whole check is in its first minutes…" and its list go, and the rule before it stands by itself: "Nobody holds off for another's check." `AGENTS.md` needs nothing: it says that a suite may wait, and not for how many.

## Implementation steps

1. `askingNow` and the setting, with their unit tests. Nothing uses them yet.
2. `suiteStarting` asks by it, and `needs` is written; the cases on both records, in memory and SQLite's.
3. The plain strings and numbers of each file edited, to none, and the READMEs.
4. At the landing: the pause taken out of the guide, and cl-ops1's own steps.

## Validation

- **`askingNow`,** each at the millisecond before and at it: 3 minutes, and the end of patience. Patience shorter than 3 minutes: from all to its least, never half. None: its least at once. A least over half: never under it. Typed, under the most. A most of 1; one under its least, so all three are the most; and one over the pool.
- **On the real record, one suite through all three steps:** its row says 9, then 7, then 4, and it starts with 4.
- **A number typed over the most:** refused as it asks, by the setting's name and its file, and nothing left in the record but that; with no settings file, what to write and where, and what it says works as it's written.
- **Unset, on a computer with 1, 5, 13 and 30 workers:** 1, 3, 9 and 21.
- **What a typed number says,** beside a long suite that's running with 9 in its row: it's said.
- **The case of 2026-12-28, played:** 13 workers, 6 held for long, the whole scenarios asking, small suites coming every half minute. It starts at 3 minutes with 7, where by today's rule it's still waiting at 18.
- **What's kept is what's needed:** at each look, the row's `least` is what it would start with, on both records.
- **Two at once:** two long suites asking in the same moment, as two processes, with a patience of a second or two, so from 9 to their least, as no test waits 3 minutes: both start, the first asked first, and never over 13 in all. And one that's killed as it waits: what was kept for it is free again.
- **An older dalbo beside a newer one:** the older rule and this one in one queue, each order of asking: none starts out of turn, and none is given what's kept for another.
- **A record that's busy at the very look where its need changes:** the next look writes it.
- **A settings file with the new setting, read by the older code:** said, and passed over.
- **It fails where it should:** with the row's `least` left as it was, the played case fails.
- **Run with `HOME` set to a new folder,** as everything that changes this package is.
- `pnpm check`, and `pnpm check:all --cached` at the landing.

## Timings

**What to look at, by the record, over the first day:** how long the whole scenarios wait, and how long they take; how long suites of four workers or fewer wait. Today's, for the 26 waits of a minute or more: 6.4 minutes waited on average, and 20.6 from asking to done.

## Verification record

| Step                                                                      | Commit                                     | Verified by                                                                                                             | Came back                                                                                                                                                                                                                                                                       |
| ------------------------------------------------------------------------- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1, `askingNow` and the setting                                            | `17b3bf5a3`                                | cl-vk7, the package's unit tests                                                                                        | passed                                                                                                                                                                                                                                                                          |
| 2, `suiteStarting` asks by it, and `needs` is written                     | `a2e70b5a0`                                | cl-vk7, the package's unit tests with coverage, and its integration tests, with `HOME` a new folder                     | 287 and 46 passed. The played case starts at 180 seconds with 7; with the row's least left as it was, at 1097                                                                                                                                                                   |
| 2, twenty faults planted one at a time in a throwaway copy of `a2e70b5a0` | `c38e2b592`                                | cl-vk7, the unit tests                                                                                                  | 16 caught, 4 got past: a typed number brought down, a least over the most refused with nobody having typed it, SQLite's write reaching every row, and the settings' own percent lost from what to write. Each has a test now, and all four planted again are caught; 288 passed |
| a test of `vitest-preset`'s, mended here                                  | this commit                                | cl-vk7, its eight stopped cases twelve times each, and with `check.ts` made to leave before moon has ended              | passed each time; six fail with the fault                                                                                                                                                                                                                                       |
| all                                                                       | `55c101dd86f30a4d96986a80bff5528b917c8ff5` | cl-vk7: `pnpm check:direct --before review`, with `HOME` a new folder whose settings give it 7 workers, 6 for one suite | passed; 18 of its 20 suites from the cache: 15 had passed over the same files before this slice was checked, and 3 in its first run, at `57f38980a`, where only the test above failed                                                                                           |

## What went differently from the plan, and why

- **The tests there were keep a computer where one suite may have them all,** `maxWorkersPerSuite` at 1000: 19 unit tests and 13 integration tests count on a suite with all 13, and are about other things. The new tests have a computer with no settings, so 9.
- **A test that was here before is mended:** `checkProcess.test.ts`, "by SIGINT in static, ends all of a moon that waits", failed once in this slice's whole check. It asked by its pid whether the moon that stands in had ended. macOS still answers for a program that has ended, till it's cleared away, when its group is already gone: 36 times of 40, tried by hand. `check.ts` was right. The stand-in writes a file as the last thing it does now, and the test looks for that.
- **`machineInMemory` is `tests/helpers/inMemory/machine.ts` now,** beside what it's made of, so that no import goes into a folder from above it.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28 (UTC):** what done means agreed, seven points; cut to four by cl-ops1's proposal and devalbo's word; the first version, from [the idea](idea.md), whose tables have what was tried.
- **2026-12-28, the second version:** cl-vk7/788's three, cl-rv1/963's two; cl-ops1's yes with those in.
- **2026-12-28, the third version:** cl-rp1/879's three; 9 always, by devalbo.
- **2026-12-28:** approved by devalbo, "yes", its cut with it.
- **2026-12-28, steps 1 and 2 built,** on slice-003a4's head `4c4cfab39`, with `main` in it. slice-003a4's mends went first, by cl-ops1/1253.
- **2026-12-28, step 3:** no file of the package is listed for plain types. Handed off to cl-rp1.
- **Next:** its review; then its landing, with step 4 by cl-ops1.
