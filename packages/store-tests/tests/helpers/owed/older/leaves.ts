import { cpSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { type FilePath, type HeldStore, JSONL_FS, TEN_SECONDS } from "dalbo-facts";
import { NODE_TIMING } from "dalbo-facts/shared-test";
import { evoluKeeping, evoluTableOf, EVOLU_TABLES } from "dalbo-store-evolu";
import { jsonFilesAt, lineOf, logOf, placedSchema } from "dalbo-store-json";
import {
  DALBO_SQLITE,
  makeSqliteStore,
  migrationsFolderSchema,
  openSqliteStore,
  sqliteTableOf,
} from "dalbo-store-sqlite";
import { sqliteIn } from "dalbo-store-sqlite/shared-test";
import { tempFolder } from "dalbo-vitest-preset";
import { EVOLU_GIVEN } from "#tests/helpers/owed/keepings.ts";
import { ANOTHER, ME } from "#tests/helpers/owed/words.ts";
import { jsonRootIn, storeFolderIn } from "#tests/helpers/realStores.ts";
import { OLD_WRITTEN, OLDER, type OlderRow, SLIK_WRITTEN } from "./rows.ts";

/** Each store as the older dalbo made it (slice-062d). */

/** This dalbo's migrations but the last so many: two came with `slikRelatesTo` and after it. */
export const migrationsBut = (last: 1 | 2): typeof DALBO_SQLITE.migrations => {
  const folder = tempFolder("dalbo-migrations-");
  const names = readdirSync(DALBO_SQLITE.migrations).toSorted();
  for (const name of names.slice(0, -last))
    cpSync(join(DALBO_SQLITE.migrations, name), join(folder, name), { recursive: true });
  return migrationsFolderSchema.parse(folder);
};

const { slikRelatesTo: _noTable, ...HAD_SQLITE } = DALBO_SQLITE.tables;
const { slikRelatesTo: _nor, ...HAD_EVOLU } = EVOLU_TABLES;
const OLDER_EVOLU = {
  facts: OLDER,
  tables: { ...HAD_EVOLU, slikWritten: evoluTableOf(OLD_WRITTEN) },
};

type Leaves = (top: FilePath, rows: readonly OlderRow[]) => Promise<void>;

const leavesSqlite: Leaves = async (top, rows) => {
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

const leavesEvolu: Leaves = async (top, rows) => {
  for (const author of [ME, ANOTHER]) {
    const theirs = rows.filter((row) => row.author === author);
    const keeping = evoluKeeping(OLDER_EVOLU, EVOLU_GIVEN)(storeFolderIn(top));
    await using own = await keeping.opened(author);
    await own.keep(theirs);
  }
};

/** The JSON store's lines, in the logs they go in. */
const leavesJson: Leaves = (top, rows) => {
  const files = jsonFilesAt(jsonRootIn(top));
  for (const { id, author, fact } of rows) {
    const path = files.at(logOf(placedSchema.parse(fact)));
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, lineOf({ ...fact, id, author }), { flag: "a" });
  }
  return Promise.resolve();
};

const LEAVES: Readonly<Record<HeldStore, Leaves>> = {
  sqlite: leavesSqlite,
  evolu: leavesEvolu,
  [JSONL_FS]: leavesJson,
};

/** The store in `top` made, and these rows in it. */
export const leavesStore = async (
  top: FilePath,
  store: HeldStore,
  rows: readonly OlderRow[],
): Promise<void> => {
  mkdirSync(storeFolderIn(top), { recursive: true });
  await LEAVES[store](top, rows);
};
