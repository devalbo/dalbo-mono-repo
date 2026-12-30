# dalbo-store-combined

The stores together, as one store (slice-062f).

It's given its stores, and knows none of their packages. `packages/dalbo/src/adapters/opening/parity.ts` is the one place
that opens them and puts them together.

- **One store out of two or three** (`src/devParityStore.ts`): `devParityStore`, which keeps the same contract as each of them.
  A write goes into each. SQLite's is held open while the others write, and kept last.
- **A write** (`src/writes.ts`): the store folder's lock first, then SQLite's, whichever stores there are; its order, what a refusal undoes, and which stores have the facts when one can't be undone.
- **A read, and a gap** (`src/looks.ts`, `src/shortReads.ts`): a kind is listed from every store, and the lists compared; what's
  given back is the first store's. A row that isn't in all of them is looked for again by its id, first with no lock and then under
  it, since another command's write may have come between two of the lists. Only one still missing is `STORE_PARITY`.
- **The gaps themselves** (`src/gaps.ts`): their lists to the gaps, each naming its store.
- **What they say of themselves** (`src/says.ts`): what each says, and which others have the write or haven't.

Its tests put it together out of stores in memory (`dalbo-store-interface/shared-test`). On real files it's tried in
[`packages/store-tests`](../store-tests/README.md), and by every one of `dalbo`'s scenarios.

It imports `dalbo-facts`, `dalbo-brands` and `dalbo-store-interface`, never a store or `dalbo` (`package-rules` and `part-rules`, in
`pnpm check`), and has no `node:*`.
