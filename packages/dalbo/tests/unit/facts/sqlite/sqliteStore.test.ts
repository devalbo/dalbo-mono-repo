import { NODE_TIMING } from "../../../helpers/locks/timed.ts";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import { FACTS, factTypeNameSchema, fieldNameSchema } from "../../../../src/facts/schema.ts";
import { agentSchema } from "../../../../src/facts/sliceSchema.ts";
import {
  DALBO_SQLITE,
  makeSqliteStore,
  openSqliteStore,
  type SqliteFile,
  sqliteFileSchema,
} from "../../../../src/facts/sqliteStore.ts";
import { columnNameOf, type SqlName, tableNameOf } from "../../../../src/facts/sqliteTables.ts";
import { CommitFailed } from "../../../../src/facts/commitFailed.ts";
import { StoreWriteError } from "../../../../src/facts/storeWriteError.ts";
import { factStoreContract } from "../../../helpers/factStoreContract.ts";
import { sliceAddedFact, stateSetFact } from "../../../helpers/sliceFacts.ts";
import { failingCommitsIn, refusingIn } from "../../../helpers/storeFaults.ts";
import { tempFolder } from "dalbo-vitest-preset";
import { TEN_SECONDS } from "../../../../src/facts/lockWait.ts";
import { waitOf } from "../../../helpers/locks/memoryLock.ts";
import { StoreLocked } from "../../../../src/facts/json/storeLocked.ts";

/** A store's file, made as `dalbo init` makes it. */
const freshFile = (): Promise<SqliteFile> => {
  const file = sqliteFileSchema.parse(join(tempFolder("dalbo-sqlite-"), "dalbo-db.sqlite"));
  makeSqliteStore(DALBO_SQLITE, file, TEN_SECONDS, NODE_TIMING);
  return Promise.resolve(file);
};
const MEMORY = sqliteFileSchema.parse(":memory:");

factStoreContract("sqlite", async () => {
  const file = await freshFile();
  return {
    open: (author) =>
      Promise.resolve(openSqliteStore(DALBO_SQLITE, file, author, TEN_SECONDS, NODE_TIMING)),
    refusing: async (type) => {
      await openSqliteStore(DALBO_SQLITE, file, null, TEN_SECONDS, NODE_TIMING)[
        Symbol.asyncDispose
      ]();
      const lift = refusingIn(file, type);
      return () => {
        lift();
        return Promise.resolve();
      };
    },
  };
});

describe("the sqlite store's migrations", () => {
  it("are run by makeSqliteStore alone: a file is opened as it is (slice-003a2c, choice 3)", async () => {
    const file = sqliteFileSchema.parse(join(tempFolder("dalbo-sqlite-"), "dalbo-db.sqlite"));
    await openSqliteStore(DALBO_SQLITE, file, null, TEN_SECONDS, NODE_TIMING)[
      Symbol.asyncDispose
    ]();
    const raw = new DatabaseSync(file);
    expect(raw.prepare("SELECT name FROM sqlite_master").all()).toEqual([]);
    raw.close();
  });

  it("make every fact type's table, with exactly its columns", async () => {
    const file = await freshFile();
    await openSqliteStore(DALBO_SQLITE, file, null, TEN_SECONDS, NODE_TIMING)[
      Symbol.asyncDispose
    ]();
    const raw = new DatabaseSync(file);
    const columnsOf = (table: SqlName) =>
      raw
        .prepare(`SELECT name FROM pragma_table_info(?)`)
        .all(table)
        .map((row) => String(row["name"]))
        .toSorted();
    for (const type of ["sliceAdded", "sliceStateSet", "sliceStartedOnBranch"] as const) {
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
    await openSqliteStore(DALBO_SQLITE, file, null, TEN_SECONDS, NODE_TIMING)[
      Symbol.asyncDispose
    ]();
    const raw = new DatabaseSync(file);
    // Plain strings on purpose: these rows go round the schema, straight to SQLite.
    const stateSet = (reason: string | null, note: string | null) => () =>
      raw
        .prepare(
          `INSERT INTO slice_state_set (id, repo_id, at_time, slice_id, slice_state, state_reason, note) VALUES ('x', 'r', 'a', 's', 'building', ?, ?)`,
        )
        .run(reason, note);
    expect(stateSet("done", null)).toThrow(
      /CHECK constraint failed: slice_state_set_state_reason/u,
    );
    expect(stateSet(null, "")).toThrow(/CHECK constraint failed: slice_state_set_note/u);
    raw.close();
  });

  it("writes as no one when it has no author", async () => {
    const store = openSqliteStore(DALBO_SQLITE, MEMORY, null, TEN_SECONDS, NODE_TIMING);
    await store.write([sliceAddedFact()]);
    expect((await store.list("sliceAdded"))[0]?.author).toBeNull();
    await store[Symbol.asyncDispose]();
  });
});

describe("the sqlite store's exclusive section", () => {
  it("holds every other writer off until it ends", async () => {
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
    await holder.exclusive(async () => {
      await holder.write([sliceAddedFact()]);
      await expect(other.write([sliceAddedFact({ sliceId: "slice-002" })])).rejects.toThrow(
        StoreLocked,
      );
    });
    expect(await other.write([sliceAddedFact({ sliceId: "slice-002" })])).toMatchObject({
      written: 1,
      skipped: 0,
    });
    expect(await holder.list("sliceAdded")).toHaveLength(2);
    await holder[Symbol.asyncDispose]();
    await other[Symbol.asyncDispose]();
  });

  it("keeps nothing it wrote when its body throws", async () => {
    const store = openSqliteStore(DALBO_SQLITE, MEMORY, null, TEN_SECONDS, NODE_TIMING);
    await expect(
      store.exclusive(async () => {
        await store.write([sliceAddedFact()]);
        throw new Error("changed its mind");
      }),
    ).rejects.toThrow("changed its mind");
    expect(await store.list("sliceAdded")).toEqual([]);
    await store[Symbol.asyncDispose]();
  });
});

describe("the sqlite store's writes, all or none (slice-003a1, Design 3)", () => {
  it("keeps none of a write refused partway under exclusive, the body returning, not throwing", async () => {
    const file = await freshFile();
    const store = openSqliteStore(DALBO_SQLITE, file, null, TEN_SECONDS, NODE_TIMING);
    refusingIn(file, "sliceStateSet");
    // As signAndWriteWith does: the refusal comes back as a result, and the body returns.
    const refused = await store.exclusive(() =>
      store.write([sliceAddedFact(), stateSetFact()]).then(
        () => null,
        (error: unknown) => error,
      ),
    );
    expect(refused).toMatchObject({ message: "sqlite didn't take them (refused by the test)" });
    expect(await store.list("sliceAdded")).toEqual([]);
    expect(await store.write([sliceAddedFact({ sliceId: "slice-002" })])).toMatchObject({
      written: 1,
      skipped: 0,
    });
    await store[Symbol.asyncDispose]();
  });

  it("keeps none of a write refused partway outside exclusive", async () => {
    const file = await freshFile();
    const store = openSqliteStore(DALBO_SQLITE, file, null, TEN_SECONDS, NODE_TIMING);
    refusingIn(file, "sliceStateSet");
    await expect(store.write([sliceAddedFact(), stateSetFact()])).rejects.toMatchObject({
      message: "sqlite didn't take them (refused by the test)",
    });
    expect(await store.list("sliceAdded")).toEqual([]);
    await store[Symbol.asyncDispose]();
  });

  it("keeps none of a write whose refusal ended the whole transaction, in it or not", async () => {
    const file = await freshFile();
    const store = openSqliteStore(DALBO_SQLITE, file, null, TEN_SECONDS, NODE_TIMING);
    refusingIn(file, "sliceStateSet", "ROLLBACK");
    await expect(store.write([sliceAddedFact(), stateSetFact()])).rejects.toMatchObject({
      message: "sqlite didn't take them (refused by the test)",
    });
    // Under the lock, the refusal ends exclusive's transaction too, so its COMMIT finds none.
    await expect(
      store.exclusive(() => store.write([sliceAddedFact(), stateSetFact()]).catch(() => null)),
    ).rejects.toThrow(CommitFailed);
    expect(await store.list("sliceAdded")).toEqual([]);
    await store[Symbol.asyncDispose]();
  });
});

/** What a held write waits on: Evolu, in the pair, refusing or storing. */
const failing = (): Promise<void> => Promise.reject(new Error("evolu refused"));
const passing = (): Promise<void> => Promise.resolve();

describe("the sqlite store's held write (slice-003a1, the pair's hold)", () => {
  it("keeps the write once what it waits on resolves, and undoes it when that throws", async () => {
    const store = openSqliteStore(DALBO_SQLITE, MEMORY, null, TEN_SECONDS, NODE_TIMING);
    await expect(store.writeHeld([sliceAddedFact()], failing)).rejects.toThrow("evolu refused");
    expect(await store.list("sliceAdded")).toEqual([]);
    expect(await store.writeHeld([sliceAddedFact()], passing)).toMatchObject({
      written: 1,
      skipped: 0,
    });
    expect(await store.list("sliceAdded")).toHaveLength(1);
    await store[Symbol.asyncDispose]();
  });

  it("does the same under exclusive, a savepoint for each, the lock's COMMIT keeping the rest", async () => {
    const store = openSqliteStore(DALBO_SQLITE, MEMORY, null, TEN_SECONDS, NODE_TIMING);
    await store.exclusive(async () => {
      await expect(store.writeHeld([sliceAddedFact()], failing)).rejects.toThrow("evolu refused");
      await store.writeHeld([sliceAddedFact({ sliceId: "slice-002" })], passing);
    });
    expect((await store.list("sliceAdded")).map((row) => row.sliceId)).toEqual(["slice-002"]);
    await store[Symbol.asyncDispose]();
  });
});

describe("the sqlite store's refusal, in SQLite's words (cl-rv1's sign-off, finding 2)", () => {
  it("names sqlite and gives SQLite's reason, not Drizzle's failed query", async () => {
    const file = await freshFile();
    const store = openSqliteStore(DALBO_SQLITE, file, null, TEN_SECONDS, NODE_TIMING);
    refusingIn(file, "sliceAdded");
    const refused = await store.write([sliceAddedFact()]).catch((error: unknown) => error);
    expect(refused).toBeInstanceOf(StoreWriteError);
    expect(refused).toMatchObject({
      store: "sqlite",
      heldBy: [],
      message: "sqlite didn't take them (refused by the test)",
    });
    await store[Symbol.asyncDispose]();
  });
});

describe("the sqlite store's COMMIT failing (slice-003a1, CommitFailed)", () => {
  it("undoes a write whose own COMMIT failed, and says sqlite didn't take it", async () => {
    const file = await freshFile();
    const store = openSqliteStore(DALBO_SQLITE, file, null, TEN_SECONDS, NODE_TIMING);
    failingCommitsIn(file, "sliceAdded");
    const refused = await store.write([sliceAddedFact()]).catch((error: unknown) => error);
    expect(refused).toBeInstanceOf(CommitFailed);
    expect(refused).toBeInstanceOf(StoreWriteError);
    expect(refused).toMatchObject({
      store: "sqlite",
      heldBy: [],
      message: "sqlite didn't take them (FOREIGN KEY constraint failed)",
    });
    expect(await store.list("sliceAdded")).toEqual([]);
    await store[Symbol.asyncDispose]();
  });

  it("undoes everything exclusive's body wrote when its COMMIT fails", async () => {
    const file = await freshFile();
    const store = openSqliteStore(DALBO_SQLITE, file, null, TEN_SECONDS, NODE_TIMING);
    failingCommitsIn(file, "sliceAdded");
    await expect(
      store.exclusive(async () => {
        await store.write([stateSetFact()]);
        await store.write([sliceAddedFact()]);
      }),
    ).rejects.toThrow(CommitFailed);
    expect(await store.list("sliceAdded")).toEqual([]);
    expect(await store.list("sliceStateSet")).toEqual([]);
    await store[Symbol.asyncDispose]();
  });
});
