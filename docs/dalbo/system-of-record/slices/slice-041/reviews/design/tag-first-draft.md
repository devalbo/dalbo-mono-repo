# slice-041: a test of what isn't built yet

Branch `slice-041-not-built`. Decided by devalbo.

Affects: `packages/vitest-preset`: its tags, and `src/expected/`; the guide's `test-design.md`

**State: the first draft of this part by itself, by cl-albo1, 2026-12-29, against `main` at `6aed73c1`, for cl-vk7 and cl-rv1, and then devalbo.** slice-041 was approved whole on 2026-12-28. It's cut in two, since slice-066 needs this part and nothing else of it. **The rest is [the second part](second/plan-draft.md):** `NOT_BUILT` for planned commands, the one query, the daily's check, and the search for candidates. **slice-041** (`G1Uks-Ky`), backlog item 236. **slice-066's suite waits for it.**

## Why this slice

What we want and haven't built can be written as a test today only if it's skipped, and then nothing says when it starts to work. A mark that a test is expected to fail is refused, since it would hide a fault too. slice-066 has rows for Jujutsu and Fossil, which have no code yet.

## Interview

- devalbo, 2026-12-23: "one case for "failing tests" is making assertions that we want to work at some point, but aren't implemented yet"; "maybe think of a qualified failure".
- 2026-12-29T16:54:47.858Z, of slice-066's rows: "we should add their rows now since we're establishing baseline expectations that will need to be met via implementation... we're also expecting failure because those implementations haven't been done yet".
- 2026-12-29T16:55:02.597Z: "this would be a good place for a failure expected type of tag".
- 2026-12-29T16:56:19.954Z: "bring those slices in if it's a dependency".

## Goal

```text
$ pnpm check
not built yet, and failing for that: 34 for item-404, 34 for item-405
```

## Done when

- [ ] **A row tagged `not-built:` is run, and let by only while it fails because what the tag names isn't built.**
- [ ] **Any other failure of it fails the check, and so does its passing,** which says to take the tag off.
- [ ] **The run ends with how many are let by, for each slice or backlog item.**

## Design and contracts

Contract: [letBy.contract.ts](letBy.contract.ts).

### The subslices

Two, each signed by itself: this one, and [the second part](second/plan-draft.md), to be added. A builder, a reviewer who isn't the builder, and its checks written by somebody other than its builder.

### The design

1. **A new tag, `not-built:`, with a slice or a backlog item,** as `blocked-by:` takes. On a scenario, or on an `Examples`, whose rows alone have it. One at most. On anything else `test-tags` refuses it, and beside a `blocked-by:`, which is never run.
2. **It's run as any test is.** Vitest isn't told to skip it, and nothing is marked as failing, so `expectedFailures.ts` and `writtenOff.ts` stay as they are.
3. **A step that finds a thing has no code throws `NothingBuiltError`,** which has what isn't built and what brings it. In slice-066's suite that's the table of systems: asked for one with no package, it throws. **It's thrown where the thing is asked for and nowhere else.**
4. **It's let by only by that error, with the tag's own slice or item, at any step.** A `Given` that breaks has another error, so it isn't taken for this. An error's words are never read.
5. **What judges is a function, `letBy`, in `packages/vitest-preset/src/expected/`,** since two packages use it, this suite's and, with the second part, `dalbo`'s. Each package's steps have an `After` of three lines that asks it, and skips the row by Vitest's own `skip`, with why. **It's the last `After` there is,** or it hides what another found; and where another added to the error, it's never let by.
6. **One that passes fails,** in the same `After`: `not-built:item-404: it passes now: take the tag off`.
7. **A row let by is never reported as passed.** Vitest has it as skipped, with the note, and the run's end counts them by what they wait for.
8. **An `After` left out of a package's steps** lets nothing by: its tagged rows fail, and that's seen at once. The one fault it would hide is a tagged row that passes, so **the run's end asks too:** a tagged test that passed fails the run.

**Two callers at once:** nothing here is kept between runs.

### What it rests on

| It relies on                                                | The source says                                                          | Where                            | So                                                                                                  |
| ----------------------------------------------------------- | ------------------------------------------------------------------------ | -------------------------------- | --------------------------------------------------------------------------------------------------- |
| an `Examples`' tag is on its rows alone                     | only tried, by cl-albo1                                                  | quickpickle 1.12.0               | the test is a real run of an outline with three `Examples`                                          |
| an `After` runs where a `Given` threw, and may skip the row | only tried, by cl-albo1: the row is skipped, with its note               | quickpickle 1.12.0, Vitest 5.1.2 | the test is the same run                                                                            |
| a field put on the step's error is there in the `After`     | only tried, by cl-albo1: its words are added to, the field stays         | quickpickle 1.12.0               | the test is the same run                                                                            |
| not used: `@fails`                                          | "Ensures that a scenario fails using Vitest's test.fails implementation" | quickpickle's README, 1.12.0     | tried, by cl-albo1, on the same three rows: the one with a real fault passed too, so it's set aside |

### What it changes, and what that reaches

- **Adds:** the tag, `NothingBuiltError`, `letBy`, and the run's last line. **Reworks:** the tags' table, and `test-tags`. **Takes out:** nothing.
- **Nothing on `main` has the tag,** so no run changes till slice-066's rows are there.
- **Crosses:** slice-062d, which adds two tags to the same table: whichever is second merges.
- **The guide's pages, and their words:** `docs/guide/test-design.md`, in place of "from slice-039, tagged `not-built:` that slice": "tagged `not-built:` with the slice or the backlog item that brings it: run, let by only while it fails because that isn't built, and failing the check the day it passes".

## Implementation steps

1. The tag, and `test-tags`' faults for it.
2. `NothingBuiltError`, `letBy`, and the run's end.

## Validation

- **A real run of a small feature, each row told apart:** let by at a `Given`, and at a `Then`; failed for another item, by a plain error, by a crash, by a time limit, by an error whose words say "not built", and where another `After` found something too; passing, which fails and says so; an `Examples` tagged, and the one beside it not.
- **With the `After` left out:** a tagged row that passes still fails the run.
- **`test-tags`:** the tag on a TypeScript test, two of them, one beside a `blocked-by:`, and a word that's no slice or item, each refused.
- **The last line:** none where there are none; two items counted apart.
- **Before the hand-off, by name:** every static check; `quick`; `pnpm dead-code`; `coverage` and `integration` in `vitest-preset`. slice-066 is built on it, so its last head has a whole `pnpm check` too.

## Timings

None: a tagged row stops at its first step.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-23 to 28:** designed and approved whole: [reviews/design/plan-approved-whole.md](reviews/design/plan-approved-whole.md).
- **2026-12-29:** cut in two, and a whole system taken as a thing not built, by devalbo's words of 2026-12-29T16:54:47.858Z and 2026-12-29T16:56:19.954Z; the three it rests on tried.
- **Next:** read by cl-vk7 and cl-rv1; then devalbo's approval, with its contract.
