/**
 * dalbo-store-sqlite: dalbo's facts in one SQLite file, and the store folder's lock, which is a SQLite file too
 * (slice-031b). For its tests and dalbo's, `dalbo-store-sqlite/shared-test`.
 */
export {
  type HoldingSqliteTimed,
  type MakeSqliteStoreTimed,
  type OpenSqliteStoreTimed,
  type ReadMigrationsTimed,
} from "./given.ts";
export { knownMigrations } from "#src/keeping/known.ts";
export { sqliteKeeping } from "#src/keeping/sqliteKeeping.ts";
export { nodeLock, nodePagesLock } from "./nodeLock.ts";
export { type MigrationsUrl, migrationsUrlSchema } from "./openableSqlite.ts";
export { errcodeOf, isBusy, primary } from "./reason.ts";
export {
  holdingSqlite,
  lockedWhenBusy,
  openedSqlite,
  type SqliteConnection,
  sqliteLocked,
  unseenWait,
} from "./sqliteFile.ts";
export {
  DALBO_SQLITE,
  makeSqliteStore,
  type MigrationsFolder,
  migrationsFolderSchema,
  openSqliteStore,
  type SqliteFile,
  sqliteFileSchema,
  type SqliteSchema,
  type SqliteStore,
  VersionOneRowsHeld,
} from "./sqliteStore.ts";
export {
  columnNameOf,
  sqliteTableOf,
  type SqliteTables,
  tableNameOf,
} from "#src/tables/sqliteTables.ts";
