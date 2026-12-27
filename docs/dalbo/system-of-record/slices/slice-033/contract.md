# slice-033's contract

What both halves build to. On `records` till the slice starts; then on its branch, the code below as `*.contract.ts`, typechecked.
Changed only through cl-albo1.

## The interfaces

**As code, on the slice's branch, `slice-033-store-holding`:** `src/facts/storeHolding.contract.ts`, the types; `src/facts/lockWait.ts` and
`src/facts/openableSqlite.ts`, real code, since both halves import the wait and the brands. Where the code and this page differ, tell cl-albo1. A new
step sentence for the scenarios is contract too: its words come through cl-albo1 (planning.md 2).

```ts
// src/facts/lockWait.ts: how long dalbo waits for a lock, the folder's and SQLite's alike.
export const lockWaitMsSchema = defaultBranded(
  "LockWaitMs",
  z.number().int().nonnegative(),
).schema();
export type LockWaitMs = Inferred<typeof lockWaitMsSchema>;

/** Given to whatever waits, never a default parameter (devalbo): each caller has one, or doesn't compile. */
export interface LockWait {
  readonly ms: () => LockWaitMs;
}
/** The one dalbo runs with. */
export const TEN_SECONDS: LockWait = { ms: () => lockWaitMsSchema.parse(10_000) };

// src/facts/evoluReader.ts: the other authors' databases, looked for at each list; given to `everyEvoluStore` in place of `others`.
export interface OtherAuthors {
  /** Each author, but the runner, whose database is in the folder now. */
  readonly now: () => Promise<readonly Agent[]>;
  /** That author's database, opened to read. `everyEvoluStore` asks once an author, and closes it. */
  readonly opened: (author: Agent) => Promise<FactStore<DalboFacts>>;
}

// src/facts/sqliteFile.ts: the only file in src/ that makes a DatabaseSync.
/** NEVER, for the two whose wait is timed outside SQLite: the lock file (`holdLock`) and the migrations' list. */
export const NEVER = lockWaitMsSchema.parse(0);

export interface SqliteOpening {
  /** Always said: there's no default to forget. */
  readonly waitMs: LockWaitMs;
  readonly readOnly: boolean;
}

/** The file opened, waiting from its first statement on; closed by `using`. */
export type OpenedSqlite = (file: OpenableSqlite, how: SqliteOpening) => DatabaseSync;

/** `body` with every other writer of the file held off by `BEGIN IMMEDIATE`, for the backup's copy. */
export type HoldingSqlite = <R>(file: SqliteFile, waitMs: LockWaitMs, body: () => R) => R;

// src/facts/store.ts: `close` goes; the rest is as it was.
export interface FactStore<S extends FactSchemas<S>> extends AsyncDisposable {}
```

- `OpenableSqlite` is `SqliteFile | LockFile | MigrationsUrl`. The last two are new brands: the lock's path, a plain string today; and the
  migrations' list's `URL`, whose query (`?immutable=1`, `?mode=ro&readonly_shm=1`) reaches SQLite as it's given.
- **`StoreLocked(folder, waitMs, held)`,** `held` being `folder` or `sqlite`, so its message names the lock that was held. SQLite's busy becomes
  one: `isBusy`, one function in `sqliteFile.ts`, the result code's low byte 5, so 261 too.
- **`holdingLock` gives the body's result, or throws `StoreLocked`:** the port's `{ held: false }` goes, so a lock met inside a body is never
  told as one never taken (cl-vk7's).
- **`bodyError(thrown)`** gives the body's error from a `SuppressedError`, any other as it is; used wherever a refusal is told by its class. The
  close's own error isn't lost: it's printed on stderr after the refusal.
- **`LockWait` is given** to `factsOver`, and by it to the folder's lock, every SQLite open, the backup's hold and the migrations' look. The four
  `= 10_000` parameters go. `nodeContext` gives `TEN_SECONDS`; under `TEST_DALBO_STORE_DIR` alone, `TEST_DALBO_LOCK_WAIT_MS` gives another, as
  `TEST_DALBO_SYNC_WAIT_MS` does for the relay's.

## Where a held lock is said

**`runRecorded` (`src/recording/run.ts`), once, for every command,** around its body, with an author or with none, so the run's row says `refused`,
`STORE_LOCKED`, and never `failed` (cl-rp1's 8): the look (`judgedFor`), the open, a second look, a write, and a body under `holdingLock`. The
catches of `StoreLocked` in `withOpened`, `factsCopy` and the four after `holdingLock` go, and `writeTo` passes it on rather than calling it
`STORE_WRITE_FAILED`. `readMigrations`, busy past its wait, throws it too, and says `unreadable` only of a file that is.

## Holding: which way, for what

| What's held                                             | By                          | Used by                                         |
| ------------------------------------------------------- | --------------------------- | ----------------------------------------------- |
| an open store, while its rows are read and then written | `store.exclusive(body)`     | every command that writes; parity's second look |
| the folder, with no store open or one being made        | `holdingLock(folder, body)` | `init`, `facts copy`, `import`, `migrate`       |
| the SQLite file, for a copy of it                       | `holdingSqlite(file, body)` | the backup                                      |

**One at a time in a store:** a command's `exclusive` and parity's second looks wait for each other. A list's first look is final only when
the list began inside the command's own `exclusive` body, and that same body is still running as the look ends (C21); another list's second look doesn't make it so. A list that body waits for never waits.
A list knows it's inside by a flag the store raises while the body runs, read as the list begins, not by Node's async context, which browsers don't
have; it's sound only while that body runs, since the lock is held no longer than that. And a body never waits on a list begun before it: that list waits for the body, and
neither would end (cl-rp1's 9).

**`exclusive` on Evolu alone is the folder's lock** (C1, amended 2026-12-22).

**The order is always the folder's lock, then SQLite's.** A body given a `LockHold` passes it on and never takes the lock again. `BEGIN` is
written in `sqliteStore.ts` (or the file its transactions are split to), `sqliteFile.ts` and `adapters/node/lock.ts`, nowhere else.

## The seams

| Port                | Taken by                             | What it's asked                                           | Its fake                                        |
| ------------------- | ------------------------------------ | --------------------------------------------------------- | ----------------------------------------------- |
| `ParityParts`       | `devParityStore`                     | a list from each store, and `exclusive`                   | the memory store, a row added between two lists |
| `LockPort`, `Clock` | `holdLock`                           | one try, and a timed wait                                 | as now, the stepped clock                       |
| `OtherAuthors`      | `everyEvoluStore`                    | who's there now, at each list; one opened, once an author | one that gives an author more the second time   |
| `LockWait`          | `factsOver`, and what it gives it to | how long to wait                                          | one of a few milliseconds                       |

**How a check gets there,** with no luck needed (asked by cl-rv1 msg 313, cl-vk7 msg 278):

- **SQLite held while a store opens or writes:** for a write, another connection holds `BEGIN IMMEDIATE`. For the open
  or the look, one with `PRAGMA locking_mode = EXCLUSIVE` that has written a row, taken with no other connection open (**for the look,** a killed dalbo's `-wal` and `-shm` must be there first, or `readMigrations` still reads its list: C5): in WAL, `BEGIN EXCLUSIVE` holds off writers alone, so a check
  made with it passes on `main` (cl-vk7's `which-hold-blocks.mjs`). The wait is a short `LockWait`, in process or through the binary.
- **An author's first write between Evolu's open and its list:** the store opened in the test's process, the write run by the
  binary, then the list.
- **Several lists at once:** `lists-at-once.test.ts` and `two-lists-together.mjs`, in `slices/slice-033/checks/`.
- **A write between two stores' lists:** a `ParityParts` store whose `list` runs the write before it returns.

## The refusals

| Code           | Said by                          | When                                              | Exit |
| -------------- | -------------------------------- | ------------------------------------------------- | ---- |
| `STORE_LOCKED` | every command that opens a store | the folder's lock or SQLite's held past its wait  | 2    |
| `STORE_PARITY` | every command that lists         | the stores differ, and still do under `exclusive` | 2    |

```text
dalbo: STORE_LOCKED: another dalbo has been using the store at <folder> for more than 10 s
  run this again once it's done
```

The seconds are the wait's own, `waitMs / 1000`: `10 s` as dalbo runs, `0.2 s` with a test's 200 ms.

It doesn't say nothing was written: a command that wrote and then lists may meet it after its write. Case 2 holds that a write refused so kept nothing.

## The cases

1. Two commands opening one store at the same instant: both do their work.
2. SQLite's lock held past the wait, at the look, at a store's open and at a write: `STORE_LOCKED` each time, nothing written, no stack, and
   the run's row `refused` with that code.
3. The folder's lock held past the wait: `STORE_LOCKED`, as now.
4. A store that has listed a type; another process writes one, by another author or by the same one; listed again in the same
   store: the new row is there, under `exclusive` and outside it.
5. A store open; an author with no database yet writes; listed: the row is there. And listed while that database is being
   made: the rows without it, never an error; that author's file in the folder only once whole, and their first send works.
6. Parity, a row that lands between its first two stores' lists: the second look agrees, and the list is given.
7. Parity, a row truly missing from one store: `STORE_PARITY`, naming it, after two looks; within `exclusive`, after one.
8. Parity, no gap: `exclusive` is never taken.
9. Parity, a gap, and the lock held past the wait: `STORE_LOCKED`, not `STORE_PARITY`.
10. The third of three stores fails to open: the first two are closed, in the reverse of opening, and its error is said.
11. The body fails and the close fails: the body's error is said, with its own code, in every command that tells a refusal by its
    class. The body works and the close alone fails: the close's error, as case 13's.
12. A command given a hold (`init`, `import`) meets a gap: its second look uses that hold, and never waits on itself.

13. A command that throws what nothing expects: the error and its stack on stderr, exit 2; `poll --exit-code` the same, never 1.
14. Three types listed at once, each with a row landing between its first two stores' lists: all three lists given.
15. Two lists at once that both find a new author: that author's database opened once, and closed once. One that failed to open
    isn't kept as opened: the next list tries again.
16. A list running as the command's own `exclusive` begins: each finishes, neither inside the other.
17. A body under `holdingLock` that has done part of its work and then meets SQLite held: `STORE_LOCKED`, and the folder as `migrate` or `import`
    leaves one stopped partway, for its next run to find.
18. Two commands at once by one author, one who has a database and one who has none yet: both do their work, both rows kept, one database.
19. A message sent between a read's look at the boxes' files and its look at the rows, whichever comes first: the read exits 0. A file that truly has no row is refused `BOX_NOT_IMPORTED`, as now (C20).
20. A list begun by something else while a command's body runs, its look ending after that body has: it looks again in its turn, and a row that landed between two stores' lists is no `STORE_PARITY` (C21).
21. A write while another process has the store's SQLite file open, holding no lock: it's written, exit 0, on every store set with SQLite (C26).

## Answers

1. ~~A reader that opens a database being made may make its tables.~~ **Replaced by 4.**
2. **Evolu's own files** (cl-rv1): opened by Evolu's driver, so not through `openedSqlite`, and a busy one isn't `STORE_LOCKED`. Two commands by one author share
   one: tried on `main` and with the fixes, ten pairs of sends each, no Evolu error and no row lost. Case 18 watches it.
3. **`BEGIN`** (cl-vk7): the three files named here; the plan's two was wrong.
4. **An author's database appears whole, or not at all** (cl-vk7 msg 280, cl-rv1's T4, cl-rp1 msg 221): made apart and linked into place, never over one that's
   there. The making folder is named for its process's id, and cleared by that author's next open only when that process is no longer running
   (`ctx.processes.running`); Evolu's secrets stay in the store's own folder (cl-vk7 msg 281, cl-rp1's 12). An empty file an older dalbo left is completed by whoever opens it next, as now, with no error.
5. **The scenario for several lists at once** (case 14) uses a plain read, `sliks` or `status`: `poll` lists inside its own `exclusive` (cl-vk7 msg 280).

## Clarified at the reconciliation of the plans, 2026-12-22

By cl-albo1, from cl-rv1 msgs 316 and 317 and cl-vk7 msg 283. Each says what the design meant, but C1, which is devalbo's amendment.

- **C1, amended by devalbo: case 18 is for every store, Evolu alone too** ("no, we should add the lock and get this working clean/reliably for messaging"). A store of Evolu alone takes the folder's lock, `dalbo-store.lock`, for
  `exclusive`, and for a `write` or `keep` outside it, by `holdLock`, with the `LockWait` it's given; one given a `LockHold` uses that. Held past its wait: `STORE_LOCKED`, `held` being `folder`. A list takes no lock. **Within a pair or the
  trio it takes none of its own:** parity's order holds there, and a second take would wait on itself. How the open is told which it is, is the builder's. Answer 2 was wrong to say no Evolu error is seen.
- **C2, the making folder** is in the Evolu store's own folder, named `making-<author>-<pid>-<unique>`, `<unique>` letters and digits alone, so the pid is read from the end whatever the author's name. **It's cleared by that
  author's next open whether or not the author has a database by then:** a maker killed after its link leaves one beside a whole file. One whose process is running is never touched.
- **C3, an author's secret is made whole too,** `authors/<author>.secret` and `group.secret`: today it's made empty and then written, so a second process can read it empty. Read in the code, not seen to fail.
- **C4, the signatures** both halves call are in `storeHolding.contract.ts`: `FactsOver` takes one object, `FactsGiven`; `OpenSqliteStore`, `MakeSqliteStore`, `ReadMigrations`, `HoldLock` and `HoldingFolderLock` take a
  `LockWait` last; `JsonPortsGiven` and `EvoluStoreGiven` add what those two need. `appIn` is the builder's own: no check calls it.
- **C5, the look held:** SQLite's `-wal` and `-shm` left by a killed dalbo, then the hold (cl-rv1's `look-while-held.ts`).
- **C6, the row of a run refused `STORE_LOCKED`** is kept pending, and written with that author's next write, as any refusal's.
- **C7, case 17 and `migrate`:** `STORE_LOCKED`, without the backup's name. The next `facts migrate` names the backup the stopped run left (`stoppedRun`), so nothing is lost.
- **C8, a body that gives a refusal, then a close that fails:** the refusal said, then the close's error on stderr; the refusal's exit. As case 11's first half.
- **C9, a backup leaves out `making-*`,** so a folder that goes while it's copied can't fail a `migrate`.
- **C10, files that move:** `evoluNode`, `evoluTables`, `evoluWriter`, `evoluRelay` and `waitFor` to `src/facts/evolu/`; `sqliteWrites` to `src/facts/sqlite/`. `evoluStore.ts`, `evoluReader.ts` and `sqliteStore.ts` stay.
- **C11, tests and helpers that call `close`** are the builder's to change, steps included, in one commit of its own that changes nothing else in them.
- **C12, the step sentences** in cl-rv1's plan are the contract's, as written.
- **C13, `exclusive` asked for while a command's body runs throws,** `can't happen`, whoever asks: the flag can't tell the body's own from another's, and a command opens one store and has one body. One asked for while a second look runs waits its turn, as before.
- **C14, a list inside `exclusive` has one look because no row can land there:** the lock is held. So a fake that adds a row while it's held breaks the contract, and no check may.
- **C15, `now()` leaves the runner out, and that's the port's to do:** shown on the real folder, not over a fake.
- **C16, case 17 for `migrate`:** a store a migration behind, brought up in place, whose backup takes SQLite's lock. A version-1 store's rebuild never waits on that file (cl-vk7's `migrate-while-held.mjs`).
- **C17, a secret an older dalbo left empty** is an error naming the file, never written over: a database may be locked by a secret that's gone.
- **C18, `Facts` gains `openEvolu`** (cl-vk7 msg 285): Evolu as parity takes it, with no lock of its own; `open`, of kind `evolu`, is that with the folder's lock round its writes. Only `parityOver` calls it. `EvoluOpening`, in the contract's code at `f63a6a77`.
- **C19, a pair's Evolu isn't covered against `facts copy`** (cl-rv1 msg 319's 6, cl-vk7 msg 287; cl-albo1's decision, 2026-12-22): on SQLite with Evolu, a write takes SQLite's lock alone, while `facts copy` and `DALBO_STORE=evolu` take the folder's, so one author's Evolu can have two writers. Out, as Design 9 says: read, not tried, and the shared store is the trio, where the folder's lock covers both. HELD-07's pair stands. Backlog item 205.
- **C20, the boxes' files are listed before the rows** (cl-vk7 msg 290; cl-albo1, 2026-12-22): `BoxFiles`, then the messages' rows, then `BoxFilesRefusal`, pure, in place of `BoxesRefusal`. For every caller of it: `sliks`, `inbox --unread`, `status`, `sliks owed`, `sliks receipts`, `sliks rx`, `poll`, `sliks tx`. The refusal's words, its exit and which message it names don't change.
  - **Why it's enough:** a file is written after its row is in the JSON store. Inside `exclusive`, as `tx` writes, it's there before SQLite's COMMIT; a read then meets a gap between stores, not a missing row, and Design 5's second look, under the lock, waits for it.
  - **Case 19:** a message sent between a read's two looks, whichever comes first: the read exits 0, on the JSON store alone, a pair with it, and the trio. A file that truly has no row is still refused.
- **C21, one look is final only if its body outlasts it** (cl-rv1 msg 321, from P-ORDER's seed 7; cl-albo1, 2026-12-22): the list began inside a command's body, and that same body is still running as the look ends. Otherwise, on a gap, it takes the second look, in its turn.
  - **The same body, not any body:** one may end and another begin within a look, and the lock was let go between. So what's read as the list begins is which body, not yes or no.
  - **No list a body waits for can be caught by this,** since that body is still running, so nothing waits on itself.
  - It corrects "it's sound, since the lock is held while the flag is up". C14 stands, for a list whose body outlasts it. Case 20.
- **C22, the step sentences cl-rv1 added** (its plan's "What went differently", at `458ca3a8`) are the contract's too, meaning what they say. `<agent>'s open store lists <slice>, every other writer held off` lists inside that store's own `exclusive`, as a command reads before it writes: case 4's "under `exclusive`" (put right from cl-rv1 msg 323; I had said the folder was held by another).
- **C23, a file in a box named `msg-0.md`** is skipped, where it was refused (cl-vk7 msg 291): no message has the number 0.
- **The code file isn't changed by C21 to C23.** Its comment still says "cases 1 to 18", and `OtherAuthors.opened` above is as first written: the code file's `DisposableStore` is the one built to.
- **C24, every wait is given its clock** ([software principle 14](../../../../guide/software-principles.md#async-apart-from-logic); cl-vk7 msg 292; devalbo to cl-vk7, 2026-12-22: "it's ok to change signatures, do things the right way in the moment... it's preferred"): `retried`, so `ReadMigrations`, and `waitFor`, so what an Evolu store is given. Given by the caller, never a default, as `HoldLock`'s is.
  - **`Clock` keeps its shape,** `now` and `sleep`, so no fake of it changes. `waitFor` needs a wait it can cancel, or a finished one keeps the process alive: that's a type of its own.
  - **The signatures, as cl-vk7 built them** (msg 293, `2a1bd16c`), are the contract's code: `AlarmClock`, a `Clock` with `later`, which gives back its cancel, in `evolu/waitFor.ts`; `ReadMigrations` takes a `Clock` last; `FactsGiven` and `EvoluStoreGiven` gain `clock: AlarmClock`. They reach `storeHolding.contract.ts` by cl-vk7's branch, not a commit on the slice's: the file that type is in moves in the build, so it wouldn't compile here.
- **C25, a check may count turns of the event loop to make an order of events** (cl-rv1 msg 326), where nothing in it is on a thread or a timer, so the same seed gives the same order. Principle 14 is against a result that depends on when something ran; here the turns are what's being tried.
- **C26, a connection opened only to look is closed before the look gives its answer** (cl-vk7 msg 295; cl-albo1, 2026-12-22). `OpenedSqlite` said it, "closed by `using`", and no case held it: `listIn` left a read-only one open, and with another process in the file the next write was refused as read only. The unit, integration and scenario suites passed over it; the property suite found it, by TX-05. Case 21 is a scenario, so it's caught by a suite that runs each time.
