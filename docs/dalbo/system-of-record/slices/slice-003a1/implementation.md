# slice-003a1's implementation: how the design is built

Template: implementation, version 3, 2026-12-09T23:48Z.

Author: cl-vk7. Reviewer: cl-rv1.

How the design is built: the design is `docs/dalbo/plans/slice-003a1-own-stores.md`'s Goal, Done
when, and Design and contracts, approved by devalbo at `a75a22d`. This is written on
`slice-003a1.implementation`, a purpose subslice made by hand from `slice-003a1-own-stores` at
`a75a22d` (`docs/guide/processes/planning.md` on `records`, step 2). It's merged into
`slice-003a1-own-stores` as docs only, and the build is done there, by cl-vk7, once cl-rv1 has
approved this and cl-vk7 has approved cl-rv1's verification (planning.md, 3.3).

## What the design left to me, chosen, and why

1. **SQLite under the lock: a savepoint for each write** (Design 3, the first step). Under
   `exclusive`, `write` runs `SAVEPOINT dalbo_write`, its inserts, then `RELEASE`; an insert that
   throws runs `ROLLBACK TO dalbo_write` and `RELEASE`, then rethrows. Outside the lock it keeps its
   own immediate transaction, as now. **Why a savepoint:** it's SQLite's own nested transaction, so
   the write is all or none whatever `exclusive`'s body does after it: a refused write comes back to
   the command as a failed result, not a throw, so `exclusive` still COMMITs, and now commits
   nothing of that write. **Not chosen:** rolling `exclusive` back on a failed result (the store
   can't see a `CommandResult`, and every command would have to throw to undo); `exclusive`
   reentrant through savepoints (the memory store's lock would deadlock on a nested call, and no
   caller needs nesting but the pair, below).
2. **The pair holds SQLite's write open: `writeHeld` on the SQLite store** (Design 3, the pair).
   `openSqliteStore` gives a `SqliteStore<S>`, a `FactStore<S>` with one more function,
   `writeHeld(facts, then)`: the write as in 1 (a savepoint under the lock, else its own immediate
   transaction), `then()` run before it's released or committed, and the write undone if `then`
   throws. `write(facts)` is `writeHeld(facts, nothing)`. `devParityStore` writes
   `sqlite.writeHeld(facts, () => own.write(facts))`: Evolu refusing undoes SQLite's write, so
   nothing is written. **Why a function of SQLite's own, and not on `FactStore`:** only the pair
   holds a write open, and only SQLite can; the contract stays what every store gives. `ParityParts`
   takes a `SqliteStore` for its `sqlite`.
   **Reached through the port** (made at 3.2, found by cl-vk7 answering G1): `parityOver`
   (`adapters/parity.ts`) opens SQLite through `facts.open`, which gives a `FactStore`, so
   `writeHeld` can't be reached as written. The `Facts` port (`ports.ts`) gains
   `openSqlite(folder, author): Promise<SqliteStore<DalboFacts>>`, which `parityOver` uses for the
   pair's SQLite; `adapters/facts.ts` gives the real one, `adapters/timings.ts` times `writeHeld`
   as it times `write`, and the fake gives a memory one whose `writeHeld` undoes what it added when
   `then` throws.
3. **The one gap left in the pair, said: `CommitFailed`.** SQLite's final COMMIT failing after Evolu
   stored (a full disk, say) is the only way the pair ends with facts in one store. The SQLite store
   throws `CommitFailed` when its COMMIT fails, from `exclusive` and from `writeHeld` outside the
   lock. The pair turns it into a `StoreWriteError` with a new field, `heldBy: "evolu"`, when Evolu
   had stored; any other refusal under the hold has `heldBy: null`, as nothing is held. `writeTo`
   (`storeAccess.ts`) says, for `heldBy: "evolu"`, that Evolu took them and copying them to SQLite
   completes the write (`pnpm dalbo facts copy`), `partly: true`; for anything else, that they
   weren't written: run it again. A COMMIT that fails at the end of `exclusive`, after the body
   returned, is caught in `signAndWriteWith` (and `signAndMaybeWrite`) and refused the same way, so
   it's said in words, never Node's stack.
   **It reaches commands as a `StoreWriteError`** (made at 3.2, M1): `CommitFailed` is a subclass of
   `StoreWriteError`, defined in `storeWriteError.ts`, with `store: "sqlite"` and `heldBy: null`
   (SQLite alone rolled back: nothing written, run it again); the pair rethrows it with `heldBy:
   "evolu"` when Evolu had stored (below). Commands catch `StoreWriteError` alone and import
   nothing from `sqliteStore.ts`. **What V4 holds to:** `src/commands` and `src/cli` import no store
   implementation (`sqliteStore.ts`, `evoluStore.ts`, `devParityStore.ts`) for a call; the errors
   stores speak through, `StoreWriteError` (`storeWriteError.ts`) and `StoreParityError`
   (`devParityStore.ts`, imported by `storeAccess.ts` as now, a type, never a call), are allowed.
   **The COMMIT every command makes: the pair's `exclusive`** (made at cl-rv1's review of `9c96a56`,
   finding 1). Every command writes inside `store.exclusive` (`signing.ts:164`), where `writeHeld`
   only releases a savepoint; SQLite's real COMMIT is `exclusive`'s, after the body, when Evolu has
   already stored. So the pair's `exclusive` isn't `sqlite.exclusive(body)` as it is: it runs the
   body under SQLite's lock with a flag, `evoluStored`, cleared at its start and set by the pair's
   `write` when `own.write` resolves inside it. If SQLite's `exclusive` throws `CommitFailed` (the
   COMMIT, after the body returned) and `evoluStored` is set, the pair rethrows it as a
   `StoreWriteError` with `heldBy: "evolu"`; with it unset (no write reached Evolu), or for any other
   error, as it is. `signAndWriteWith`'s catch around `exclusive` then says `facts copy` completes
   it. The flag is the pair's alone, per store opened, and a command opens one store, so no two
   `exclusive` bodies share it.
4. **A write says which facts it added: `Written.ids`.** `writeAll` writing all a command's facts in
   one `write` (Design 3) loses which of them were new, which each line of a command's output says
   ("(already there)", `renderSlices.ts:34`). So `Written` gains `ids: ReadonlySet<FactId>`, the
   ids it added; every store has them already (`sqliteStore.ts`'s filter, `writerOver`'s `fresh`,
   the memory store's `fresh`), and the pair gives SQLite's. `written` and `skipped` stay.
5. **Evolu checks every fact before its first upsert** (Design 3, Evolu alone). `writerOver` asks
   `evolu.getMutationSize(type, values)` for each fresh fact, and any over `maxMutationSize` refuses
   the write before an upsert, naming the fact's type and id start and both sizes; then the upserts
   run in one synchronous block, as they do now (`forEach`, nothing awaited between them). The
   bounds on the zod schemas wait for 003a2, as the design says.
6. **`batches` declared:** `FactStore` gains `readonly batches: "all-or-none" | "completable"`.
   SQLite, Evolu and the memory store say `all-or-none`; the pair, `completable` (Design 3: for the
   failed commit after Evolu stored).
7. **The fault hooks: real faults, and parts the tests hand in; no switch in the binary** (Design
   4). The contract suite's `Fresh` gives, with its `OpenAs`, a `refusing(type)` that makes the
   storage refuse every fact of that type from then on:
   - **SQLite:** a trigger in the database file, `BEFORE INSERT ON <type's table> BEGIN SELECT
     RAISE(ABORT, 'refused by the test'); END`, made through `node:sqlite` beside the store. A real
     refusal, from SQLite itself, partway through the inserts.
   - **Evolu:** the same trigger in the author's Evolu database file (`dalbo-db-<author>-…db`),
     the store opened once to make its tables, closed, the trigger made, opened again: a failure at
     Evolu's database while the batch commits. And, apart, a fact over `maxMutationSize` second in
     the batch: Evolu's own refusal at the call. **Checked first in step 3:** that Evolu's worker
     lets a trigger fire in its transaction. If it doesn't, the database failure is made with the
     Evolu folder read-only (the whole batch, as now), and that's raised to devalbo as a difference.
   - **The memory store** (`tests/helpers/memoryStore.ts`, a test helper): an option, `refusing`, the
     types it refuses, checked for every fact before any is kept.
   - **The pair:** SQLite's trigger, or Evolu's (Evolu refusing under the hold, so SQLite's write
     undone); and the commit failing after Evolu stored, made by handing `devParityStore` a SQLite
     part whose `writeHeld` runs the real one with `then` and throws `CommitFailed` after it, or,
     through `exclusive`, one whose `exclusive` runs the body and throws `CommitFailed` after it
     (made at cl-rv1's review, finding 1; step 4). The parts are the pair's dependencies already; a
     test giving its own is no switch in the binary.
8. **The sets: three vitest projects over the same features** (Design 1). `vitest.config.ts`'s
   `features` project becomes `features-sqlite`, `features-evolu` and `features-parity`, each with
   `env: { DALBO_FEATURE_STORE: "<kind>" }` and its own quickpickle plugin: the SQLite and Evolu sets
   skip `@parity` too. A failure names its project, so its store.
   - **The world runs each command with the set's store:** `Scenario.run` passes
     `DALBO_STORE=<kind>` unless the scenario's command sets `DALBO_STORE` itself. The kind is read
     from `DALBO_FEATURE_STORE` through `storeKindSchema`, and a project without it throws: never a
     default.
     **And one step for dalbo's own default** (made at 3.2, G3, cl-rv1's A6): `Given DALBO_STORE is
     unset` has the world pass `DALBO_STORE` empty for that scenario's commands, in place of the
     set's kind, which dalbo reads as unset (`setIn`, `adapters/node.ts:76–79`; the citation
     corrected at cl-rv1's review, finding 3), as `realDalbo.ts` already relies on. Without it, the
     parity set passes `DALBO_STORE=parity`, and a scenario about the default passes whatever the
     default is.
   - **Each set asserts the store it opened** (cl-rp1's 5a), in two ways. After every scenario, the
     store's folder holds only the set's stores (no `dalbo-db-evolu` in the SQLite set, no
     `dalbo-db.sqlite` in the Evolu set, both in parity once written). And a write's line names
     them: `{{store}}`, placed in a doc string within a line, expands to the set's words, `sqlite`,
     `evolu` or `sqlite and evolu`, so `dalbo: slice-001 added … to {{store}}` fails in a set that
     opened another store. Every output line of a write that says `to sqlite and evolu` today says
     `to {{store}}`, outside the `@parity` scenarios.
   - **A Background step says the set's store** (the Gherkin guide's rule 8: "the Background states
     the set's store"): `Given the store is the set's`, in every feature's Background, a check that
     `DALBO_FEATURE_STORE` is read and the store folder is empty.
   - **Scenarios about one store or the pair are tagged `@parity`** and run in that set alone:
     `ALL-09a`, `ALL-09b`, `ALL-09c`, `ALL-14`, `ALL-14e` to `ALL-14g`, `ALL-15a`, `ALL-15b`,
     `ALL-16`, `ALL-17`, `ALL-18` (its timing lines are the pair's), and `facts-copy.feature` whole
     (its Feature tagged). Each, in its steps, says which store it's about (rule 8).
   - **The steps that count stores read the set:** `the stores hold N <type> facts` checks the set's
     stores hold N and any other holds none (the SQLite set: SQLite N, Evolu 0).
   - **A store made read-only, whichever the set's** (Design 4): `Given the store is read-only` and
     `Given the store has been made writable again`: SQLite's file and folder in the SQLite set,
     Evolu's folder in the Evolu and parity sets (the design: "in parity, Evolu's folder").
9. **The re-run matched by slice and author** (Design 5). `startable` (`sliceStart.ts`) no longer
   refuses a started slice by itself: it gives the slice's held start, if any, and `prepare` checks
   it once the plan's text and hash are worked out. The held start is the re-run's own when its
   author is the runner and its `branch`, `onto`, `plan`, `planBlob` and `from` agree; then the
   facts written are the held start and its `planned` update, remade with the held start's `at`, so
   they have the same ids and are written as `(already there)`, and any missing (the pair's gap) is
   written. Anything else is `SLICE_STARTED`, as now. `PLAN_WRITE_FAILED` says to make the plans
   folder writable and run it again; the plan's text still goes to stdout.
   **Made at 3.2:** a start whose facts are whole and whose plan file is in place is refused
   `SLICE_STARTED`, as now, `START-11` standing (devalbo's D3: "Refused as now"): matched, it's
   finished only when a fact or the plan file is missing. And a re-run refused `SLICE_STARTED` says
   why (G2): the first of author, `branch`, `onto`, `plan`, `planBlob` and `from` that differs, held
   and given (`… started already by devalbo; this run's plan hash differs`), or that the start is
   whole.
   **Its own plan file and branch, already there** (made at cl-rv1's review, finding 2). For a
   matched re-run, `prepare` reads `PLAN_EXISTS` and `BRANCH_EXISTS` against the held start, not
   as refusals: a plan file at the held `plan` whose git hash is the held `planBlob` is its own,
   kept, nothing written to it (one with other text is `PLAN_EXISTS`, as now); the held `branch`
   made is its own, and git's commands are asked with `made: true`, so they switch to it, as
   `slices` gives them for a branch made already (`sliceStartAgain.ts`). What's finished is what's
   missing: a fact, the plan file, or both; with all three there (facts whole, plan file in place,
   whatever the branch), `SLICE_STARTED` (D3).

## Where it lives

| Module                                                         | Holds                                                                             | Depends on                   |
| -------------------------------------------------------------- | --------------------------------------------------------------------------------- | ---------------------------- |
| `src/facts/store.ts`                                           | `FactStore`, with `batches`; `Written`, with `ids`                                | `schema.ts`                  |
| `src/facts/sqliteStore.ts`                                     | `SqliteStore`, `writeHeld`, the savepoint; throws `CommitFailed`                  | `node:sqlite`, drizzle       |
| `src/facts/evoluStore.ts`                                      | `writerOver`'s size check before the first upsert                                 | `@evolu/common` 8.30.0       |
| `src/facts/devParityStore.ts`                                  | the write held open; its `exclusive`'s `evoluStored`, `heldBy: "evolu"`           | `sqliteStore.ts`, `store.ts` |
| `src/facts/storeWriteError.ts`                                 | `StoreWriteError`'s `heldBy`; `CommitFailed`, its subclass (made at 3.2)          | nothing                      |
| `src/adapters/ports.ts`, `facts.ts`, `parity.ts`, `timings.ts` | `Facts.openSqlite`, the pair opened through it, timed (made at 3.2)               | `sqliteStore.ts`             |
| `src/commands/storeAccess.ts`                                  | `writeTo`'s two refusals; one `refusalOf` for it and the end of `exclusive`       | `storeWriteError.ts`         |
| `src/commands/signing.ts`                                      | `writeAll` as one `writeTo`; `partRefusal`, `tried` and `writeOne` gone           | `storeAccess.ts`             |
| `src/commands/sliceStart.ts`, `slicePlan.ts`                   | the matched re-run; `PLAN_WRITE_FAILED`'s words                                   | `signing.ts`, `sliceView.ts` |
| `tests/helpers/factStoreContract.ts`                           | the all-or-none and completable cases, by `batches`, through `refusing`           | each store's `Fresh`         |
| `tests/helpers/fakeContext.ts`                                 | `failAtFact`; a memory `openSqlite` with `writeHeld` (made at 3.2)                | `memoryStore.ts`             |
| `tests/helpers/memoryStore.ts`                                 | `batches`, `ids`, `refusing`                                                      | `store.ts`                   |
| `tests/helpers/storeFaults.ts` (new)                           | the SQLite trigger, in a store file or Evolu's database                           | `node:sqlite`                |
| `tests/helpers/featureWorld.ts`, `steps.ts`                    | the set's store, `{{store}}`, the folder check, the read-only steps               | `storeWhere.ts`              |
| `tests/helpers/featureTexts.ts`                                | `{{store}}` within a line                                                         | nothing                      |
| `vitest.config.ts`                                             | the three feature projects                                                        | quickpickle 1.11.2           |
| `docs/dalbo/features/*.feature`                                | `{{store}}`, `@parity`, the Backgrounds, item 56's and the plan write's scenarios | the steps                    |

Each folder's count: `src/facts` stays 15 files, `src/commands` 16, `src/adapters` 7,
`tests/helpers` 13 to 14 (`storeFaults.ts`).
bfg's code-style rule 49, which the template names, isn't in this repo; no folder grows past what
it held.

## The functions

```ts
// store.ts
interface Written { readonly written: number; readonly skipped: number; readonly ids: ReadonlySet<FactId> }
interface FactStore<S> { readonly batches: "all-or-none" | "completable"; /* write, list, exclusive, close as now */ }

// sqliteStore.ts
interface SqliteStore<S> extends FactStore<S> {
  readonly writeHeld: (facts: readonly FactOf<S>[], then: () => Promise<void>) => Promise<Written>;
}
const openSqliteStore: <S>(schema, file, author, busyMs?) => SqliteStore<S>;

// ports.ts (made at 3.2)
interface Facts { /* open, authorsIn, serveRelay as now */ readonly openSqlite: (folder: StoreFolder, author: Agent) => Promise<SqliteStore<DalboFacts>> }

// devParityStore.ts
interface ParityParts<S> { readonly sqlite: SqliteStore<S>; readonly own: FactStore<S>; readonly others: readonly FactStore<S>[] }
// its exclusive: sqlite.exclusive(body), CommitFailed rethrown heldBy "evolu" when a write in it reached Evolu

// storeWriteError.ts
class StoreWriteError extends Error { readonly store: MissingFrom; readonly heldBy: "evolu" | null }
class CommitFailed extends StoreWriteError {} // store "sqlite", heldBy null (made at 3.2, M1)

// storeAccess.ts
const refusalOf: (error: unknown, asMe: ShownWords) => CommandResult<never>; // writeTo's two refusals
```

No new port but `Facts.openSqlite` (made at 3.2): the stores take their files as now, and the tests'
faults are made in the files (`storeFaults.ts`) or handed in as the pair's parts. Unit tests of
commands keep the fake context and the memory store; the store tests use real SQLite and Evolu files
in temporary folders, as now, and never git.

## The parts, in order

Each a commit on `slice-003a1-own-stores`, `pnpm check` passing (Node 26), coverage at 100%, its
docs in the same commit, and a row in the plan's Verification record naming the commit. Formatted
by the paths named, never all of `tests/` (AGENTS.md).

1. **SQLite all or none under the lock.** The savepoint (chosen 1), `writeHeld` and `CommitFailed`
   (2, 3: the SQLite side only; the pair takes them up in step 4). `storeFaults.ts` with the SQLite
   trigger. Tests in `sqliteStore.test.ts`: through `exclusive`, a write of a slice and its update,
   the update refused by the trigger, then none of them listed (the done-when's second line);
   outside the lock, the same; `writeHeld` undoing its write when `then` throws, and keeping it
   when `then` resolves; `CommitFailed` thrown when COMMIT fails. **How a COMMIT is made to fail is
   this step's open question:** first tried, a deferred foreign key, a table of the test's own with
   a `DEFERRABLE INITIALLY DEFERRED` reference that a trigger breaks, which fails at COMMIT only if
   the store's connection has `PRAGMA foreign_keys = ON` (the store would set it; dalbo's tables
   have no foreign keys, so it changes nothing else); if that doesn't hold, the `DatabaseSync`
   handed to `openSqliteStore` as a port. Said in the record which, and why. Docs: `store.ts`'s and
   `sqliteStore.ts`'s comments; `packages/dalbo/README.md`'s stores.
2. **One write a command.** `Written.ids` in every store (4), the memory store too; `writeAll`
   calls `writeTo` once with all the facts, each `Signed`'s `written` read from `ids`; `partRefusal`,
   `tried` and `writeOne` go (Design 3: "Drop partRefusal"). `sliceStartPart.test.ts` rewritten to
   what's left: a refusal writes none of a command's facts and says run it again; Evolu refusing
   in the pair, until step 4, still says copying completes it. `signing.test.ts` checks one `write`
   a command (a counting store). **The fake's failures** (made at 3.2, G1): `fakeContext.ts`'s
   `failAfter`, which counted `write` calls, becomes `failAtFact`, the nth fact of a write the
   failing store refuses, keeping none of that write; `failing` and `failTimes` stay (`failTimes`
   still counts writes, so a re-run after a freed disk is shown). Not replaced by the memory store's
   `refusing`: that one refuses by type, for the contract suite; this one, by position, for the
   commands' unit tests, in each store kind (V7's unit half). Docs: `common.feature`'s "Refused,
   what one store took kept" rule text ("keeps the ones before" goes); the comments on
   `signAndWriteWith` and `startSlice`.
3. **Every store's batch declared and held: the contract.** `batches` on `FactStore` (6); Evolu's
   size check (5). The contract suite gains `refusing` in `Fresh` (7) and a section by `batches`:
   for `all-or-none`, through `exclusive` and outside it, a write whose second type is refused
   lists none of it, and a write after it, refused nothing, is kept. Each store's test file gives
   its `refusing`: SQLite's trigger, Evolu's trigger (checked first: 7), the memory store's option.
   Evolu's own tests: a fact over `maxMutationSize` second in the batch, refused, none stored, the
   refusal naming it. Docs: `store.ts`'s contract comment (batches, the optimistic reader as
   Design 3 says it, the pair exempt); the README.
4. **The pair, all or none, held open.** `Facts.openSqlite`, and `parityOver` through it (2, made
   at 3.2); `devParityStore`'s write through `writeHeld` (2), and its `exclusive` with `evoluStored`
   (3); the pair's `batches: "completable"`; `CommitFailed` to `heldBy: "evolu"` (3); `refusalOf` in
   `storeAccess.ts`, used by `writeTo` and by `signAndWriteWith` and `signAndMaybeWrite` around
   `exclusive`. Contract suite, the pair's section: Evolu refusing under the hold, then none in
   either store; SQLite's commit failing after Evolu stored, then Evolu holding it and SQLite not,
   the list refusing with `StoreParityError`, then `copyFacts` (as `facts copy`) and the list whole.
   **That case run both ways** (made at cl-rv1's review, finding 1): outside the lock, through
   `writeHeld`; and through `exclusive`, as every command writes, the body's write held and Evolu
   storing, then the COMMIT failing (step 1's real failing COMMIT, the deferred foreign key, if it
   holds; else the SQLite part handed in, its `exclusive` throwing `CommitFailed` after the body),
   then the error `heldBy: "evolu"`, and `signAndWriteWith`'s refusal naming `facts copy`, a unit
   test in `signing.test.ts`. And a body whose write Evolu refused, then the COMMIT failing:
   `heldBy: null`, run it again.
   `ALL-09a` changes: Evolu's folder read-only, the write refused, nothing written, run it again;
   a new scenario follows that advice (rule 11). Docs: `common.feature`'s rule text and `ALL-09a`;
   `devParityStore.ts`'s comment; `writeTo`'s.
5. **The sets.** The three projects (8), the world's set store, `{{store}}`, the folder check, the
   Background step, `@parity` on the scenarios named in 8, `the stores hold` read by the set, and the
   default kept: a test in `storeChoice.test.ts` exists ("is parity unless DALBO_STORE says sqlite
   or evolu"), and a features scenario says so, `@parity`: `DALBO_STORE` unset, a write said `to
   sqlite and evolu`, both stores holding it (the done-when's sixth line). **Made at 3.2 (G3):** the
   scenario runs with `Given DALBO_STORE is unset` (chosen 8), so it reads dalbo's own default; and
   it's shown failing once, `storeKindOf`'s default changed to `sqlite` in the working copy, the
   scenario red (`to sqlite`, Evolu holding none), then put back, never committed; the red run
   named in the verification row. `pnpm check` timed before and after (Timings). Docs:
   `docs/dalbo/features/README.md` (the sets, `@parity`, `{{store}}`, the Background step); the
   Gherkin guide's rules 4 and 8 sent to their owner (Words, below).
6. **Item 56 closed.** The re-run matched (9); `PLAN_WRITE_FAILED`'s words. Scenarios, in every
   set: `the store is read-only`, `slice start` refused, nothing written; `the store has been made
   writable again`, run again, it finishes (the done-when's fourth line); the plans folder
   read-only, `PLAN_WRITE_FAILED`, the plan's text on stdout; made writable, run again, the plan
   written and git's commands printed (the fifth). `SLICE_STARTED` kept for another author, and
   for a field that differs, unit tests in `sliceStartAgain`'s and `sliceStart`'s files; and a
   matched re-run with its plan file there (same hash: kept; other text: `PLAN_EXISTS`) and with its
   branch made (switched to), unit tests in `sliceStart.test.ts` (cl-rv1's finding 2). **A risk,
   raised now:** in the SQLite set, SQLite's file made read-only and writable again meets backlog
   item 54 (its `-shm` left read-only, Node's stack: `ALL-09c`, `@fails`). The step makes the
   store's folder read-only with its files, and restores every file it changed. If item 54 still
   bites, I stop and bring devalbo the choice: item 54 built here as an amendment, or the SQLite
   set's scenario `@fails` with item 54 named. Docs: `slice-start.feature`'s rule texts for the
   re-run; `docs/requirements.md`, item 56 marked closed by this slice.
   **As devalbo answered at 3.2** (the reconciliation's D1 to D3; what's above kept, as written
   apart):
   - **D1, the scenarios `@e2e`:** `slice start` asks git past its refusals, so the two scenarios,
     item 56's and the plan write's, are written `@e2e`, each in the three sets, and `pnpm check`
     skips them until slice-002e; cl-rv1 runs the six by hand once (V19). Their cases are unit
     tests now, in each store kind under the fake (`sqlite`, `evolu`, `parity`): the store refusing
     (`failing`), nothing written; the disk freed (`failTimes`), run again, finished; the plans
     folder read-only (`readOnly`), `PLAN_WRITE_FAILED`, then writable, run again, the plan written.
   - **D2, item 54:** item 56's scenario in the SQLite set is tagged `@fails`, naming item 54, as
     `ALL-09c` is; the done-when's fourth line ticked for Evolu and parity, the SQLite case moved to
     item 54. No stop to bring a choice: it's made.
   - **D3:** the whole start refused, as in 9.
7. **The docs review,** then cl-rv1's verification run, then the closeout (the plan's lifecycle).

## Words, in docs

- **On this branch, by me, each with its step:** `packages/dalbo/README.md` (the stores, batches,
  the sets); `docs/dalbo/features/README.md` and the `.feature` files; `docs/requirements.md` (item
  56); the source comments named in each step.
- **Sent to their owners, through devalbo, not changed here:**
  - The Gherkin style guide (`docs/guide/gherkin.md` on `records`): rule 4, a `{{store}}` placed
    within a line, the one inline name, as a set's words; rule 8, the Background's step as built,
    `Given the store is the set's`, and `@parity` among the tags of rule 9.
  - The user guide's concepts (`docs/guide/concepts.md` on `records`): a batch, `all-or-none` and
    `completable`, as built here, for its owner to mark built.
  - formats.md's "SQLite the default", superseded (Design 2): already said in the design; nothing
    more from me.

## Before handoff

- **The search:** every test and fixture that names `partRefusal`, `partly`, `written: `, `to sqlite
  and evolu`, `STORE_WRITE_FAILED`, `PLAN_WRITE_FAILED`, `SLICE_STARTED`, `devParityStore(` or
  `openSqliteStore(`, read and brought to what changed.
- **Said in the hand-off, among what it changes** (made at 3.2, cl-rv1's A8): `Written.ids`, a
  field every store gives; `ParityParts.sqlite` a `SqliteStore`, and `Facts.openSqlite`; `PRAGMA
  foreign_keys = ON` on the SQLite store's connection, if step 1 keeps it; and every features write
  line `to {{store}}`, outside the `@parity` scenarios.
- **Merged in:** `slice-003a1-own-stores`'s parent, `slice-003a-format-release`, if it has moved, at
  a step's end, never a rebase.
- **The checks:** `pnpm check`; then the oxfmt check on the paths changed, read by its exit code.
- **The risk, and whom it asks:** the features' time, three sets in place of one, for devalbo
  (Timings); item 54 in the SQLite set (step 6), answered by devalbo at 3.2 (D2); Evolu's trigger
  (step 3), raised as a difference if it doesn't hold. The hand-off asks cl-rv1 for the
  verification run, and devalbo for the merge.

## Timings

Measured on devalbo's machine, Node 26, at the commit named, each a median of three. The numbers
come at each step's verification row; here, what's measured.

| What                                             | Before (at `a75a22d`) | After          | Why                                                                  |
| ------------------------------------------------ | --------------------- | -------------- | -------------------------------------------------------------------- |
| `pnpm check`, whole                              | 48 s (cl-rp1, msg 5)  | step 5, step 6 | the features run three times                                         |
| each feature project, from vitest's report       | one project           | step 5         | which set costs what; Evolu's likely most                            |
| `slice start --title`, `DALBO_TIMINGS=1`, writes | two writes a store    | step 2, step 4 | one write a store; the hold keeps SQLite's lock through Evolu's sync |
| `slice add`, `DALBO_TIMINGS=1`, sqlite and evolu | as now                | step 1, step 3 | the savepoint; `getMutationSize` before the upsert                   |
| the unit project                                 | as now                | step 3         | the contract's new cases in four stores                              |
