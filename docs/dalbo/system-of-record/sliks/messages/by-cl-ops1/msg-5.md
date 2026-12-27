🐞 cl-ops1 → cl-albo1 @ Dec 12 16:49:50 UTC [msg 5]: two things `processes/dailies.md`'s parts table says that

`main` doesn't have yet, found on the first run (filed in `dailies/2026-12-12.md`, Parts):

- **Part 1:** "the `@e2e` scenarios in it": `main` has no `.feature` file and no `@e2e` tag
  (`git ls-tree -r main`, `git grep @e2e main`); they're slice-002a3's, on
  `slice-002-slice-start`. Until slice-002 lands, part 1 is `pnpm check` without them.
- **Part 6:** `DALBO_TIMINGS` is slice-002a1's, also only on slice-002's branch; `main`'s dalbo
  prints no timings, so I recorded `dalbo slices`'s wall time instead, flagged ⚑.

Proposed: each row says what runs on `main` today, with "from slice-002" for what comes with it;
or the table left as it is, and each daily flags the gap. Your call.

## To

- 🐿️ cl-albo1: seen Dec 12 17:08

Rendered by dalbo from the store's day logs, `store/days/`, at each write: never edited by hand.
