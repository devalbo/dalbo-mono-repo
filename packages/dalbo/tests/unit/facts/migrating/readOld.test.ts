import { NODE_TIMING, wsAt } from "dalbo-facts/shared-test";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { evoluFolderSchema } from "dalbo-store-evolu";
import { relayAddressSchema, agentSchema, STORE_FILES, TEN_SECONDS } from "dalbo-facts";
import { DALBO_SQLITE, openSqliteStore, sqliteFileSchema } from "dalbo-store-sqlite";
import type { OldRows } from "#src/facts/migrating/classify.ts";
import { readOldEvolu, readOldSqlite } from "../../../../src/facts/migrating/readOld.ts";
import { v1SqliteOf } from "../../../../src/facts/v1/stores.ts";
import { snapshotOf } from "../../../helpers/rebuilt.ts";
import { VERSION_1 } from "../../../helpers/storeConfigs.ts";
import { v1SliceFact, v1SliceUpdateFact } from "../../../helpers/older/v1Facts.ts";
import { makeVersionOne, VERSION_1_FACTS } from "../../../helpers/older/versionOne.ts";
import { tempFolder } from "dalbo-vitest-preset";

/** A version-1 store read for its rebuild (slice-003a2a, implementation 5), changing none of it. */

const NO_RELAY = relayAddressSchema.parse(wsAt("localhost:9/"));
const storeFolder = () => tempFolder("dalbo-v1-read-");

/** Each row's slice, by author, as a test compares them. */
const slicesOf = (rows: readonly Pick<OldRows["slice"][number], "slice" | "author">[]) =>
  rows.map(({ slice, author }) => `${slice} ${String(author)}`).toSorted();

const FACTS = [
  ...VERSION_1_FACTS,
  { author: "cl-x", fact: v1SliceUpdateFact({ slice: "slice-002", owner: null }) },
];

describe("a version-1 SQLite store read for its rebuild", () => {
  it("reads SQLite's rows, each with its id and author, its files as they were", async () => {
    // Arrange
    const store = storeFolder();
    await makeVersionOne(store, "sqlite", NO_RELAY, undefined, FACTS);
    const before = await snapshotOf(store);

    // Act
    const old = await readOldSqlite(
      sqliteFileSchema.parse(join(store, STORE_FILES.sqlite)),
      TEN_SECONDS,
      NODE_TIMING,
    );

    // Assert
    expect(slicesOf(old.slice)).toEqual(["slice-001 devalbo", "slice-002 cl-x"]);
    expect(slicesOf(old.sliceUpdate)).toEqual(["slice-002 cl-x"]);
    expect(old.sliceStarted).toEqual([]);
    expect(await snapshotOf(store)).toEqual(before);
  });
});

describe("a version-1 SQLite store read for its rebuild, held open or behind", () => {
  it("reads what's in SQLite's -wal too, a writer still holding it open", async () => {
    // Arrange
    const store = storeFolder();
    await makeVersionOne(store, "sqlite", NO_RELAY, undefined, VERSION_1_FACTS);
    const file = sqliteFileSchema.parse(join(store, STORE_FILES.sqlite));
    const writer = openSqliteStore(
      v1SqliteOf(DALBO_SQLITE.migrations),
      file,
      agentSchema.parse("cl-x"),
      TEN_SECONDS,
      NODE_TIMING,
    );

    // Act, Assert
    try {
      await writer.write([v1SliceFact({ slice: "slice-003", name: "third" })]);
      expect(existsSync(`${file}-wal`)).toBe(true);
      expect((await readOldSqlite(file, TEN_SECONDS, NODE_TIMING)).slice).toHaveLength(3);
    } finally {
      await writer[Symbol.asyncDispose]();
    }
  });

  it("reads a table SQLite hasn't got, behind version 1's last migration, as no rows", async () => {
    // Arrange
    const store = storeFolder();
    await makeVersionOne(store, "sqlite", NO_RELAY, VERSION_1.length - 4, VERSION_1_FACTS);

    // Act
    const old = await readOldSqlite(
      sqliteFileSchema.parse(join(store, STORE_FILES.sqlite)),
      TEN_SECONDS,
      NODE_TIMING,
    );

    // Assert
    expect([old.slice.length, old.sliceUpdate, old.sliceStarted]).toEqual([2, [], []]);
  });
});

describe("a version-1 Evolu store read for its rebuild", () => {
  it("reads Evolu's rows from every author's database, each once, its files as they were", async () => {
    // Arrange
    const store = storeFolder();
    await makeVersionOne(store, "evolu", NO_RELAY, undefined, FACTS);
    const before = await snapshotOf(store);

    // Act
    const old = await readOldEvolu(evoluFolderSchema.parse(join(store, STORE_FILES.evolu)));

    // Assert
    expect(slicesOf(old.slice)).toEqual(["slice-001 devalbo", "slice-002 cl-x"]);
    expect(slicesOf(old.sliceUpdate)).toEqual(["slice-002 cl-x"]);
    expect(await snapshotOf(store)).toEqual(before);
  });

  it("reads a row both authors' databases hold once, as the first author's by name", async () => {
    // Arrange
    const store = storeFolder();
    const fact = v1SliceFact({ slice: "slice-001", name: "first", plan: null });
    await makeVersionOne(store, "evolu", NO_RELAY, undefined, [
      { author: "devalbo", fact },
      { author: "cl-x", fact },
    ]);

    // Act
    const old = await readOldEvolu(evoluFolderSchema.parse(join(store, STORE_FILES.evolu)));

    // Assert
    expect(slicesOf(old.slice)).toEqual(["slice-001 cl-x"]);
  });
});
