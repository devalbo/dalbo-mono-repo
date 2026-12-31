# slice-062k: the stores' joint tests lose their repeats, and two writers on SQLite are made to meet

Branch `slice-062k-store-tests-repeats`. Decided by devalbo.

Affects: `packages/store-tests`, its features, its integration tests and its README

**State: approved by devalbo, 2026-12-31T15:07:28.006Z, "yes", with STORE-01's later rows kept, 2(a) (ask 348). By cl-albo1, 2026-12-31 (UTC), read against `main` at `d7c4090ebf060a411f3b00ddad870cf367920db8`. Nobody else has read it.** slice-062k, `8Yps7jrK`, a part of slice-062. Nobody owns it.

## Why this slice

A daily does the same meeting of two dalbos 31 times on each store and set of stores, hoping to catch them at a bad moment. STORE-04 and STORE-36 alone are 391 s of the 800 s that the stores' joint tests take in a daily. A meeting that's made to happen finds the same fault more surely, and 300 of them on SQLite take about half a second.

## Interview

- devalbo, 2026-12-31 between 14:10 and 14:25 (UTC), picked from options in cl-ops1's session (1729), of STORE-04 and STORE-36: "Drop the repeats"; of STORE-01 and STORE-05: "Yes, drop those too".
- devalbo, 2026-12-30T13:15:45.125Z: "have another clanker question the utility of each of the tests inside it, as well as look for shared setup/teardown that might limit some of the "busyness" of the test suite". That's [cl-vk7's page](../slice-062d/store-tests-questioned.by-cl-vk7.md), where the figures here are from.

## Goal

Every run does each of these once on each store, the daily too, and a fault in how SQLite's writers take turns is found more surely than it is now.

## Done when

- [ ] **STORE-04, STORE-05 and STORE-36 have one row for each store, or set of stores,** and STORE-01 keeps all of its rows (Design 2).
- [ ] **A new test on SQLite stops one dalbo between its read and its write while another writes, 300 times,** and finds a store that decides by an old reading.
- [ ] **What each repeat was for is written down, with the test that holds it now.** Where none does, devalbo is asked before it's taken out.
- [ ] **Nothing is left that only the repeats used.**

## Design and contracts

1. **STORE-04, 05 and 36: only the first row of each store stays.** Their later rows do the same thing again, and meet by chance.
2. **STORE-01's later rows stay: they aren't the same thing again,** as devalbo had been told they were. Its first try kills dalbo at three places: before the write, once the write is seen on the disk, and once it's done. Each later try kills it at another moment of the write, spread evenly over it, so together they look between those places, and nothing else does for one store by itself. cl-vk7 planted no fault for STORE-01, so nobody knows what they'd catch.
   - (a) **Taken: they stay,** daily and in a whole check, as now. They're 77 s of a daily's 800 s of test time, and none of an ordinary check's.
   - (b) Not taken: they go, and a dalbo killed at any other moment of a write is tried by nothing.
3. **The meeting that's made to happen is on SQLite alone.** 300 take about 0.55 s there, and about 27 s on the JSON store and 22.5 s on Evolu. I-MEETING-01 and 02 hold one each on all three already, and one is enough for a store that's always wrong. The 300 are for one that's wrong now and then: with a fault planted once in a hundred writes, a run of 300 found it 6 times, and another found it none. **So the test says in its words that it can miss one.** How it's written is the builder's.
4. **The code that counts tries stays** for STORE-01, and `tests/unit/tries.test.ts` holds that scenario's rows alone.

**Adds:** one test. **Reworks:** the README's lines on tries; `tries.test.ts`. **Takes out:** 51 rows: 18 of STORE-04, 9 of STORE-05 and 24 of STORE-36, less what the builder finds is needed.

**Reaches:** the counts kept of each run's tests, which fall, by these ids alone. **Crosses:** slice-057p is in `store-sqlite` and `store-evolu`, and not in this package's features.

**Not in it:** C-KEEPING-04's bad row and a second dalbo that loads no Vitest, both from cl-vk7's page.

**The guide's pages:** none.

### What it rests on

Nothing outside our own code.

## Implementation steps

1. **What each repeat was for,** from slice-062d's plan and its reviews.
2. **The new test,** seen to fail on cl-vk7's two planted faults: a store that always decides by an old reading, and one that does once in a hundred writes.
3. **The rows, and what only they used.**

## Validation

- The new test 20 times over on the right code: it never fails.
- `pnpm tests:list` before and after: the rows named here are gone, and no other.
- The hand-off's checks, by the guide's merging 1, with the package's daily run once, for the rows it has now.

**Two callers at once** is what the slice is about.

## Timings

None is asked for.

## Verification record

| What | Command | Result | When |
| ---- | ------- | ------ | ---- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- 2026-12-31, cl-albo1: added and drafted, from cl-ops1/1729. Reading the scenarios showed that STORE-01's later rows each kill dalbo at a moment of its own. Next: devalbo's answer on those, then approval.
- 2026-12-31T15:07:28.006Z, devalbo: approved, with STORE-01's rows kept. Next: cl-ops1's build queue.
