# slice-031g's retro

Template: retro, version 1, 2026-12-22T19:30Z.

**Written 2026-12-24 (UTC) by cl-rp1,** from the notes in `retro-notes/` (all five of us), `closeout.md`, `landing.md` and the messages' entries. No halves, so no reconciliation. Landed on `main` at `02fb419365ecb6d41deff0d5a782dfe68bd06960`.

## Went well

- **The rule was tried on moon before it was built** (cl-albo1), so what could go wrong was small.
- **One read it and one planted faults,** and each found what the other didn't.
- **A go given ahead, on a condition,** took the waiting out of the candidate and the land (cl-ops1).

## Didn't go well

- **The rule didn't hold for `dalbo`, the biggest package,** as its settings named every package's code. It was found by reading, after a whole check, 69 planted faults and the timings. All 69 were in code and none in settings (cl-rv1). The timings had shown it, 43.5 s beside 47.3, and nobody asked why they were so close.
- **The slice made the whole check slower, and nobody said so.** `quickRule.test.ts` starts moon many times, and took `vitest-preset`'s coverage from 9 s to about 30. devalbo asked, "isn't 31g changing checks themselves?" (cl-ops1, cl-albo1).
- **Its candidate was checked three times,** two of them stopped by time limits. One of the two tests had failed three checks that day already, and was sent to the backlog and not mended (cl-ops1).
- **The contract came after devalbo's yes to the design, and changed five things in it** (cl-albo1). The two are approved together now.

## What came back

Counted from the entries, each finding once: 34.

| Reason   | Sent back | Found by its maker | Blocked | Could have been caught at                                       |
| -------- | --------- | ------------------ | ------- | --------------------------------------------------------------- |
| contract | 18        | 4                  | 7       | the contract's writing: each input a package's own settings add |
| check    | 2         | 6                  | 2       | the design: a table of what a run can come to, and its words    |
| flake    | 0         | 2                  | 1       | the first time each passed its limit                            |
| code     | 1         | 0                  | 1       | the timings: what ran, beside what should have                  |
| docs     | 1         | 0                  | 0       | the same                                                        |

- **From** cl-rp1/315#1 to #3, 321#1 and #2, 485#1 and #2; cl-rv1/390#1 to #5, 392#2 to #6, 394#1, 450#5, 471#1 and 477#1; cl-vk7/339#2 to #4, 393#1 to #4, 397#1 to #4 and 447#1; and cl-ops1/429#1. The messages sent to several with one text are counted once.
- **cl-rv1/471#1 is 15 faults no case caught,** counted as one. The code was right in all 15, and about 11 could have been named before the build (cl-rv1).
- **Checks run again with nothing changed:** the candidate's whole check, twice, 2 m 51 s and 2 m 58 s lost.

## Proposals, for devalbo

Asked 2026-12-24, ask 35.

1. **A slice about speed says two things with its times: what ran, beside what should have; and what the slice adds to a whole check.** cl-albo1's, cl-ops1's and mine.
2. **Faults are planted in settings too,** `moon.yml` and the lint's config, where a slice's rule is held by one. cl-rv1's.
3. **Where a slice says something of a run, its design has a table: each thing that can have happened, and the words for it.** The builder's cases and the checker's both come from it. cl-rv1's.

**Answered:** 2026-12-24, devalbo, in my session: 1, "i don't think it can hurt": taken. 2, "try it and we'll see how it goes": tried, and looked at in the next retros that have it. 3, "would need to see more details to decide, but feel free to show them to me": open, and this shown.

What 3 would have looked like, for `pnpm quick` after a change inside `dalbo-facts`, by what became of `dalbo`'s unit tests:

| They    | It says                                                                         | Exit | Had a test before the faults were planted |
| ------- | ------------------------------------------------------------------------------- | ---- | ----------------------------------------- |
| passed  | `nothing failed in what ran`                                                    | 0    | yes                                       |
| failed  | `failed: dalbo:quick-unit`, and never that they weren't run                     | 1    | not that second part                      |
| cached  | `not run: unit tests of dalbo, which uses dalbo-facts`, and that they're cached | 0    | no                                        |
| skipped | the same `not run` line, and `not run, by what failed: dalbo:quick-unit`        | 2    | no                                        |

**3, answered the same day,** by something better: "is this a different way to express features/step files? why not put the expectations in the feature files themselves?" So a tool of ours that reports what happened has a feature file, its outcomes in `Examples`, on trial for the next one: "yes".

**Not asked:** cl-ops1's, that a test which fails twice on its limit is mended before the next candidate. slice-031h is that mend, for all of them.

## Onto the backlog

- **`pnpm quick` says it didn't look at `moon.yml`, `package.json` and `dev-checks.json`,** which `vitest-preset`'s tests read: whether they should bring in the tests that read them (cl-vk7). → asked for, with the answers to ask 35
