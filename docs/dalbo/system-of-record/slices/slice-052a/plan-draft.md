# slice-052a: dalbo's integration tests have no plain string or number as a type

Branch `slice-052a-steps-plain`. Decided by devalbo.

Affects: 32 files in `packages/dalbo/tests/integration/`, most of them the scenarios' steps; `naked-types.approved.json`, and the other two lists where a count falls

**State: approved by devalbo,** 2026-12-28 (UTC), "52a - approved"; the first version, by cl-albo1, read against `main` at `45c323c3`. slice-052a, `m0nj7lNi`. Its branch is cut from `main` when its build starts.

## Why this slice

327 plain strings and numbers in the code the scenarios run by, `txSteps.ts` alone 50. A step takes words from a feature and hands them to dalbo: with no brand, one kind of word passes for another, and a scenario tests something else than it says.

## Interview

- devalbo, 2026-12-28: "rp1 is getting low on smell reduction slices... we have slices/subslices we can hand over to ops1 for rp1 to work on, right?"; then "yes" to adding this.
- devalbo, 2026-12-27: "it can maybe combine with earlier smell reduction slices/merge candidates because they should stack up nicely because no changes in behavior"; and "yes", that what a script can do goes by type, and what has to be read goes by section.

## Goal

What a step takes from a feature is read once, into what it is, and is that from there on.

## Done when

- [ ] **None of the 32 files has a plain type left,** and their rows are gone.
- [ ] **No scenario says anything else than it did:** no feature file is changed, and each runs the same steps.
- [ ] **Any other smell on a line that's changed is put right there;** no count has risen, and none is loosened.

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't the builder.

### The design

1. **A brand that's there is used,** from `dalbo-brands`, `dalbo-facts` or dalbo's own: a slice's id in a step is a `SliceId`. A new one is made only where nothing says what the word is, beside the steps, and never in `src/`.
2. **The words are read where the step takes them,** by the schema's `.parse()`, and nowhere after.
3. **A word that's wrong on purpose,** as a scenario of a refusal has, is `typed` text, by a brand that says so, and isn't parsed as what it isn't.
4. **What's left for others:** the test helpers, `packages/dalbo/tests/helpers/`, 295 in 41 files, are the next piece. A helper's own type isn't changed here: where one takes a plain string, a step's branded word goes in as it is.
5. **Left, as each is done over the whole repo at once:**
   - **the imports,** and `entry-exported-in-tests`: slice-051's;
   - **`prefer-strict-equal`, `await-stands-alone`, `prefer-expect-resolves`, `no-await-expression-member` and `no-defaults`:** slice-064a's codemods. A line changed for another reason has them put right where it's changed.
   - **what's in slice-023k's bucket for later.**

### What it changes, and what that reaches

- **Adds:** a few brands of the steps' own. **Reworks:** the steps. **Takes out:** 32 rows.
- **Crosses:** slices 033d, 045d, 060 and 061, each of which may add steps: a file of theirs that's changed here has a conflict for whoever lands second. The files are looked at with cl-ops1 as it starts, and those in a branch about to land are done last.
- **The guide's pages, and their words:** none; `style-guide.md` says it already.

## Implementation steps

1. The steps, a folder at a time: `sliks`, `secretsScan`, `storeHeld`, then the rest.
2. The integration tests that aren't scenarios.

## Validation

- **As many scenarios pass as before, by their titles,** on every store they ran on.
- **In ten changed steps, the word it takes is changed in a scratch copy of the feature,** and each scenario fails: a step that stopped using its word would pass.
- `pnpm check`.

## Timings

By slices 055c to 055f a section took minutes to clean and longer to check. Said again at the hand-off.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28 (UTC):** asked for by devalbo, added, drafted, counted.
- **2026-12-28 (UTC):** approved by devalbo, "52a - approved", and handed to cl-ops1's build queue.
- **Next:** its build.
