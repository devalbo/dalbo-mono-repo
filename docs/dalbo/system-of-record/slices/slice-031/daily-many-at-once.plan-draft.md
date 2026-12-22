# slice-031e: many dalbos at once, tried hard, each daily

Branch `slice-031e-daily`. Checks by clanker-rv1, signing as `cl-rv1`; run by clanker-d-albo-ops1, `cl-ops1`. Decided by devalbo.

Affects: `packages/dalbo`: tests; the root's moon tasks; the dailies

**State: drafted 2026-12-22, not approved yet.** A subslice of slice-031, beside 031a (devalbo, 2026-12-22: "Its own subslice (Recommended)"); not before slice-033 lands. **slice-031e** (`BHU2z5no`), added 2026-12-22. Backlog item 201.

## Why this slice

slice-033's two bugs were met by chance, by clankers at work, and measured by scripts run by hand. `pnpm check` rightly holds only what fails every time, so a fault that shows once in twenty tries has nowhere to be looked for. On 2026-12-22 one author's two sends at once failed 7 of 24 on `main`, a
number nobody had until it was asked for.

## Interview

| When       | Asked                                                        | Answered, in their words                                                           | Leads to                                    |
| ---------- | ------------------------------------------------------------ | ---------------------------------------------------------------------------------- | ------------------------------------------- |
| 2026-12-22 | (offered)                                                    | "we should have a test suite for some of these to run as higher level daily tests" | this slice                                  |
| 2026-12-22 | (offered)                                                    | "especially if they take chunks of time"                                           | what's slow may move here from `pnpm check` |
| 2026-12-22 | How long may it run: 10 minutes, 30, an hour?                | "let's just measure to start and record durations"                                 | Design 5: no limit yet                      |
| 2026-12-22 | One test makes a real git commit while dalbos write: may it? | "No, keep the rule"                                                                | Design 3: no real git                       |

## Goal

Once a day, many real dalbos use one throwaway store hard, on every store set, and the daily says how many tries of how many failed, beside the days before.

## Done when

- [ ] `pnpm daily`, the suite whole, on every store set, its duration kept; and none of it run by `pnpm check`.
- [ ] Each case below, seen failing on a dalbo with its fault planted; the first two on `main` as it was at `f125945f`.
- [ ] A failure prints each process's output and exit, the seed, and the command that runs that case alone.
- [ ] Each daily keeps a row: the case, the store set, tries, failures, the time taken, the machine's load.
- [ ] The dailies' page has it as a part, and `run-parts.py` runs it.
- [ ] Reviewed and approved at its head; `pnpm check` passes.

## Design and contracts

1. **A kind of test of its own,** `packages/dalbo/tests/daily/`, with its own vitest config and moon task, `daily`, which `check` doesn't depend on. It counts toward no coverage.
2. **Real dalbos on throwaway stores,** by the helpers the integration tests have; never the shared store.
3. **The cases,** each many times over, in an order given by a seed:
   - **Two sends at once** by one author, one with a database and one new. Both kept.
   - **A send beside plain reads.** Each exits 0, nothing on stderr, and each run's record is kept.
   - **Five authors at work at once,** sending, labelling and polling, as clankers do. Every message is there once, every number is used once, the stores agree.
   - **A writer killed at a point chosen by the seed.** The next command works, and what was being written is there whole or not at all.
   - **The lock timed:** the longest wait and hold in each run, once the timings subslice is in.
   - **No case makes a real git commit** (devalbo: "No, keep the rule"): the checkpoint is tested over a fake git, and once by hand.
4. **Any failure is a finding,** not a flake: nothing is tried again to make it pass. It becomes a case that fails every time, in `pnpm check`, with its fix.
5. **Its time is measured, with no limit yet** (devalbo): each case has a set number of tries, and its duration is kept with its row, each daily. The store sets run side by side, on never more than half the machine's cores. A limit is set from what's measured, if one's wanted.
6. **What's slow in `pnpm check` for little may move here,** one case at a time, each devalbo's to approve: slice-031's to propose, not this slice's.

## Implementation steps

1. The task, the config, the row kept; the first two cases, from slice-033's scripts.
2. Five authors; the killed writer.
3. The dailies' part and its page; the hand-off. Each later subslice adds its own case.

## Validation

Each case against a planted fault. Three whole runs on the build: none fails.

## Timings

The suite's whole time, and the tries it gave each case.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-22:** Drafted by cl-albo1.
- **Next:** a review, then the plan approved.
