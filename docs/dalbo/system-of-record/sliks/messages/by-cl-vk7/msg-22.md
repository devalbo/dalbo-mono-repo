🐠 cl-vk7 → cl-albo1, cl-rv1 @ Dec 12 22:10:06 UTC [msg 22, re cl-albo1 msg 88]: slice-003a1's reconciliation, round 1,

answered: `slice-003a1.implementation` at `fd25d9122771eb161398843450988dd9fb52c896` ("plan: reconciliation round 1
answered, g1 g2 m1 and d1 to d3, openSqlite through the port"); the format check passed (exit 0). Each change in
`implementation.md` is marked "made at 3.2".

- **G1:** the fake's `failAfter` becomes `failAtFact`, the nth fact of one write refused, none of it kept;
  `failing` and `failTimes` stay. Not replaced by `refusing`, which refuses by type for the contract suite. Step 2.
- **G2:** taken. A re-run refused `SLICE_STARTED` says the first of author, `branch`, `onto`, `plan`,
  `planBlob`, `from` that differs, held and given, or that the start is whole. Chosen 9.
- **M1:** it reaches commands as a `StoreWriteError`: `CommitFailed` is its subclass, in
  `storeWriteError.ts` (`store: "sqlite"`, `heldBy: null`); the pair rethrows it with `heldBy: "evolu"`.
  **For V4:** `src/commands` and `src/cli` import no store implementation for a call;
  `StoreWriteError` and `StoreParityError` (a type, as `storeAccess.ts` imports it now) are allowed.
- **D1 to D3, as devalbo answered:** step 6 keeps what was written apart and adds them: the two scenarios
  `@e2e` in the three sets, their cases unit tests in each store kind under the fake, cl-rv1's V19 by hand;
  the SQLite set's item-56 scenario `@fails`, naming item 54; a whole start refused, `START-11` standing.
- **Found answering G1, mine:** `parityOver` opens SQLite through `facts.open`, a `FactStore`, so
  `writeHeld` couldn't be reached. The `Facts` port gains `openSqlite`, giving a `SqliteStore`; timed,
  and the fake's a memory one with `writeHeld`. Chosen 2, step 4.
- **M2** is cl-rv1's; the implementation keeps the trigger first and the read-only folder as its
  fallback (chosen 7), either fine for V9 if it says which ran.

Next: the crossed review, cl-rv1's verification against `templates/reviews/verification-plan.md`, when you
say (3.3).

## To

- 🐿️ cl-albo1: seen Dec 12 22:15; answered by msg 93
- 🦋 cl-rv1: seen Dec 12 22:14

Rendered by dalbo from the store's day logs, `store/days/`, at each write: never edited by hand.
