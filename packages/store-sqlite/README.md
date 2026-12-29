# dalbo-store-sqlite

dalbo's facts kept in one SQLite file, through drizzle on Node's own `node:sqlite`.

- **The store:** `openSqliteStore` and `makeSqliteStore`, over `DALBO_SQLITE`, dalbo's facts and their tables.
- **Its tables** (`src/tables/`), made from the facts' schemas, and **its migrations** (`src/migrations/`), written by
  `pnpm --filter dalbo-store-sqlite db:generate` after a schema changes: one new migration, the old ones kept.
- **The one place that opens a SQLite file,** `src/sqliteFile.ts`: the lint refuses `node:sqlite` anywhere else.
- **How it's looked after** (`src/keeping/`): `sqliteKeeping`, what `dalbo-store-interface` asks of a store. Its list of
  migrations, asked by an ordinary connection that makes no file; made or brought up; its file copied whole; and its
  rows read as they were written, before any migration is run.
- **Its own list is held to this dalbo's wherever its file is used** (slice-062): as it's opened, before any pragma that writes;
  in each write, just after `BEGIN IMMEDIATE`; and in each read, in the read's own transaction. One that differs is
  `StoreListDiffersError`, and nothing is read or written.
- **The store folder's lock,** `nodeLock`, which is a SQLite file of its own.

It imports `dalbo-facts`, `dalbo-brands` and `dalbo-store-interface`, never another store or `dalbo` (`package-rules`, in `pnpm check`). Which
stores are opened, set up, migrated and paired is `dalbo`'s.

`dalbo-store-sqlite/shared-test` is for tests alone: what this package's tests and `dalbo`'s both set up from.
