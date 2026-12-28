# dalbo-store-interface

What dalbo asks of a store, and no store (slice-062a).

- **A store looked after** (`src/storeKeeping.contract.ts`): `StoreKeeping`, whether its files are there, its list of
  migrations, made or brought up, copied, its rows read as they were written, rewritten, and opened. `KeepingIn` gives it
  for a folder.
- **A store that can't be written** (`src/unwritable.ts`): `StoreUnwritableError`, and which refusals every command meets the
  same way.
- **What was wrong with a store** (`src/problemIn.ts`): `problemIn`, an error as a store and a number or a name, never its
  text.

A store's own package gives it, and `packages/dalbo/src/adapters` alone puts the two together. `dalbo-store-sqlite` is the
first to.

It imports `dalbo-facts` and `dalbo-brands`, never a store or `dalbo` (`package-rules`, in `pnpm check`), and has no
`node:*`.
