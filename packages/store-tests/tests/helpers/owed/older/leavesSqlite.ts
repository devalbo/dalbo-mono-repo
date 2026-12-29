import { cpSync, mkdirSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { type FilePath, TEN_SECONDS } from "dalbo-facts";
import { NODE_TIMING } from "dalbo-facts/shared-test";
import {
  DALBO_SQLITE,
  makeSqliteStore,
  migrationsFolderSchema,
  openSqliteStore,
  sqliteTableOf,
} from "dalbo-store-sqlite";
import { sqliteIn } from "dalbo-store-sqlite/shared-test";
import { tempFolder } from "dalbo-vitest-preset";
import { storeFolderIn } from "#tests/helpers/realStores.ts";
import { type Leaves, OLD_WRITTEN, OLDER, SLIK_WRITTEN } from "./rows.ts";

/** SQLite's store as an older dalbo made it (slice-062d). */

/** This dalbo's migrations but the last so many: two came with `slikRelatesTo` and after it. */
const migrationsBut = (last: 1 | 2): typeof DALBO_SQLITE.migrations => {
  const folder = tempFolder("dalbo-migrations-");
  const names = readdirSync(DALBO_SQLITE.migrations).toSorted();
  for (const name of names.slice(0, -last))
    cpSync(join(DALBO_SQLITE.migrations, name), join(folder, name), { recursive: true });
  return migrationsFolderSchema.parse(folder);
};

/** One made by a dalbo that hadn't this one's last migration, empty. */
export const madeWithoutLast = (top: FilePath): void => {
  const folder = storeFolderIn(top);
  mkdirSync(folder, { recursive: true });
  const older = { ...DALBO_SQLITE, migrations: migrationsBut(1) };
  makeSqliteStore(older, sqliteIn(folder), TEN_SECONDS, NODE_TIMING);
};

const { slikRelatesTo: _noTable, ...HAD_SQLITE } = DALBO_SQLITE.tables;
export const leavesSqlite: Leaves = async (top, rows) => {
  const schema = {
    facts: OLDER,
    tables: { ...HAD_SQLITE, slikWritten: sqliteTableOf(SLIK_WRITTEN, OLD_WRITTEN) },
    migrations: migrationsBut(2),
  };
  const file = sqliteIn(storeFolderIn(top));
  makeSqliteStore(schema, file, TEN_SECONDS, NODE_TIMING);
  await using all = openSqliteStore(schema, file, null, TEN_SECONDS, NODE_TIMING);
  await all.keep(rows);
};
