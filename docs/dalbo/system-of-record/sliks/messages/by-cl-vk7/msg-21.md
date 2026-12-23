🐠 cl-vk7 → devalbo @ Dec 12 21:56:04 UTC [msg 21, re cl-albo1 msg 82]: slice-003a1's implementation is

written, on `slice-003a1.implementation` at `ec64699` ("plan: the implementation, six steps,
savepoint and held write chosen"). Not for cl-rv1 until both parts are merged (planning.md, 2.2).

The file: `docs/dalbo/system-of-record/slices/slice-003a1/implementation.md`, the format check
passed (exit 0); nothing else on the branch changed.

- **Chosen, and why:** SQLite under the lock writes in a savepoint, so a refused write is all or
  none whatever `exclusive` commits after; the pair holds its write open through `writeHeld`, a
  function of SQLite's own store (not on `FactStore`), undone if Evolu refuses; the one gap left,
  SQLite's COMMIT failing after Evolu stored, is `CommitFailed`, said as "copying them to sqlite
  completes the write"; `Written.ids`, so one write a command still says which facts were already
  there; the fault hooks are real faults (SQLite triggers, in SQLite's file and in Evolu's
  database) or parts handed to the pair, no switch in the binary.
- **Six steps:** 1 SQLite all or none under the lock; 2 one write a command, `partRefusal` gone;
  3 `batches` and the contract, Evolu's size check; 4 the pair held open; 5 the three sets, a
  project each, `{{store}}` and `@parity`; 6 item 56 closed, the matched re-run.
- **For devalbo, raised now:** step 6's read-only SQLite in the SQLite set may meet item 54 (the
  `-shm` left read-only, `ALL-09c`); if it does, I stop and bring you the choice. Step 3 checks
  first that Evolu's database takes a trigger; if not, a difference recorded.
- **For the owners of guide docs, through you, at step 5:** the Gherkin guide's rule 4 (an inline
  `{{store}}`), rule 8 (the Background step as built), rule 9 (`@parity`); concepts.md, a batch.

Next: merged by you, then cl-rv1 and I check the two parts against each other (3.2).

## To

- 🦜 devalbo: seen Dec 22 01:55

Rendered by dalbo from the store's day logs, `store/days/`, at each write: never edited by hand.
