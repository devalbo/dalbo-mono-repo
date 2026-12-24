# slice-038d: a busy machine fails no test, and property tests run on the candidate

Branch `slice-038d-limits`. Decided by devalbo.

Affects: `packages/vitest-preset`: `src/preset.ts`, `src/daily/` and `src/quick/`; the root's `check`; the property tests' own limits, and the scenarios' in `packages/dalbo`; `AGENTS.md`

**State: set aside** 2026-12-24 (UTC) by devalbo, never added to dalbo, so the id is [the secrets'](038d-secrets.plan-draft.md) now: "i'd rather try a slice to integrate the bfg way and not just up the numbers like 38d". [slice-031h](../slice-031h/plan-draft.md) is that slice; property tests out of `pnpm check` is backlog item 272.

## Why this slice

On 2026-12-24 `pendingKept.test.ts` stopped four checks on its 60 s limit, two of them slice-031g's whole check, at 3 to 15 minutes each. By itself it takes 3 to 10 s. Nothing was wrong but the limit.

## Interview

- devalbo, 2026-12-24, to cl-ops1: "why do we have time limits?"; then "yes" to a limit being there to catch a hang, and set far above what the test takes.
- devalbo, the same day: "what about moving property tests to the dailies"; "what are the check levels builders could use?"; then "yes, send suggestion to albo1" to `pnpm check` leaving them out, with `pnpm check:all` and `pnpm daily` running them still.

## Goal

no test fails on its own time limit because the machine is busy, and a builder's check is shorter, with nothing reaching `main` untried. dalbo's own limits, as the 10 s it waits for a store's lock, stay as they are.

## Done when

- [ ] **A unit test has 1 minute; an integration, property or seams test has 5; a scenario's step 5, and a whole scenario 10.** A hook has the same as its kind's tests.
- [ ] **No test has a shorter limit of its own;** a longer one stays, with why.
- [ ] **`pnpm check` doesn't run `property`;** `pnpm check:all` and `pnpm daily` do, with as many cases as now.
- [ ] **`property` is the one check allowed in `check:all` alone,** by name; another is refused as today.
- [ ] **`pnpm quick` names `property` as waiting for the candidate,** and still runs a property test that's been edited.
- [ ] The docs in the same commits: `AGENTS.md`'s list of checks and the README; on `records`, `test-design.md`, `processes/building.md`, `merging.md` and the check estimates.

## Design and contracts

### The subslices

One slice, whole: a builder, and one reviewer who isn't the builder, both named at its kickoff.

### The design

1. **A limit catches a test that hangs; it doesn't judge speed.** So it's well over what the slowest takes in an ordinary whole check, and never worked out from how many cases there are. No fewer cases, to fit one.

   | Kind, wherever it is                | Limit now                           | What's been seen                                                            | Limit then          |
   | ----------------------------------- | ----------------------------------- | --------------------------------------------------------------------------- | ------------------- |
   | unit                                | 15 s; three have 60 s               | `timings.test.ts` past 15 s, 2026-12-24                                     | 1 m                 |
   | integration, every package's        | 15 s, or 1 to 3 m in about 20 files | 72 s, `commandsRecorded.test.ts`; `store-tests`' `allThree.test.ts` past 15 | 5 m                 |
   | property                            | 15 s, 60 s, 2 m                     | `pendingKept.test.ts` past 60 s; `parityLooks.test.ts` past 15              | 5 m                 |
   | seams                               | 15 s                                | 6.5 s                                                                       | 5 m                 |
   | a scenario's step, and the scenario | 60 s, and 2 m                       | ADD-05's step past 60 s                                                     | 5 m, and 10 m       |
   | `txNumbers`, `rebuildKeepsFacts`    | 15 m, and 10 m                      | 68 s, one of the two                                                        | as they are         |
   | QUICK-01                            | 10 s for each start of moon         | past 15 s once, before it had this                                          | as it is, if longer |

2. **A kind's limit is in one place,** `packages/vitest-preset/src/preset.ts`, for its tests and its hooks, and goes by the run's kind, whatever the test starts. The scenarios' two come from there too. `SPAWNS_MS` and the like go from about 20 files; a test has its own only to be longer.
3. **`property` leaves `check` and stays in `check:all`.** `in-one-alone` refuses that today (slice-038a), so `devCheck.contract.ts` has it by name: "In one of `check` and `check:all` and not the other, but for the scenarios' two, which are the problem above, and `property`, which waits for the candidate (slice-038d)." In `check` alone, it's refused still.
   **`pnpm quick` would stop naming it,** since it works out what it left out from `check`'s names (cl-vk7/457#1). So it's given `check:all`'s too, and what's in that one alone is said by itself:

   ```text
   not run: integration; seams; 495 scenarios
   not run till the candidate: property
   pnpm check runs all of it but property, which pnpm check:all runs
   ```

4. **They stay before `main`, and not in the daily alone.** They hold that nothing written is lost, and a fault there would be on `main` for up to a day, with slices built on it.
5. **A slice that changes how facts are written, read or kept runs them itself** before its hand-off, `npx moon run :property`, and says so. **What it costs:** another slice may hand off a fault only they find, and the candidate meets it.
6. **`quickRule.test.ts` is looked at:** it starts moon many times, and `vitest-preset`'s coverage went from 9 s to about 30 in slice-031g's whole checks (cl-ops1/431). Its time by itself is written down here; shortened only where no case is lost.
7. **Tests getting slower is the daily's to show,** as a number to read and never a failure.

### What it changes, and what that reaches

- **Changes:** `vitest-preset` (`src/preset.ts`, `src/daily`, `src/quick`), the root's `package.json`, `dev-checks.json`, and the tests' own limits in `dalbo` and `store-tests`, about 20 files.
- **Reaches:** every package's tests, by their limit alone.
- **Crosses:** slices 023a, 023e and 040, in the root's `package.json` and `DEV_CHECK_TYPES`; it lands before them all, and before slice-023c, whose whole check failed twice on limits.

## Implementation steps

1. The limits, each kind's in one place.
2. `property` out of `check`, `in-one-alone`'s exception, and what `pnpm quick` says.
3. `quickRule.test.ts` timed, and shortened if it can be.

## Validation

Unit tests: each kind's limit; `property` in `check:all` alone passes, `lint` in `check:all` alone is refused, and so is `property` in `check` alone. Then `pnpm check`, and `pnpm check:all` once, on its candidate, with other checks running beside it as they usually are.

## Timings

`pnpm check` before and after, and `quickRule.test.ts` by itself.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24 (UTC):** drafted by cl-albo1.
- **2026-12-24 (UTC), the second version:** cl-ops1/443's three and 445#4, and cl-vk7/457's five, are in. Both say yes once they are.
- **Next:** devalbo's yes; added and started; cl-rp1 reads it as it reviews.
