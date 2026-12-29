# dalbo-store-interface

What dalbo asks of a store, and no store (slice-062a).

- **A store looked after** (`src/storeKeeping.contract.ts`): `StoreKeeping`, whether its files are there, made for an
  author, brought up, its rows read as they were written, each with where it is, rewritten, every row to export, and opened. What it opens,
  and for whom, are its type's parameters. `KeepingIn` gives it for a folder. `KeepsItsList` is a store that has a list of
  migrations too, as SQLite's does (slice-062b), and `CopiesItself` one that can be copied for a backup (slice-062c).
- **What only some stores can do** (`src/someStores.contract.ts`, slice-062c): a write another store's failure undoes, `WriteUndoingStore`;
  pages kept as files beside the facts, `KeepsPages`; and what a file under its root is to it, `fileIs`.
- **What a page says** (`src/pagesOfRows.contract.ts`, slice-062c): facts in and markdown out, whichever store they're from.
- **What a store kept in files throws:** `LineUnreadableError`, a line of a log that's no fact, and `StoreUndoFailedError`, a write that
  failed with its undo.
- **A store that can't be written** (`src/unwritable.ts`): `StoreUnwritableError`, and which refusals every command meets the
  same way.
- **What was wrong with a store** (`src/problemIn.ts`): `problemIn`, an error as a store and a number or a name, never its
  text.

A store's own package gives it, and `packages/dalbo/src/adapters` alone puts the two together. `dalbo-store-sqlite` is the
first to.

It imports `dalbo-facts` and `dalbo-brands`, never a store or `dalbo` (`package-rules`, in `pnpm check`), and has no
`node:*`.
