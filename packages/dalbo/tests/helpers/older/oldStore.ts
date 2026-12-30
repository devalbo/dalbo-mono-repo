import { MAKING } from "#tests/helpers/sqlite/kept.ts";
import { DatabaseSync } from "node:sqlite";
import {
  factTypeNameSchema,
  fieldNameSchema,
  type OldRow,
  type StoreFolder,
  TEN_SECONDS,
} from "dalbo-facts";
import { NODE_TIMING } from "dalbo-facts/shared-test";
import {
  columnNameOf,
  DALBO_SQLITE,
  makeSqliteStore,
  type SqliteFile,
  tableNameOf,
} from "dalbo-store-sqlite";
import { sqliteIn } from "dalbo-store-sqlite/shared-test";
import { bringUpIn } from "#src/facts/layout/bringUp.ts";
import type { RebuiltStore } from "#src/facts/migrating/steps.ts";
import { migrationsUpTo } from "#tests/helpers/invented.ts";
import { REWRITER } from "./oldMessages.ts";

/** An older dalbo's store in `folder`, made with its rows and brought up (slice-012c, R8). */

/** `rows` written in `folder`'s store as an older dalbo writes them, a column a field. */
export const olderWrites = (folder: StoreFolder, rows: readonly OldRow[]): void => {
  using db = new DatabaseSync(sqliteIn(folder));
  for (const { type, id, author, fields } of rows) {
    const values = { id, author, ...fields };
    const columns = Object.keys(values).map((name) =>
      ["id", "author"].includes(name) ? name : columnNameOf(fieldNameSchema.parse(name)),
    );
    const table = tableNameOf(factTypeNameSchema.parse(type));
    const holes = columns.map(() => "?").join(", ");
    db.prepare(`INSERT INTO "${table}" (${columns.join(", ")}) VALUES (${holes})`).run(
      ...Object.values(values).map((value) => (typeof value === "boolean" ? Number(value) : value)),
    );
  }
};

/** A SQLite store at the sixth migration holding `rows` as an older dalbo wrote them, a column a field. */
export const sixthHolding = (folder: StoreFolder, rows: readonly OldRow[]): SqliteFile => {
  const file = sqliteIn(folder);
  const sixth = { ...DALBO_SQLITE, migrations: migrationsUpTo(6, false) };
  makeSqliteStore(sixth, file, TEN_SECONDS, NODE_TIMING);
  olderWrites(folder, rows);
  return file;
};

/** Its last migration by the same name, and another's SQL, as a draft of it had. */
export const lastRedrafted = (file: SqliteFile): void => {
  using db = new DatabaseSync(file);
  db.exec(
    "UPDATE __drizzle_migrations SET hash = lower(hex(zeroblob(32))) WHERE id = (SELECT max(id) FROM __drizzle_migrations)",
  );
};

/** `store` in `folder` brought up, its older rows rewritten by `REWRITER`. */
export const broughtUp = (folder: StoreFolder, store: RebuiltStore): ReturnType<typeof bringUpIn> =>
  bringUpIn(folder, store, { by: REWRITER, kept: null, rowsFrom: null }, MAKING);
