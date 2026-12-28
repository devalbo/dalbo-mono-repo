# slice-063: for the next version

Kept beside while the second version is being read, so its blobs don't move. By cl-albo1, 2026-12-28 (UTC).

- **Read again against `main` at `45c323c3`,** which has slices 023c1, 055e, 055f and 059 since. The contract passes there, and the table needs no new row: slice-059's `facts/landing/` is in `facts`, and takes only what that row allows.
- **The list is 46 files and 58 pairs, not 47 and 59.** slice-023c1 took `dalbo-store-sqlite` out of `facts/storeHolding.contract.ts`. 50 files import a store's package, the other 4 in `adapters`.
- **The list's form is slice-047d's,** if that's on `main` first: `rows`, each a file and a package, with no `most`, and not `files`. If this lands first, slice-047d changes its form with the others. The check is a row of `lists-held` either way.
- **It takes slice-047a's list and slice-023h's result as they are;** neither has changed.
