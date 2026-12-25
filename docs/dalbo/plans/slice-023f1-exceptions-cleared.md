# slice-023f1: no package is an exception to the shared settings

Branch `slice-023f1-exceptions-cleared`. Decided by devalbo.

Affects: `config-conventions.approved.json`; the `tsconfig.json` of `packages/dalbo` and `packages/store-tests`; `src/recording/scrub.ts`, and five test files, in `packages/dalbo`

**State: approved** 2026-12-24 (UTC) by devalbo: "yes", asked "Do you approve the plans for slices 023f and 023f1?", at blob `3c0a208c7b0e45784882456e17338255401a896e`. Agreed before that by cl-rp1 (508) and cl-ops1 (425). Drafted by cl-albo1. Part of [slice-023f](slice-023f-config-convention.md), and **follows it immediately, and lands with it** (devalbo, 2026-12-24: "which follows it immediately", "and they land together"): started from slice-023f's branch once that's signed off, by the same builder, and merged back into it. One candidate for both, so `main` never has a row.

## Why this slice

slice-023f turns on every setting for every package, and lists the two packages that can't take two of them yet. A listed exception is code the setting doesn't hold.

## Interview

- devalbo, 2026-12-24, asked whether slice-023f turns on all of bfg's stricter settings: "yes, and there should be a slice 23f1 to get the counts to zero".
- devalbo, the same day, of slice-023c1, the same kind of slice: "acceptance criteria for that would be the check detects nothing and no checks are impacted".

## Goal

the list of exceptions is empty, and no check is impacted.

## Done when

- [x] **`config-conventions.approved.json` has no rows,** and the check finds nothing. _Shown by:_ `config-by-convention ✓: 10 packages, set up alike but for the 0 approved`.
- [ ] **No check is impacted:** `pnpm check:all` passes with the same checks in it; no approved list has a row more or a count raised; coverage is at 100% still.
- [x] **Each listed file it edits has no naked type left:** `scrub.ts` has 10. _Shown by:_ `naked-types` passes with six rows off.

## Design and contracts

### The subslices

One slice, whole: a builder, and one reviewer who isn't the builder, both named at its kickoff.

### The design

1. **What there is,** on `main` at `b13771a6`; the builder goes by the list on the day:
   - `exactOptionalPropertyTypes`: 7 errors in `packages/dalbo`, one in `src/recording/scrub.ts` and six in four test files; `packages/store-tests` has the one in `scrub.ts` again, since it compiles it.
   - `allowUnreachableCode` off: 1, in `tests/integration/steps/storeVersionSteps.ts`.
2. **An optional field is left out where there's nothing to give,** and `undefined` isn't added to its type to quiet the compiler, unless being `undefined` means something there, said beside it.
3. **Each row goes with the setting it's for,** in one commit.

**And the six files nobody type-checks today** (cl-rp1/508#3), told to devalbo as part of this as they approved it: five of `packages/dalbo`'s Vitest configs and `packages/store-sqlite/drizzle.config.ts`. slice-023f puts them in; whatever they then show is mended here.

## Implementation steps

1. `scrub.ts`, its error and its 10 naked types; `store-tests`' row.
2. The tests' six, and the unreachable line; `dalbo`'s rows.

## Validation

`pnpm check` after each step, and `pnpm check:all` once, on the one candidate it shares with slice-023f.

## Timings

None expected to change.

## Verification record

What the builder went by, on `main` at `6499ecac`: nine errors, the eight and the one the design lists. Six listed files are edited, with 66 naked types between them, and all 66 are gone with their rows. The six files nobody type-checked have no errors.

The whole `pnpm check` passed at `51fa246623f732b057f98d8c8bd1c82fc1078147`, 59 tasks, on slices 023f and 023f1 together. `check:all` is the candidate's.

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

- **The two steps are one commit:** `store-tests`' one error is `scrub.ts`'s, so its row goes with `dalbo`'s.
- **`mustBe` is a test helper more:** a migration that has to be there is itself, or a throw that names it. Before, one that wasn't there gave `undefined`, and `zipWith` took its own default without a word.
- **`storeVersionSteps.ts` reads the config through a schema,** where it narrowed it by hand: its naked types couldn't go without it. Over the six files, 10 smells fewer.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24 (UTC):** asked for by devalbo; drafted by cl-albo1.
- **2026-12-24 (UTC):** approved by devalbo.
- **Next:** started from slice-023f's branch, once that's signed off.
