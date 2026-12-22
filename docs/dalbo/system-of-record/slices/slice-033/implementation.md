# slice-033's implementation: how the design is built

Template: implementation, version 5, 2026-12-14T01:04Z.

Author: cl-vk7. Reviewer: cl-rv1.

How the plan (`docs/dalbo/plans/slice-033-store-holding.md`) and its contract (`slices/slice-033/contract.md` on `records`,
blob `10a38bba`; its code `src/facts/storeHolding.contract.ts`, `lockWait.ts` and `openableSqlite.ts`) are built, on
`slice-033.implementation`, made by cl-vk7 from `slice-033-store-holding` at `bf46ff28`. It lands with the slice, after cl-albo1
reconciles the plans and cl-ops1 the build. **State: amended, 2026-12-22: to the reconciliation's round 1 and cl-rv1's review; then to devalbo's amendment, Evolu
alone's lock (C1 to C12, `contract.md` blob `5b8025bf`; `b2146134` merged in); nothing built.** Handed off at `e6288567`, written apart from the
verification: none of cl-rv1's plan read before then. Paths are under `packages/dalbo/` unless they say otherwise.

## Aligned with the code at hand

- **Soul:** principal of `dalbo` (`packages/dalbo/`) and `repo-tooling` (the lint rule); neither for `docs/dalbo/features/`, which is
  cl-rv1's. Held to there: `node:*` only in adapters and Node's stores, `@evolu/*` only in `src/facts/evolu*`, no default for a wait,
  no cast, the folder and file limits.
- **Capability:** nothing missing. Two dalbo processes at once, a held SQLite file and a killed maker can each be made on a
  throwaway store, with no git and no wait over a few hundred milliseconds.
- **Understanding,** by file, at `bf46ff28`:
  - **SQLite is opened by seven calls, in five files:** `sqliteStore.ts:153` (`connectedTo`, WAL asked for before the wait), `adapters/node/lock.ts:26`
    (never waits, on purpose), `layout/migrations.ts:72` (no wait, its caller tries again for ten seconds), `layout/backup.ts:106`
    (the wait set after the open) and `:109` (none), and `migrating/readOld.ts:53` (a private copy) and `:161` (the store's own
    file, none). All seven change.
  - **Four waits are default parameters:** `sqliteStore.ts` (`busyMs`), `lockHeld.ts`, `layout/lock.ts`, `migrations.ts`. Two
    more are written in: `makeSqliteStore`'s `10_000` and the backup's `PRAGMA`. **The JSON store takes the lock through
    `holdLock`'s default** (`jsonStore.ts`, `lockedIn`), so it needs a `LockWait` of its own.
  - **A held lock is caught in two places and turned into "not held" in one:** `withOpened`, `copyFacts`, and
    `adapters/facts.ts`'s `holding`, which also takes a `StoreLocked` from inside the body for the lock never taken.
  - **Six more catches would hide it,** and the contract doesn't name them: `migrate.ts`:104, 110, 117, 197 and 204 make any error
    `MIGRATE_FAILED`; `layout/bringUp.ts`:68 makes it `EvoluBringUpFailed`. Case 17 needs `migrate`'s
    and `bringUp`'s to pass it on. `import.ts`:201 and `rebuilding.ts`:136 drop what they built and rethrow: right as they are.
  - **`runRecorded` can't call `refuse`:** `cli/args.ts` imports `recording/run.ts`, so the other way is a cycle. `refuse` is given to it.
  - **An author's database is made by three callers, not one:** `openEvoluStore`; `makeStore` (`init`, `import`), through a _reader_;
    and `rewrittenIn` (`migrate`), through `appIn`, for a runner with none. All three have to make it apart.
  - **`backUp` copies Evolu's folder whole,** and the making isn't under the folder's lock, so a making folder that goes while it's
    copied would fail a `migrate`. The copy leaves `making-*` out.
  - **The JSON store's `exclusive` clears its hold when it ends,** so one inside another would lose the outer's. One at a time in
    `devParityStore` is what keeps that from happening.
- **What surprised me:** Evolu makes its file at the first read, not at the open (my msg 281), so the making has to list once.
- **What the contract left open:** four things, answered since, under "Asked of the slice owner" below.
- **Found while reviewing cl-rv1's plan, by trial:** `facts migrate` on a **version-1** SQLite store never waits on the file. It reads a copy, builds apart and renames, so with
  the file held by another process both its runs exit 0. Case 17's `migrate` is the one that brings a store up in place, whose backup takes SQLite's lock.

## Where it lives

| Module                                                       | Holds                                                                                             | Depends on                        |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------- | --------------------------------- |
| `src/facts/sqliteFile.ts` (new)                              | `openedSqlite`, `holdingSqlite`, `isBusy`, `lockedWhenBusy`; the type `SqliteConnection`          | `node:sqlite`, `StoreLocked`      |
| `src/facts/sqlite/transactions.ts` (new, from `sqliteStore`) | `transactionsOn`: the store's `BEGIN`, COMMIT and savepoints                                      | `sqliteFile`                      |
| `src/facts/sqlite/sqliteWrites.ts` (moved)                   | as now                                                                                            | as now                            |
| `src/facts/evolu/app.ts` (new, from `evoluStore`)            | `secretIn`, `ownersIn`, `appIn`, giving an `AsyncDisposable`; where the database is, apart or not | Evolu                             |
| `src/facts/evolu/madeWhole.ts` (new)                         | `madeWhole`: an author's database made apart and linked; a dead maker's folder cleared            | `app`, `running`                  |
| `src/facts/evolu/otherAuthors.ts` (new)                      | `otherAuthorsIn(folder, author)`: the `OtherAuthors` dalbo runs with                              | `evoluReader`                     |
| `src/facts/evolu/` (moved)                                   | `evoluNode`, `evoluTables`, `evoluWriter`, `evoluRelay`, `waitFor`                                | as now                            |
| `src/facts/evolu/folderLocked.ts` (new)                      | `folderLocked`: Evolu alone's writes under the folder's lock                                      | `lockHeld`, `LockWait`            |
| `src/adapters/folderPorts.ts`                                | `openEvolu`: Evolu as parity takes it, no lock of its own                                         |                                   |
| `src/facts/evoluReader.ts`                                   | `everyEvoluStore(own, others: OtherAuthors)`                                                      | `OtherAuthors`                    |
| `src/facts/parity/looks.ts` (new)                            | `looksOver`: the two looks, one second look at a time, the flag                                   | `ParityParts`' lists, `exclusive` |
| `src/facts/parity/bodyError.ts` (new)                        | `bodyError`, `closeErrorOf`                                                                       | nothing                           |
| `src/facts/json/storeLocked.ts`                              | `StoreLocked(folder, waitMs, held)`                                                               | `LockWaitMs`                      |
| `src/recording/run.ts`                                       | `StoreLocked` caught once, around the body, with an author or none                                | `refuse`, given                   |
| `src/adapters/node/exit.ts` (new)                            | `exitOf(run, printError)`: what's thrown printed whole, and 2                                     | nothing                           |
| `src/adapters/node.ts`, `facts.ts`                           | `TEST_DALBO_LOCK_WAIT_MS`; `LockWait` and `running` given to `factsOver`                          | `lockWait`                        |

**The folders,** by `packages/limits/bin/folderSizes.ts`, run on `bf46ff28`:

- **`src/facts` is over already:** 33 against the 30 listed, by the contract's three files, so `sizes` fails on the slice's
  branch as it stands. `src/facts/evolu/` takes five and `src/facts/sqlite/` one: 33, less 6, two folders and `sqliteFile.ts` more, is 30.
- **So `bodyError` goes in `src/facts/parity/`** (2 now, 4 with `looks.ts`). `src/adapters`, `src/recording`, `src/cli`,
  `src/facts/json` and `src/facts/layout` are at 12, and get no file.
- **`tests/unit/facts` is at its 21,** and needs tests for `lockWait`, `openableSqlite` and `sqliteFile`: the Evolu tests (three, and
  `waitFor`'s) go to `tests/unit/facts/evolu/`, the SQLite ones to `tests/unit/facts/sqlite/`, with the three new.
- **`src/commands/store/migrate.ts` is at 300 lines, `src/adapters/ports.ts` at 298, `tests/unit/facts/devParityStore.test.ts` at 300.** `migrate.ts` loses its
  `held.held` lines and gains one call a catch; the parity tests for two looks are a file of their own, in `tests/unit/facts/parity/`.

## The functions

```ts
// src/facts/sqliteFile.ts
export const openedSqlite: OpenedSqlite; // new DatabaseSync(file, { timeout: waitMs, readOnly })
export const holdingSqlite: HoldingSqlite;
export const isBusy: IsBusy; // an errcode whose low byte is 5, on the error or on its cause
/** `run`, SQLite's busy past its wait thrown as `StoreLocked(folder of file, waitMs, "sqlite")`. */
export const lockedWhenBusy: <R>(
  file: SqliteFile,
  waitMs: LockWaitMs,
  run: () => R extends PromiseLike<unknown> ? never : R, // a promise doesn't compile: its error would come after
) => R;

// src/facts/evolu/madeWhole.ts
/** The author's database there, whole: made apart and linked in when it isn't, never over one that is. */
export const madeWhole: (
  tables: AnyTables,
  where: { readonly folder: EvoluFolder; readonly author: Agent },
  running: Processes["running"],
) => Promise<void>;

// src/facts/parity/looks.ts
export interface Looks<S extends FactSchemas<S>> {
  readonly list: FactStore<S>["list"];
  readonly exclusive: FactStore<S>["exclusive"];
}
export const looksOver: <S extends FactSchemas<S>>(
  look: (type: FactType<S>) => Promise<Looked<S>>, // the first store's rows, and the gaps
  exclusive: FactStore<S>["exclusive"],
) => Looks<S>;
```

**`openedSqlite`** closes the connection if setting it up throws, so a refused open leaves nothing open. `lockedWhenBusy` goes round what can
wait: the open and its pragmas, `BEGIN IMMEDIATE`, a list, the migrations run, the backup's hold and its copy, `sqliteRowsIn`. **It's synchronous, and refuses a promise by its type** (cl-rv1's 1: an awaited `db.select()` runs after
it has returned, so its busy would pass by untold): the list is Drizzle's `.all()`. Its unit test is a list on a file held exclusively, seen failing first with the await. The lock file
and the migrations' list use `NEVER` and `isBusy` themselves, their waits being their callers'.

**`looksOver`** keeps two things: `inside`, raised while the command's own body runs, and `turn`, the end of a chain of promises.

- `list(type)` reads `inside` as it begins, then looks. No gap: the rows, and no lock. A gap, begun inside: `StoreParityError`.
  Otherwise it waits its turn, takes `exclusive`, and looks once more; still a gap, `StoreParityError`.
- `exclusive(body)` waits its turn, then raises `inside` in the stores' `exclusive` round `body` alone. A second look never raises it.
- A turn that fails doesn't stop the next. A command's `exclusive` asked for inside its own body would wait on itself for ever, so it throws, `can't happen`. The flag can't tell that from one asked for by something else while the body runs, which no command does; that throws too, and the code says so (cl-rv1's 4); the two callers there are (`signing.ts`:167 and 209) don't.
- No Node API: the flag and the chain are plain values, so it runs in a browser.

**`madeWhole`,** at every open as an author, in this order:

1. **Clear (C2):** each `making-<author>-<pid>-<unique>` of this author's whose process isn't running is removed, whether or not the author has a file. The name is
   read from its end, so `cl`'s clearing never takes `cl-vk7`'s; one that doesn't read as a making folder is left.
2. **The secrets, whole (C3):** where `authors/<author>.secret` or `group.secret` isn't there, it's written in this run's making folder, under its own name, readable by this user
   alone, and linked to its name; `EEXIST` means another made it first, and theirs is read. So one that's there is always whole. One an older dalbo left
   empty is thrown, naming the file: it can't be guessed.
3. **The database,** if the author has no file: opened in the making folder with the secrets from the store's own, one type listed, closed, and
   its file linked in, `EEXIST` the same. The working folder goes back before the making folder is removed, since Evolu opens its file from there.
4. **The making folder removed,** if this run made one. `<unique>` is letters and digits alone, so two opens in one process don't meet.

**Evolu alone's lock (C1, Design 7),** `src/facts/evolu/folderLocked.ts`: `folderLocked(own, { folder, held, lock, clock, lockWait })` gives `own` with the folder's lock taken for `exclusive`, and for a `write` or
`keep` outside it; a list takes none. It uses the hold it's given, or its own `exclusive`'s while that body runs, as the JSON store's `lockedIn` does: that rule moves to
`json/lockHeld.ts`, one function for both.

**How the open is told it's inside parity: it isn't told, it's another port.** `Facts` has `openSqlite` and `openJson` for a store as parity takes it; it gains `openEvolu`, the same, with no lock.
`open` with `kind: "evolu"` is that one with the lock round it. Only `parityOver` calls `openEvolu`, so there's no flag to give wrongly. **`adapters/timings.ts` wraps it too** (cl-rv1's 5): it wraps
`openSqlite`, `openJson` and `open`, and spreads the rest, so parity's Evolu would drop out of `DALBO_TIMINGS` unsaid. A unit test holds that parity's Evolu is timed. What else opens Evolu keeps the lock:

- `facts copy`, between a trio's stores, opens it by `open`: its `keep` takes the lock, or uses the hold it's given. Its sides are written one after another, so neither lock is taken inside the other.
- `DALBO_STORE=evolu` in a trio's folder takes it, so it and a trio's write wait for each other.
- `import` takes the lock of the folder it builds in, as the JSON store there does already.
- `migrate` holds the folder's lock itself, and opens no store that takes it.

**`everyEvoluStore(own, others)`:** each list asks `others.now()`, opens those not opened yet, and lists all. An author's open is kept as its
promise, so two lists at once share it; one that fails is forgotten, for the next list to try. Closing waits for any still opening, then closes in the reverse of opening, `own` last.

**`runRecorded(ctx, cwd, ran, asked, body, refuse)`:** `StoreLocked`, by `bodyError`, becomes `refuse(inner, lockedRefusal(error))`: the row says `refused`,
`STORE_LOCKED`, and the exit is 2. With no author, the same, and no row, as now.

**A close that fails after the body did:** `CommandError` gains `closeError`, the words of it, put there where a refusal is told by its class;
`refuse` prints it on stderr, after the refusal.

**`exitOf`** catches what `runCli` throws, and `bin/dalbo.ts` hears `uncaughtException` the same way, since Evolu's workers can throw outside any call: the error whole
on stderr, its cause and its suppressed one too, and exit 2.

**`factsOver`** takes one object, `FactsGiven` (C4); every function in the contract's code is built as `export const <name>: <Type> = …`.

**The ports, in tests:** `LockWait`, a few milliseconds; `OtherAuthors`, one that gives an author more the second time; `running`, a function;
`ParityParts`, memory stores; `Clock`, the stepped one.

## The parts, in order

Each is a commit or more, compiling, its unit tests at 100% coverage. Each of the two bugs starts with a unit test that fails on the code before it, every time.

0. **Before any change:** `main` merged in; `pnpm outdated -r` read and listed; `slices` and `poll --self` timed on a filled
   throwaway trio, three runs each, kept for part 7. **The moves alone,** nothing else in the commit: `evolu/`, `sqlite/`, their
   tests; `evoluStore.ts` and `sqliteStore.ts` split; the lint's Evolu fence, by path today
   (`src/facts/evolu*.ts`), takes in `src/facts/evolu/`, and nothing wider. `sizes` passes from here.
1. **Opening:** `openedSqlite`, `isBusy`, `lockedWhenBusy`, `holdingSqlite`; the seven calls; the lint rule narrowed to `sqliteFile.ts` and the contract's
   file; `LockWait` given all the way down, the defaults gone. `StoreLocked` gains `held`. `TEST_DALBO_LOCK_WAIT_MS`. **Bug 1 ends.**
2. **An author's database, whole:** `madeWhole`. **First, a whole command over one made apart, with facts written and read back by another
   process** (`sliks tx`, on Evolu alone and on the trio): if that fails, I stop and go to cl-albo1. **In that
   first trial, `checks/two-sends-24-pairs.mjs`,** a new author's 24 pairs on the trio: the prototype, with no `madeWhole`, failed 3, and this should fail none. Then the three
   callers, the clearing whether or not there's a file (C2), the secrets made whole (C3; `checks/secret-half-made.mjs` fails 3 of 3 on `main`, and passes here), and the backup's filter (C9).
3. **Fresh, and Evolu alone's lock:** `cache: false`; `OtherAuthors` and `everyEvoluStore`; then `folderLocked` and `Facts.openEvolu` (C18), timed. **First, a trial with a relay running:** two sends at once by one
   author on Evolu alone, 24 pairs, known and new. Evolu writes what a sync brings in whenever it comes, at the open and the close too, and dalbo's lock isn't held then, so a
   sync could still meet another process's write. Read, not seen: the trials so far may have had no relay. If one fails, I go to cl-albo1 before building past it.
4. **Two looks:** `looksOver` and `devParityStore` on it. **Bug 2 ends.**
5. **Holding:** the port's `holdingLock` gives the body's result or throws; `runRecorded` says it, once; the two catches and the four `held.held`
   go; `migrate`'s five catches, `bringUp`'s and `writeTo` pass it on; the refusal's words. `exitOf`, and `bin/dalbo.ts` on it.
6. **Closing:** `FactStore` an `AsyncDisposable`; `appIn` too; `await using` in the commands, `AsyncDisposableStack` in `parityOver`, `everyEvoluStore` and
   `differing`; `bodyError` where a refusal is told by its class; `close`, `end` and `using()` gone. The tests and helpers
   that call `close`, steps included, in one commit of their own that changes nothing else in them (C11).
7. **The docs,** those not already done with their part; the timings again; `slices/slice-033/checks/`' scripts run on the build;
   `pnpm check --force`; the hand-off.

**No one-time step at the land:** no row, schema, file or config changes. While older dalbos still run beside it (a worktree not yet merged), a new author's
first write by one of those can still show a database half made; that ends as each merges `main`.

## Words, in docs

| Doc                                     | What changes                                                                                      | Part |
| --------------------------------------- | ------------------------------------------------------------------------------------------------- | ---- |
| `docs/guide/stores.md` (`records`)      | opening, holding, closing, a read's second look, an author's database made whole                  | 1–6  |
| `docs/guide/style-guide.md` (`records`) | `node:sqlite` in one file; a wait given, never defaulted; `using` for what's closed               | 1, 6 |
| `docs/guide/commands.md` (`records`)    | `STORE_LOCKED`'s words, for every command that opens a store; a crash exits 2; the test-only wait | 5    |
| `packages/dalbo/README.md`              | the same, where it names the lock, the stores' code and the test variables                        | 1–6  |
| `docs/dalbo/features/`                  | cl-rv1's; none by me                                                                              |      |
| AGENTS.md                               | "`@evolu/*` only in `src/facts/evolu*.ts`" becomes that and `src/facts/evolu/`                    | 0    |

A page on `records` is changed in the records worktree and named for the checkpoint at the landing.

## Before handoff

- Every test and fixture searched for what changes: `close` in the 47 test files that name it or a store's lock, the moved paths, `busyMs`, `{ held: false }`, the old refusal's
  words ("is making or migrating").
- `slice-033-store-holding` and `main` merged in; `pnpm check --force`, whole. The scenarios that hold the old words fail till cl-rv1's are merged, and are named in the hand-off.
- **Risk: medium.** Every command opens its store this way. Where I'd look hardest: the queue in `looksOver` (a wait on itself), the making's working folder, and a
  catch that still hides `StoreLocked`. It asks cl-rv1 for the first two.

## Asked of the slice owner, and answered

cl-albo1 msg 713, 2026-12-22; each in `contract.md`.

1. **The signatures both halves call:** in the contract's code (C4). `appIn` is mine.
2. **The files that move:** as listed (C10).
3. **`migrate`'s catches:** `STORE_LOCKED`, with no backup named; the next run names it (C7).
4. **A refusal, then a close that fails:** the refusal, then the close's error, the refusal's exit (C8).

## What went differently from the plan, and why

Filled in as the work goes.

- **2026-12-22, round 1 of the reconciliation:** a dead maker's folder is cleared at every open, not only when the author has no file (M2); the secrets are made whole (G2), which
  I'd read past in `secretIn`.
- **2026-12-22, cl-rv1's review:** `lockedWhenBusy` refuses a promise by its type (1); what `exclusive` inside a body does is said (4).
- **2026-12-22, devalbo's amendment** ("no, we should add the lock and get this working clean/reliably for messaging"): `folderLocked` and `openEvolu`, in part 3.
- **2026-12-22, cl-rv1's round 2:** `openEvolu` timed (5). Its 6, a pair's `facts copy` and `DALBO_STORE=evolu` beside a pair's write, is cl-albo1's to decide.
- **2026-12-22, part 1:** a `MigrationsUrl` is read only by its brand, which Node's `URL` isn't, so it's opened as a new `URL` of its `href`.
- **2026-12-22, part 2's first trial failed,** and what it found is built in: a new author's first write was refused, 24 pairs of 24, "attempt to write a readonly database".
  Evolu's one platform in a process keeps every database it opened open till the process ends, its store closed or not, so the open after the making wrote through the
  making folder's file. The making has a platform of its own now (`platformApart`), ended before the file is linked, its locks by Evolu's own `testCreateLockManager`. My
  prototype only read, so it never showed. After: a new author's 24 pairs on the trio, all kept.
- **2026-12-22, found by the same trial:** two commands at once could both go to take the pending rows' file, and the second crashed, `ENOENT`, exit 1. The second goes on without it.
- **2026-12-22, part 3's trial passed:** Evolu alone, two sends at once by one author, 24 pairs each of a known author and a new one, with a relay running and without: all
  96 pairs kept both. The JSON store's rule for its lock (a hold given, `exclusive`'s, or the lock taken) is shared with Evolu's as `lockedOver`, in `json/lockHeld.ts`.
- **2026-12-22, part 4, with whole commands** (`checks/reads-while-sending.mjs`, on a trio, 25 seconds each, chance): one author sending without pause as three read. With one look, 2 of 30
  `sliks` were refused `STORE_PARITY`; with two, none of 31. **Not in the contract then, for cl-albo1 (C20 now, below):** the same run refused 2 reads of 46 `BOX_NOT_IMPORTED`. A plain read lists the
  rows, then the boxes' files (`sliks/reads/boxes.ts`), with no lock, so a message sent between the two is a file with no row. The file isn't touched by this slice.
- **2026-12-22, cl-albo1's msg 735,** on part 2: the making's platform of its own stands, no contract change. It takes its locks from `testCreateLockManager`, which Evolu exports for its own tests, so an Evolu
  upgrade has to pass this slice's test of it (`tests/unit/facts/evolu/`). The pending rows' file taken by two at once is case 1.
- **2026-12-22, part 5:** the five catches in `migrate` don't each pass a held lock on: `migrateFailed`, which they all call, throws it. `runRecorded` is given the CLI's `refuse`.
- **2026-12-22, C20** (cl-albo1's msg 733, from part 4's trial): the boxes' files listed before the rows. Every read goes through one function, `importedRowsIn`, so none can take them in the other order; `tx` lists
  its own. The five reads that take no lock failed on the old order, a message sent as its box is listed, and pass now. A `msg-0.md` is no message now, so it's skipped, where it was refused.
- **2026-12-22, part 6:** an Evolu store's last sync is what its stack does first, so its app ends though that sync fails. Which error was the body's is told in one file, `parity/bodyError.ts`, for every
  command. A promise returned without `await` from a function with `await using` settles after the store has closed: a test of mine did it, and none of `src` does.
- **2026-12-22, async held to bfg's principle 11** ("Async behaviour apart from logic"), as devalbo asked ("review devalbo software principles for async/await behavior as well"): two waits older than the slice have
  their own timers, `retried` and `waitFor`. Both are given a clock in this slice, in a commit of its own, their signatures changed (devalbo: "it's ok to change signatures, do things the right way in the moment... it's preferred"; my msg 292 to cl-albo1).
- **2026-12-22, C24:** `Clock` is as it was, `now` and `sleep`; the relay's wait takes `AlarmClock`, `Clock` with `later`, in `evolu/waitFor.ts`. `factsOver` is given it once, by `node.ts`. The unit tests of both waits
  step it by hand, so they take no time and say exactly when each gives up.
- **2026-12-22, C21** (cl-albo1's msg 736): the body a list began in is remembered as itself, not as a yes or no, and compared as its look ends. Two tests, a body ended and another body running by then, failed on the old
  rule and pass now.
- **2026-12-22, a fault of mine in part 6, found by the property suite** (TX-05 on the trio, every run): in `db10985d` I took the close out of `listIn`, the look at a store's migrations, and never put `using` in its place.
  SQLite shares a file's `-shm` between a process's connections, so with another dalbo holding the file, the read-only one left open made the write after it fail, "attempt to write a readonly database". The unit,
  integration and scenario suites all passed over it. Closed again, with a unit test that has a second process hold the file; it failed on the fault with the same words.
- **2026-12-22, part 7, the trials with real processes,** at `9bba6d60`. Two sends at once by one author, 24 pairs each of a known author and a new one, on the trio and on Evolu alone: 96 of 96 kept both. Two writes at once
  on Evolu alone, 16 rounds with a relay and 6 without: every row kept. Reads while another sends, 25 s: 170, none refused. A half-made secret: 3 of 3 kept both. A store a migration behind, held: `STORE_LOCKED`, nothing changed, and
  brought up once let go. The folder's lock held: refused on Evolu alone and the trio; SQLite alone and the pair go on, as neither takes it.
- **2026-12-22, part 7, the timings,** on the store of 300 slices the baseline used, `main` and this in turn, each three runs, twice. dalbo's own time: `slices` 88 ms and 87, no slower; `sliks` about 93 and 105; `poll --self` about 173 and 184.
  So those two take some 12 ms more, of about 380 and 460 whole: by `DALBO_TIMINGS`, all of it in the lists, Evolu's most. Likely, not measured apart, it's each list looking for the other authors' databases again (`OtherAuthors`), which keeps a new author's from being missed.
- **2026-12-22, `pnpm outdated -r`:** nothing to upgrade. drizzle-kit and drizzle-orm are listed only because their "latest" is older than the `1.0.0-rc.6` here.
- **2026-12-22, the secrets scan failed from step 0 on, and I hadn't run it:** its approval of the relay's address in `evoluRelay.ts` named the path the file had before the move. The row names the new one now, the line and its
  hash as they were, agreed by devalbo ("yes"). A step that moves a file runs `sizes`, `exclusions` and `secrets-scan`, whose lists name files by path, not the tests alone.
- **2026-12-22, `STORE_LOCKED` gave a wait under a second in ms,** where the contract has every wait in seconds (`0.2 s`), and a test of mine held it to that. Found by cl-rv1's checks (14 scenario runs), said by cl-ops1's msg 245; put right before the hand-off. dalbo's own wait read `10 s` either way.
