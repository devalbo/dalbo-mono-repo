import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import { FACTS, factTypeNameSchema, fieldNameSchema } from "../../../src/facts/schema.ts";
import { agentSchema } from "../../../src/facts/sliceSchema.ts";
import {
  DALBO_SQLITE,
  openSqliteStore,
  type SqliteFile,
  sqliteFileSchema,
} from "../../../src/facts/sqliteStore.ts";
import { columnNameOf, type SqlName, tableNameOf } from "../../../src/facts/sqliteTables.ts";
import { factStoreContract } from "../../helpers/factStoreContract.ts";
import { sliceFact } from "../../helpers/sliceFacts.ts";

const freshFile = async (): Promise<SqliteFile> =>
  sqliteFileSchema.parse(join(await mkdtemp(join(tmpdir(), "dalbo-sqlite-")), "dalbo-db.sqlite"));
const MEMORY = sqliteFileSchema.parse(":memory:");

factStoreContract("sqlite", async () => {
  const file = await freshFile();
  return (author) => Promise.resolve(openSqliteStore(DALBO_SQLITE, file, author));
});

describe("the sqlite store's migrations", () => {
  it("make every fact type's table, with exactly its columns", async () => {
    const file = await freshFile();
    await openSqliteStore(DALBO_SQLITE, file, null).close();
    const raw = new DatabaseSync(file);
    const columnsOf = (table: SqlName) =>
      raw
        .prepare(`SELECT name FROM pragma_table_info(?)`)
        .all(table)
        .map((row) => String(row["name"]))
        .toSorted();
    for (const type of ["slice", "sliceUpdate", "sliceStarted"] as const) {
      expect(columnsOf(tableNameOf(factTypeNameSchema.parse(type)))).toEqual(
        [
          "id",
          "author",
          ...Object.keys(FACTS[type].shape).map((field) =>
            columnNameOf(fieldNameSchema.parse(field)),
          ),
        ].toSorted(),
      );
    }
    raw.close();
  });
});

describe("the sqlite store's checks", () => {
  it("refuses, in SQLite itself, a row the fact's schema would", async () => {
    const file = await freshFile();
    await openSqliteStore(DALBO_SQLITE, file, null).close();
    const raw = new DatabaseSync(file);
    // Plain strings on purpose: these rows go round the schema, straight to SQLite.
    const update = (state: string, note: string | null) => () =>
      raw
        .prepare(
          `INSERT INTO slice_update (id, repo, slice, state, note, at) VALUES ('x', 'r', 's', ?, ?, 'a')`,
        )
        .run(state, note);
    expect(update("done", null)).toThrow(/CHECK constraint failed: slice_update_state/u);
    expect(update("building", "")).toThrow(/CHECK constraint failed: slice_update_note/u);
    raw.close();
  });

  it("writes as no one when it has no author", async () => {
    const store = openSqliteStore(DALBO_SQLITE, MEMORY, null);
    await store.write([sliceFact()]);
    expect((await store.list("slice"))[0]?.author).toBeNull();
    await store.close();
  });
});

describe("the sqlite store's exclusive section", () => {
  it("holds every other writer off until it ends", async () => {
    const file = await freshFile();
    const holder = openSqliteStore(DALBO_SQLITE, file, agentSchema.parse("agent-a"));
    const other = openSqliteStore(DALBO_SQLITE, file, agentSchema.parse("agent-b"), 20);
    await holder.exclusive(async () => {
      await holder.write([sliceFact()]);
      await expect(other.write([sliceFact({ slice: "slice-002" })])).rejects.toThrow(
        /begin immediate/u,
      );
    });
    expect(await other.write([sliceFact({ slice: "slice-002" })])).toEqual({
      written: 1,
      skipped: 0,
    });
    expect(await holder.list("slice")).toHaveLength(2);
    await holder.close();
    await other.close();
  });

  it("keeps nothing it wrote when its body throws", async () => {
    const store = openSqliteStore(DALBO_SQLITE, MEMORY, null);
    await expect(
      store.exclusive(async () => {
        await store.write([sliceFact()]);
        throw new Error("changed its mind");
      }),
    ).rejects.toThrow("changed its mind");
    expect(await store.list("slice")).toEqual([]);
    await store.close();
  });
});
