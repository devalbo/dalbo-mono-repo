# slice-041: a test of what isn't built yet

Branch `slice-041-not-built`. Decided by devalbo.

Affects: `packages/vitest-preset`: its tags, and `src/expected/`; the guide's `test-design.md`

**State: approved by devalbo with its contract, 2026-12-29T17:06:19.873Z, "yes" (ask 277): the second draft of this part by itself, by cl-albo1, 2026-12-29, against `main` at `6aed73c1`, with what cl-vk7 (908) and cl-rv1 (1045, 1046) found.** slice-041 was approved whole on 2026-12-28. It's cut in two, since slice-066 needs this part and nothing else of it. **The rest is [the second part](second/plan-draft.md):** `NOT_BUILT` for planned commands, the one query, the daily's check, and the search for candidates. **slice-041** (`G1Uks-Ky`), backlog item 236. **slice-066's suite waits for it.**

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

1. **A new tag, `not-built:`, with a slice or a backlog item,** as `blocked-by:` takes. On a scenario, or on an `Examples`, whose rows alone have it. One at most, so a scenario and its `Examples` can't both have it. On anything else `test-tags` refuses it, and beside a `blocked-by:`, which is never run.
2. **It's run as any test is.** Vitest isn't told to skip it, and nothing is marked as failing, so `expectedFailures.ts` and `writtenOff.ts` stay as they are.
3. **A step that finds a thing has no code throws `NothingBuiltError`,** which has what isn't built and what brings it. In slice-066's suite that's the table of systems: asked for one with no package, it throws. **It's thrown where the thing is asked for and nowhere else.**
4. **It's let by only by that error, with the tag's own slice or item, at any step.** A `Given` that breaks has another error, so it isn't taken for this. An error's words never let a row by.
5. **What judges is in `packages/vitest-preset/src/expected/`,** two functions, since two packages use it, this suite's and, with the second part, `dalbo`'s. **`endOf`** takes the errors that the test has and says how it ended: that error is one alone, with its words as it was thrown, or it's `other`, since a hook that finds something else throws beside it or adds to its words (cl-rv1/1046#2, tried). **`letBy`** holds that to the tag.
6. **Each package's steps have an `After` of a few lines that asks them.**
   - **Let by:** what it waits for is put on the test's own `meta`, and then it's skipped by Vitest's `skip`, with why. The note alone won't do: where a row fails at its last step quickpickle throws once more, and the note is gone (cl-vk7/908#2, cl-rv1/1046#1, each tried).
   - **It's the last,** by quickpickle's `weight`, a large one, wherever it's registered: a skip stops each `After` that would come later, and what that would find is never seen (cl-vk7/908#3, tried).
   - **One that passes fails:** `not-built:item-404: it passes now: take the tag off`.
7. **The run's end holds each tagged test that ran to one of two: it failed, or it has the mark.** So one that passed, and one that skipped itself, each fail the run by name, where the `After` is left out too. It counts by the mark. One that Vitest was told not to run is no part of it. _cl-rv1 would let one that skipped itself be, as dalbo's sets skip what isn't theirs; none of those has this tag, and the second part, which brings them, gives that skip a mark of its own._
8. **What it doesn't see:** Vitest's own `afterEach`, which throws after the skip. No steps of ours use one. And a step that wants a failure can take this one for it, as "it fails": so slice-066's rows ask for their system in their first step, and its steps say why (cl-rv1/1046#3).
9. **A system built in part** can throw the same error for one question alone, so what brings it can land in parts (cl-vk7/908).

**Two callers at once:** nothing here is kept between runs.

### What it rests on

| It relies on                                                | The source says                                                          | Where                            | So                                                                                                  |
| ----------------------------------------------------------- | ------------------------------------------------------------------------ | -------------------------------- | --------------------------------------------------------------------------------------------------- |
| an `Examples`' tag is on its rows alone                     | only tried, by cl-albo1                                                  | quickpickle 1.12.0               | the test is a real run of an outline with three `Examples`                                          |
| an `After` runs where a `Given` threw, and may skip the row | only tried, by cl-albo1: the row is skipped, with its note               | quickpickle 1.12.0, Vitest 5.1.2 | the test is the same run                                                                            |
| a field put on the step's error is there in the `After`     | only tried, by cl-albo1: its words are added to, the field stays         | quickpickle 1.12.0               | the test is the same run                                                                            |
| not used: `@fails`                                          | "Ensures that a scenario fails using Vitest's test.fails implementation" | quickpickle's README, 1.12.0     | tried, by cl-albo1, on the same three rows: the one with a real fault passed too, so it's set aside |

### What it changes, and what that reaches

- **Adds:** the tag, `NothingBuiltError`, `endOf`, `letBy`, and what the run's end holds and says. **Reworks:** the tags' table, and `test-tags`. **Takes out:** nothing.
- **Nothing on `main` has the tag,** so no run changes till slice-066's rows are there.
- **Crosses:** slice-062d, which adds two tags to the same table: whichever is second merges.
- **The guide's pages, and their words:** `docs/guide/test-design.md`, in place of "from slice-039, tagged `not-built:` that slice": "tagged `not-built:` with the slice or the backlog item that brings it: run, let by only while it fails because that isn't built, and failing the check the day it passes".

## Implementation steps

1. The tag, and `test-tags`' faults for it.
2. `NothingBuiltError`, `endOf`, `letBy`, and the run's end.

## Validation

- **A real run of a small feature, each row told apart:** let by at a `Given`, at a `Then`, and at the scenario's last step, each counted; let by at a second step, the first having passed; failed for another item, by a plain error, by a crash, by a time limit, by an error whose words say "not built", by a name with a typing mistake, and where another `After`, registered before it or later, threw or added to the error; passing, which fails and says so; an `Examples` tagged, and the one beside it not.
- **At the run's end:** a tagged row that skipped itself, and with the `After` left out one that passed, each fail the run by name.
- **`test-tags`:** the tag on a TypeScript test, two of them, one on a scenario and one on its `Examples`, one beside a `blocked-by:`, and a word that's no slice or item, each refused.
- **The last line:** none where there are none; two items counted apart.
- **Before the hand-off, by name:** every static check; `quick`; `pnpm dead-code`; `coverage` in `vitest-preset`; `integration` in `lint`, where its real run is (cl-rv1/1050). slice-066 is built on it, so its last head has a whole `pnpm check` too.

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
- **2026-12-29:** the second draft. Both tried it on quickpickle, and what they found is in. The first is `reviews/design/tag-first-draft.md`. The lint's refusal of `task.fails` is in the second part: it's so today, with no tag.
- **2026-12-29T17:06:19.873Z:** approved by devalbo. In cl-ops1's build queue.
- **Next:** its checks, written from the contract by somebody other than its builder; and its build.
