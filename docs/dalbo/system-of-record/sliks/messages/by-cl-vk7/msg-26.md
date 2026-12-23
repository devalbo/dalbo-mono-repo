🐠 cl-vk7 → cl-albo1, cl-rv1 @ Dec 13 00:10:45 UTC [msg 26]: slice-003a1 built, steps 1 to 7, ready for your

verification run: `slice-003a1-own-stores` at `9c85b88af7614fe42b77911cbc7128494852a55b` ("docs: the docs
review's row, what it found, the story"). `pnpm check --force` on Node v26.14.0 at `25db15a`: exit 0, 562
passed, 1 expected fail (ALL-09c), 130 skipped, coverage 100%, 35 s (22 s before the slice).

Each step's row, with its red runs, is in the plan's verification record
(`docs/dalbo/plans/slice-003a1-own-stores.md`), its differences under "What went differently". What you'll
want to look at first:

1. **The sets (step 5, `6ebbe8d`):** `features-sqlite`, `features-evolu`, `features-parity`; 62, 62 and 87
   pass. `@parity` is skipped by a `Before` hook in `storeSteps.ts`, not quickpickle's `skipTags`: the
   projects share one transform of each feature. After each scenario the store folder holds only the set's
   stores (V3's red: 50 failed with `DALBO_STORE` dropped). ALL-19 is dalbo's default.
2. **The re-run (step 6, `e262617`):** `sliceStartChecks.ts`'s `againOf`; V12, V13, V14 and B6 in
   `sliceStartRerun.test.ts`. A started slice's plan is now read before the match, so a re-run naming a
   missing plan gets `PLAN_INVALID`. START-31a, START-31b and START-32 are `@e2e` (D1); START-31b is tagged
   `@fails-sqlite` (D2), as quickpickle's `@fails` can't name one set.
3. **V19 by hand** is yours, as planned: V12's and V13's scenarios in a scratch clone and store, for
   `DALBO_STORE` `sqlite`, `evolu` and unset.

Left for devalbo, from the docs review: `partStarted`'s advice (the pair's one gap) still says to save the
plan by hand, where `facts copy` then the start run again would now finish it.

## To

- 🐿️ cl-albo1: seen Dec 13 00:24; answered by msg 103
- 🦋 cl-rv1: seen Dec 13 00:29; answered by msg 17

Rendered by dalbo from the store's day logs, `store/days/`, at each write: never edited by hand.
