# dalbo-store-interface

What dalbo asks of a store, and no store (slice-062a).

- **A store looked after** (`src/storeKeeping.contract.ts`): `StoreKeeping`, whether its files are there, made for an
  author, brought up, its rows read as they were written, each with where it is, rewritten, every row to export, and opened. What it opens,
  and for whom, are its type's parameters. `KeepsItsList` is a store that has a list of
  migrations too, as SQLite's does (slice-062b), and `CopiesItself` one that can be copied for a backup (slice-062c).
- **What only some stores can do** (`src/someStores.contract.ts`, slice-062c): a write another store's failure undoes, `WriteUndoingStore`;
  pages kept as files beside the facts, `KeepsPages`; and what a file under its root is to it, `fileIs`.
- **What a page says** (`src/pagesOfRows.contract.ts`, slice-062c): facts in and markdown out, whichever store they're from.
- **What a store kept in files throws:** `LineUnreadableError`, a line of a log that's no fact, and `StoreUndoFailedError`, a write that
  failed with its undo.
- **A store that can't be written** (`src/unwritable.ts`): `StoreUnwritableError`, and which refusals every command meets the
  same way.
- **What a store throws of its own, for `dalbo` to say:** `StoreUnreadableError`, which of its files or folders failed and
  whose; `RelaySyncSlowError`, a relay that was reached and never answered; `StoreNeverStillError`, a copy that would have been of
  no one moment, and whose database it was (slice-062b).
- **What every store guarantees** (`shared-test/storeGuarantees.ts`, slice-062d): each in words, what it leaves out, where it comes from
  and which commands need it. Only tests read it. Its scenarios are in `packages/store-tests/tests/features/`, `test-tags` holds each title
  to its words, and `dalbo`'s units hold each command to what the list says it needs.
- **What was wrong with a store** (`src/problemIn.ts`): `problemIn`, an error as a store and a number or a name, never its
  text.

A store's own package gives it, and `packages/dalbo/src/adapters` alone puts the two together. `dalbo-store-sqlite` and
`dalbo-store-evolu` give it.

It imports `dalbo-facts` and `dalbo-brands`, never a store or `dalbo` (`package-rules`, in `pnpm check`), and has no
`node:*`.
