import { DatabaseSync } from "node:sqlite";
import { type HolderNotes, StoreLocked, storeFolderSchema, TEN_SECONDS } from "dalbo-facts";
import { NODE_TIMING, sliceAddedFact, toldBy, waitOf } from "dalbo-facts/shared-test";
import { describe, expect, it, vi } from "vitest";
import type { z } from "zod";
import { refusingIn } from "#shared-test/sqliteFaults.ts";
import { sqlNameSchema } from "#src/tables/sqliteTables.ts";
import { madeFile } from "#tests/helpers/madeFile.ts";
import { DALBO_SQLITE, openSqliteStore, sqliteFileSchema } from "dalbo-store-sqlite";

/** What planted faults found nothing tried (slice-057f): which lock it says it is, whose note it leaves, what it's closed by, and which names it takes. */

const MEMORY = sqliteFileSchema.parse(":memory:");

describe("SQLite's lock, by its name", () => {
  it("is said as it's waited for and held, and as it's refused", async () => {
    // Arrange
    const file = madeFile();
    const { timing, told } = toldBy(NODE_TIMING.clock);
    await using store = openSqliteStore(DALBO_SQLITE, file, null, waitOf(20), timing);
    using other = new DatabaseSync(file);

    // Act
    await store.write([sliceAddedFact({})]);
    other.exec("BEGIN IMMEDIATE");
    const refused = store.writeUnderWayEnds();

    // Assert
    await expect(refused).rejects.toThrow(StoreLocked);
    expect(told.map(({ what, lock }) => `${what} ${lock}`)).toStrictEqual([
      "waited sqlite",
      "held sqlite",
      "waited sqlite",
      "refused sqlite",
    ]);
  });
});

describe("a store in memory", () => {
  it("leaves no note of its lock, since it's nobody else's", async () => {
    // Arrange
    const had = vi.fn<HolderNotes["had"]>(() => Promise.resolve());
    const notes = { ...NODE_TIMING.naming.notesIn(storeFolderSchema.parse("/")), had };
    const timing = { ...NODE_TIMING, naming: { ...NODE_TIMING.naming, notesIn: () => notes } };
    await using store = openSqliteStore(DALBO_SQLITE, MEMORY, null, TEN_SECONDS, timing);

    // Act
    await store.write([sliceAddedFact({})]);

    // Assert
    expect(had).not.toHaveBeenCalled();
  });
});

describe("a store that's disposed of", () => {
  it("has closed its file, and reads no more", async () => {
    // Arrange
    const store = openSqliteStore(DALBO_SQLITE, madeFile(), null, TEN_SECONDS, NODE_TIMING);

    // Act
    await store[Symbol.asyncDispose]();

    // Assert
    await expect(store.list("sliceAdded")).rejects.toThrow("not open");
  });
});

describe("a row that's refused", () => {
  it("has SQLite's own error under dalbo's", async () => {
    // Arrange
    const file = madeFile();
    await using store = openSqliteStore(DALBO_SQLITE, file, null, TEN_SECONDS, NODE_TIMING);
    refusingIn(file, "sliceAdded", "ABORT");

    // Act, Assert
    await expect(store.write([sliceAddedFact({})])).rejects.toMatchObject({
      cause: { cause: { message: "refused by the test" } },
    });
  });
});

describe("names that are SQLite's", () => {
  it.each<readonly [path: z.input<typeof sqliteFileSchema>]>([
    ["/a/dalbo-db.db"],
    ["dalbo-db.sqlite.old"],
    ["memory"],
  ])("a store's file isn't %s", (path) => {
    // Act, Assert
    expect(() => sqliteFileSchema.parse(path)).toThrow(
      "the SQLite store's file is named dalbo-db.sqlite",
    );
  });

  it.each<readonly [name: z.input<typeof sqlNameSchema>]>([
    ["1st"],
    ["sliceAdded"],
    ["slice_added;"],
    ["a b"],
  ])("a table's isn't %s", (name) => {
    // Act, Assert
    expect(() => sqlNameSchema.parse(name)).toThrow(
      "an SQL name is lowercase letters, digits and underscores",
    );
  });
});
