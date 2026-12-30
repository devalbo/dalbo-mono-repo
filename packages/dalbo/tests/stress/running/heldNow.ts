import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import {
  agentSchema,
  type DalboFacts,
  type FactStore,
  FACT_TYPES,
  type FilePath,
  filePathSchema,
  STORE_FILES,
  TEN_SECONDS,
} from "dalbo-facts";
import { NODE_TIMING } from "dalbo-facts/shared-test";
import { DALBO_EVOLU, evoluFolderSchema, openEvoluReader } from "dalbo-store-evolu";
import { DALBO_SQLITE, openSqliteStore, sqliteFileSchema } from "dalbo-store-sqlite";
import { loggedIn } from "#tests/helpers/jsonStoreHeld.ts";
import { storeOf } from "#tests/helpers/realDalbo.ts";
import { storeSetNameSchema } from "#tests/stress/judging/daily.contract.ts";
import { type OneStore, type Row, rowSchema, storesOf } from "./held.ts";

/** Prints every row each store has, as JSON: `node heldNow.ts <workspace> <store set>` (slice-031e; see held.ts). */

const rowsIn = async (opened: FactStore<DalboFacts>): Promise<readonly Row[]> => {
  await using store = opened;
  const rows: Row[] = [];
  for (const type of FACT_TYPES) {
    const listed = await store.list(type);
    for (const row of listed) rows.push(rowSchema.parse({ ...row, type }));
  }
  return rows;
};

const inSqlite = (store: FilePath): Promise<readonly Row[]> => {
  const file = sqliteFileSchema.parse(join(store, STORE_FILES.sqlite));
  return rowsIn(openSqliteStore(DALBO_SQLITE, file, null, TEN_SECONDS, NODE_TIMING));
};

/** Every author's database together, each row once. */
const inEvolu = async (store: FilePath): Promise<readonly Row[]> => {
  const folder = join(store, STORE_FILES.evolu);
  const authors = existsSync(join(folder, "authors")) ? readdirSync(join(folder, "authors")) : [];
  const rows = new Map<Row["id"], Row>();
  for (const secret of authors) {
    const author = agentSchema.parse(secret.replace(/\.secret$/u, ""));
    const reader = await openEvoluReader(DALBO_EVOLU, {
      folder: evoluFolderSchema.parse(folder),
      author,
    });
    const read = await rowsIn(reader);
    for (const row of read) rows.set(row.id, row);
  }
  return [...rows.values()];
};

const reading: Readonly<Record<OneStore, (workspace: FilePath) => Promise<readonly Row[]>>> = {
  sqlite: (workspace) => inSqlite(storeOf(workspace)),
  evolu: (workspace) => inEvolu(storeOf(workspace)),
  "jsonl-fs": async (workspace) => {
    const logged = await loggedIn(workspace);
    return logged.map(({ fact }) => rowSchema.parse(fact));
  },
};

const [folder = "", set = ""] = process.argv.slice(2);
const workspace = filePathSchema.parse(folder);
const held: (readonly [OneStore, readonly Row[]])[] = [];
for (const store of storesOf(storeSetNameSchema.parse(set))) {
  const rows = await reading[store](workspace);
  held.push([store, rows]);
}
// Evolu leaves a wait running after it's closed, which would hold the process for some seconds.
process.stdout.write(JSON.stringify(held), () => {
  process.exit();
});
