import { existsSync } from "node:fs";
import { StoreListDiffersError } from "dalbo-store-interface";
import { NODE_TIMING, sliceAddedFact, waitOf } from "dalbo-facts/shared-test";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import {
  type DalboFacts,
  FACTS,
  type FactType,
  factTypeNameSchema,
  fieldNameSchema,
  agentSchema,
  TEN_SECONDS,
  StoreLocked,
} from "dalbo-facts";
import {
  DALBO_SQLITE,
  makeSqliteStore,
  openSqliteStore,
  type SqliteFile,
  sqliteFileSchema,
} from "dalbo-store-sqlite";
import { columnNameOf, type SqlName, tableNameOf } from "#src/tables/sqliteTables.ts";
import { tempFolder } from "dalbo-vitest-preset";

/** A store's file, made as `dalbo init` makes it. */
const freshFile = (): Promise<SqliteFile> => {
  const file = sqliteFileSchema.parse(join(tempFolder("dalbo-sqlite-"), "dalbo-db.sqlite"));
  makeSqliteStore(DALBO_SQLITE, file, TEN_SECONDS, NODE_TIMING);
  return Promise.resolve(file);
};
/** Three kinds of fact about a slice. */
const OF_A_SLICE: readonly FactType<DalboFacts>[] = [
  "sliceAdded",
  "sliceStateSet",
  "sliceStartedOnBranch",
];
const MEMORY = sqliteFileSchema.parse(":memory:");

describe("the sqlite store's migrations", () => {
  it("are run by makeSqliteStore alone: a file that isn't there is refused, and none is made (slice-062)", () => {
    // Arrange
    const folder = tempFolder("dalbo-sqlite-");
    const file = sqliteFileSchema.parse(join(folder, "dalbo-db.sqlite"));

    // Act, Assert
    expect(() => openSqliteStore(DALBO_SQLITE, file, null, TEN_SECONDS, NODE_TIMING)).toThrow(
      StoreListDiffersError,
    );
    expect(existsSync(file)).toBe(false);
  });

  it("make every fact type's table, with exactly its columns", async () => {
    // Arrange
    const file = await freshFile();

    // Act
    await openSqliteStore(DALBO_SQLITE, file, null, TEN_SECONDS, NODE_TIMING)[
      Symbol.asyncDispose
    ]();

    // Assert
    const raw = new DatabaseSync(file);
    const columnsOf = (table: SqlName) =>
      raw
        .prepare(`SELECT name FROM pragma_table_info(?)`)
        .all(table)
        .map((row) => String(row.name))
        .toSorted();
    for (const type of OF_A_SLICE) {
      expect(columnsOf(tableNameOf(factTypeNameSchema.parse(type)))).toStrictEqual(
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
    // Arrange
    const file = await freshFile();
    await openSqliteStore(DALBO_SQLITE, file, null, TEN_SECONDS, NODE_TIMING)[
      Symbol.asyncDispose
    ]();
    const raw = new DatabaseSync(file);
    // Plain strings on purpose: these rows go round the schema, straight to SQLite.
    const stateSet = (reason: "done" | null, note: "" | null) => () =>
      raw
        .prepare(
          `INSERT INTO slice_state_set (id, repo_id, at_time, slice_id, slice_state, state_reason, note) VALUES ('x', 'r', 'a', 's', 'building', ?, ?)`,
        )
        .run(reason, note);

    // Act, Assert
    expect(stateSet("done", null)).toThrow(
      /CHECK constraint failed: slice_state_set_state_reason/u,
    );
    expect(stateSet(null, "")).toThrow(/CHECK constraint failed: slice_state_set_note/u);
    raw.close();
  });

  it("writes as no one when it has no author", async () => {
    // Arrange
    const store = openSqliteStore(DALBO_SQLITE, MEMORY, null, TEN_SECONDS, NODE_TIMING);

    // Act
    await store.write([sliceAddedFact({})]);

    // Assert
    const rows = await store.list("sliceAdded");
    expect(rows[0]?.author).toBeNull();
    await store[Symbol.asyncDispose]();
  });
});

describe("the sqlite store's exclusive section", () => {
  it("holds every other writer off until it ends", async () => {
    // Arrange
    const file = await freshFile();
    const holder = openSqliteStore(
      DALBO_SQLITE,
      file,
      agentSchema.parse("agent-a"),
      TEN_SECONDS,
      NODE_TIMING,
    );
    const other = openSqliteStore(
      DALBO_SQLITE,
      file,
      agentSchema.parse("agent-b"),
      waitOf(20),
      NODE_TIMING,
    );

    // Act, Assert
    await holder.exclusive(async () => {
      await holder.write([sliceAddedFact({})]);
      await expect(other.write([sliceAddedFact({ sliceId: "slice-002" })])).rejects.toThrow(
        StoreLocked,
      );
    });
    await expect(other.write([sliceAddedFact({ sliceId: "slice-002" })])).resolves.toMatchObject({
      written: 1,
      skipped: 0,
    });
    await expect(holder.list("sliceAdded")).resolves.toHaveLength(2);
    await holder[Symbol.asyncDispose]();
    await other[Symbol.asyncDispose]();
  });
});

describe("the sqlite store's exclusive section, its body throwing", () => {
  it("keeps nothing it wrote when its body throws", async () => {
    // Arrange
    const store = openSqliteStore(DALBO_SQLITE, MEMORY, null, TEN_SECONDS, NODE_TIMING);

    // Act, Assert
    await expect(
      store.exclusive(async () => {
        await store.write([sliceAddedFact({})]);
        throw new Error("changed its mind");
      }),
    ).rejects.toThrow("changed its mind");
    await expect(store.list("sliceAdded")).resolves.toStrictEqual([]);
    await store[Symbol.asyncDispose]();
  });
});
