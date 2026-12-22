# slice-033's contract

What both halves build to. On `records` till the slice starts; then on its branch, the code below as `*.contract.ts`, typechecked.
Changed only through cl-albo1.

## The interfaces

```ts
// src/facts/sqliteFile.ts: the only file in src/ that makes a DatabaseSync.
export const sqliteWaitSchema = defaultBranded(
  "SqliteWaitMs",
  z.number().int().nonnegative(),
).schema();
export type SqliteWaitMs = Inferred<typeof sqliteWaitSchema>;

/**
 * How long an open, and every statement after it, waits for another's lock. `NEVER` is for the
 * two whose wait is timed outside SQLite: the lock file (`holdLock`) and the migrations' list (`readMigrations`). A test may give a shorter one.
 */
export const SQLITE_WAIT = {
  FOR_ANOTHER: sqliteWaitSchema.parse(10_000),
  NEVER: sqliteWaitSchema.parse(0),
} as const;

export interface SqliteOpening {
  /** Always said: there's no default to forget. */
  readonly waitMs: SqliteWaitMs;
  readonly readOnly: boolean;
}

/** The file opened, waiting from its first statement on; closed by `using`. */
export type OpenedSqlite = (file: OpenableSqlite, how: SqliteOpening) => DatabaseSync;

/** `body` with every other writer of the file held off by `BEGIN IMMEDIATE`, for the backup's copy. */
export type HoldingSqlite = <R>(file: SqliteFile, body: () => R) => R;

// src/facts/store.ts: `close` goes; the rest is as it was.
export interface FactStore<S extends FactSchemas<S>> extends AsyncDisposable {}
```

- `OpenableSqlite` is a union of the brands the six callers hold now: the store's file, the lock's, a migration list's.
- `StoreLocked(folder, waitMs)`, as it is, is what SQLite's busy becomes: result code 5 in its low byte, so 261 too.

## Holding: which way, for what

| What's held                                             | By                          | Used by                                         |
| ------------------------------------------------------- | --------------------------- | ----------------------------------------------- |
| an open store, while its rows are read and then written | `store.exclusive(body)`     | every command that writes; parity's second look |
| the folder, with no store open or one being made        | `holdingLock(folder, body)` | `init`, `facts copy`, `import`, `migrate`       |
| the SQLite file, for a copy of it                       | `holdingSqlite(file, body)` | the backup                                      |

**The order is always the folder's lock, then SQLite's.** A body given a `LockHold` passes it on and never takes the lock again. `BEGIN` is
written in `sqliteStore.ts` (or the file its transactions are split to), `sqliteFile.ts` and `adapters/node/lock.ts`, nowhere else.

## The seams

| Port                               | Taken by                   | What it's asked                         | Its fake                                        |
| ---------------------------------- | -------------------------- | --------------------------------------- | ----------------------------------------------- |
| `ParityParts`                      | `devParityStore`           | a list from each store, and `exclusive` | the memory store, a row added between two lists |
| `LockPort`, `Clock`                | `holdLock`                 | one try, and a timed wait               | as now, the stepped clock                       |
| the authors' databases, looked for | every author's Evolu store | who's there now, each list              | a look that gives one more the second time      |

**How a check gets there,** with no luck needed (asked by cl-rv1 msg 313, cl-vk7 msg 278):

- **SQLite held while a store opens or writes:** another connection to the file holds `BEGIN IMMEDIATE`, or `BEGIN EXCLUSIVE` for the open;
  `openSqliteStore` takes its wait as an argument, `busyMs` now, so the check's is a fraction of a second. One integration
  test holds it past the real ten, for the command's words and its exit.
- **An author's first write between Evolu's open and its list:** the store opened in the test's process, the write run by the
  binary, then the list.
- **A write between two stores' lists:** a `ParityParts` store whose `list` runs the write before it returns.

## The refusals

| Code           | Said by                          | When                                                | Exit |
| -------------- | -------------------------------- | --------------------------------------------------- | ---- |
| `STORE_LOCKED` | every command that opens a store | the folder's lock or SQLite's held past ten seconds | 2    |
| `STORE_PARITY` | every command that lists         | the stores differ, and still do under `exclusive`   | 2    |

```text
dalbo: STORE_LOCKED: another dalbo has been using the store at <folder> for more than 10 s
  nothing was written: run this again once it's done
```

## The cases

1. Two commands opening one store at the same instant: both do their work.
2. SQLite's lock held past the wait, at a store's open and at a write: `STORE_LOCKED` each time, nothing written, no stack.
3. The folder's lock held past the wait: `STORE_LOCKED`, as now.
4. A store that has listed a type; another process writes one, by another author or by the same one; listed again in the same
   store: the new row is there, under `exclusive` and outside it.
5. A store open; an author with no database yet writes; listed: the row is there. And listed while that database is being
   made: the rows without it, or with it, never an error.
6. Parity, a row that lands between its first two stores' lists: the second look agrees, and the list is given.
7. Parity, a row truly missing from one store: `STORE_PARITY`, naming it, after two looks; within `exclusive`, after one.
8. Parity, no gap: `exclusive` is never taken.
9. Parity, a gap, and the lock held past the wait: `STORE_LOCKED`, not `STORE_PARITY`.
10. The third of three stores fails to open: the first two are closed, in the reverse of opening, and its error is said.
11. The body fails and the close fails: the body's error is said, with its own code.
12. A command given a hold (`init`, `import`) meets a gap: its second look uses that hold, and never waits on itself.

13. A command that throws what nothing expects: the error and its stack on stderr, exit 2; `poll --exit-code` the same, never 1.

## Answers
