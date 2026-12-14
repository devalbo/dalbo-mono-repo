import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import { FACTS, factTypeNameSchema, fieldNameSchema } from "../../../src/facts/schema.ts";
import { agentSchema } from "../../../src/facts/sliceSchema.ts";
import {
  DALBO_SQLITE,
  makeSqliteStore,
  openSqliteStore,
  type SqliteFile,
  sqliteFileSchema,
} from "../../../src/facts/sqliteStore.ts";
import { columnNameOf, type SqlName, tableNameOf } from "../../../src/facts/sqliteTables.ts";
import { CommitFailed } from "../../../src/facts/commitFailed.ts";
import { StoreWriteError } from "../../../src/facts/storeWriteError.ts";
import { factStoreContract } from "../../helpers/factStoreContract.ts";
import { kindsContract } from "../../helpers/kindsContract.ts";
import { KIND_SQLITE } from "../../helpers/kindTables.ts";
import { sliceFact, sliceUpdateFact } from "../../helpers/sliceFacts.ts";
import { failingCommitsIn, refusingIn } from "../../helpers/storeFaults.ts";

/** A store's file, made as `dalbo init` makes it. */
const freshFile = async (): Promise<SqliteFile> => {
  const file = sqliteFileSchema.parse(
    join(await mkdtemp(join(tmpdir(), "dalbo-sqlite-")), "dalbo-db.sqlite"),
  );
  makeSqliteStore(DALBO_SQLITE, file);
  return file;
};
const MEMORY = sqliteFileSchema.parse(":memory:");

factStoreContract("sqlite", async () => {
  const file = await freshFile();
  return {
    open: (author) => Promise.resolve(openSqliteStore(DALBO_SQLITE, file, author)),
    refusing: async (type) => {
      await openSqliteStore(DALBO_SQLITE, file, null).close();
      const lift = refusingIn(file, type);
      return () => {
        lift();
        return Promise.resolve();
      };
    },
  };
});

kindsContract("sqlite", async () => {
  const file = sqliteFileSchema.parse(
    join(await mkdtemp(join(tmpdir(), "dalbo-sqlite-")), "dalbo-db.sqlite"),
  );
  makeSqliteStore(KIND_SQLITE, file);
  return (author) => Promise.resolve(openSqliteStore(KIND_SQLITE, file, author));
});

describe("the sqlite store's migrations", () => {
  it("are run by makeSqliteStore alone: a file is opened as it is (slice-003a2c, choice 3)", async () => {
    const file = sqliteFileSchema.parse(
      join(await mkdtemp(join(tmpdir(), "dalbo-sqlite-")), "dalbo-db.sqlite"),
    );
    await openSqliteStore(DALBO_SQLITE, file, null).close();
    const raw = new DatabaseSync(file);
    expect(raw.prepare("SELECT name FROM sqlite_master").all()).toEqual([]);
    raw.close();
  });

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

describe("the sqlite store's checks, under the kinds (slice-003a2a)", () => {
  it("refuses, in SQLite itself, a whole number under its least, or a yes or no not 1 or 0", async () => {
    const file = sqliteFileSchema.parse(
      join(await mkdtemp(join(tmpdir(), "dalbo-sqlite-")), "dalbo-db.sqlite"),
    );
    makeSqliteStore(KIND_SQLITE, file);
    const raw = new DatabaseSync(file);
    // Plain values on purpose: these rows go round the schema, straight to SQLite.
    const ended = (durationMs: number | string) => () =>
      raw
        .prepare(
          `INSERT INTO run_ended (id, at_time, run_id, run_outcome, duration_ms) VALUES ('x', 'a', 'r', 'stopped', ?)`,
        )
        .run(durationMs);
    expect(ended(-1)).toThrow(/CHECK constraint failed: run_ended_duration_ms/u);
    expect(ended(1.5)).toThrow(/CHECK constraint failed: run_ended_duration_ms/u);
    expect(ended("ten")).toThrow(/CHECK constraint failed: run_ended_duration_ms/u);
    const labelled = (atEntry: number) => () =>
      raw
        .prepare(
          `INSERT INTO row_labelled (id, at_time, about_kind, about_id, label, labels_blob, labelled_at_entry) VALUES ('y', 'a', 'sliceAdded', 'i', 'nit', 'b', ?)`,
        )
        .run(atEntry);
    expect(labelled(2)).toThrow(/CHECK constraint failed: row_labelled_labelled_at_entry/u);
    expect(labelled(1)).not.toThrow();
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
        /database is locked/u,
      );
    });
    expect(await other.write([sliceFact({ slice: "slice-002" })])).toMatchObject({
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

describe("the sqlite store's writes, all or none (slice-003a1, Design 3)", () => {
  it("keeps none of a write refused partway under exclusive, the body returning, not throwing", async () => {
    const file = await freshFile();
    const store = openSqliteStore(DALBO_SQLITE, file, null);
    refusingIn(file, "sliceUpdate");
    // As signAndWriteWith does: the refusal comes back as a result, and the body returns.
    const refused = await store.exclusive(() =>
      store.write([sliceFact(), sliceUpdateFact()]).then(
        () => null,
        (error: unknown) => error,
      ),
    );
    expect(refused).toMatchObject({ message: "sqlite didn't take them (refused by the test)" });
    expect(await store.list("slice")).toEqual([]);
    expect(await store.write([sliceFact({ slice: "slice-002" })])).toMatchObject({
      written: 1,
      skipped: 0,
    });
    await store.close();
  });

  it("keeps none of a write refused partway outside exclusive", async () => {
    const file = await freshFile();
    const store = openSqliteStore(DALBO_SQLITE, file, null);
    refusingIn(file, "sliceUpdate");
    await expect(store.write([sliceFact(), sliceUpdateFact()])).rejects.toMatchObject({
      message: "sqlite didn't take them (refused by the test)",
    });
    expect(await store.list("slice")).toEqual([]);
    await store.close();
  });

  it("keeps none of a write whose refusal ended the whole transaction, in it or not", async () => {
    const file = await freshFile();
    const store = openSqliteStore(DALBO_SQLITE, file, null);
    refusingIn(file, "sliceUpdate", "ROLLBACK");
    await expect(store.write([sliceFact(), sliceUpdateFact()])).rejects.toMatchObject({
      message: "sqlite didn't take them (refused by the test)",
    });
    // Under the lock, the refusal ends exclusive's transaction too, so its COMMIT finds none.
    await expect(
      store.exclusive(() => store.write([sliceFact(), sliceUpdateFact()]).catch(() => null)),
    ).rejects.toThrow(CommitFailed);
    expect(await store.list("slice")).toEqual([]);
    await store.close();
  });
});

/** What a held write waits on: Evolu, in the pair, refusing or storing. */
const failing = (): Promise<void> => Promise.reject(new Error("evolu refused"));
const passing = (): Promise<void> => Promise.resolve();

describe("the sqlite store's held write (slice-003a1, the pair's hold)", () => {
  it("keeps the write once what it waits on resolves, and undoes it when that throws", async () => {
    const store = openSqliteStore(DALBO_SQLITE, MEMORY, null);
    await expect(store.writeHeld([sliceFact()], failing)).rejects.toThrow("evolu refused");
    expect(await store.list("slice")).toEqual([]);
    expect(await store.writeHeld([sliceFact()], passing)).toMatchObject({ written: 1, skipped: 0 });
    expect(await store.list("slice")).toHaveLength(1);
    await store.close();
  });

  it("does the same under exclusive, a savepoint for each, the lock's COMMIT keeping the rest", async () => {
    const store = openSqliteStore(DALBO_SQLITE, MEMORY, null);
    await store.exclusive(async () => {
      await expect(store.writeHeld([sliceFact()], failing)).rejects.toThrow("evolu refused");
      await store.writeHeld([sliceFact({ slice: "slice-002" })], passing);
    });
    expect((await store.list("slice")).map((row) => row.slice)).toEqual(["slice-002"]);
    await store.close();
  });
});

describe("the sqlite store's refusal, in SQLite's words (cl-rv1's sign-off, finding 2)", () => {
  it("names sqlite and gives SQLite's reason, not Drizzle's failed query", async () => {
    const file = await freshFile();
    const store = openSqliteStore(DALBO_SQLITE, file, null);
    refusingIn(file, "slice");
    const refused = await store.write([sliceFact()]).catch((error: unknown) => error);
    expect(refused).toBeInstanceOf(StoreWriteError);
    expect(refused).toMatchObject({
      store: "sqlite",
      heldBy: null,
      message: "sqlite didn't take them (refused by the test)",
    });
    await store.close();
  });
});

describe("the sqlite store's COMMIT failing (slice-003a1, CommitFailed)", () => {
  it("undoes a write whose own COMMIT failed, and says sqlite didn't take it", async () => {
    const file = await freshFile();
    const store = openSqliteStore(DALBO_SQLITE, file, null);
    failingCommitsIn(file, "slice");
    const refused = await store.write([sliceFact()]).catch((error: unknown) => error);
    expect(refused).toBeInstanceOf(CommitFailed);
    expect(refused).toBeInstanceOf(StoreWriteError);
    expect(refused).toMatchObject({
      store: "sqlite",
      heldBy: null,
      message: "sqlite didn't take them (FOREIGN KEY constraint failed)",
    });
    expect(await store.list("slice")).toEqual([]);
    await store.close();
  });

  it("undoes everything exclusive's body wrote when its COMMIT fails", async () => {
    const file = await freshFile();
    const store = openSqliteStore(DALBO_SQLITE, file, null);
    failingCommitsIn(file, "slice");
    await expect(
      store.exclusive(async () => {
        await store.write([sliceUpdateFact()]);
        await store.write([sliceFact()]);
      }),
    ).rejects.toThrow(CommitFailed);
    expect(await store.list("slice")).toEqual([]);
    expect(await store.list("sliceUpdate")).toEqual([]);
    await store.close();
  });
});
