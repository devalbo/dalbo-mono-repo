import { MAKING } from "#tests/helpers/sqlite/kept.ts";
import { NODE_TIMING, factOf, scratchFolder } from "dalbo-facts/shared-test";
import { statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import {
  evoluAuthorsIn,
  evoluFileOf,
  openEvoluReader,
  type EvoluFolder,
  evoluFolderSchema,
  evoluUnsynced,
} from "dalbo-store-evolu";
import { broughtUpIn } from "#tests/helpers/older/bringing/databaseUp.ts";
import {
  agentSchema,
  type StoreFolder,
  storeFolderSchema,
  blobSchema,
  measureNameSchema,
  stageNameSchema,
  DEFAULT_LISTS,
  TEN_SECONDS,
} from "dalbo-facts";
import { DALBO_SQLITE, makeSqliteStore, openSqliteStore } from "dalbo-store-sqlite";
import {
  INVENTED_EVOLU,
  inventedSqlite,
  migrationsUpTo,
  sqliteUpTo,
} from "#tests/helpers/invented.ts";
import { migrationNameSchema } from "dalbo-store-interface";
import { v1SliceFact } from "#tests/helpers/older/v1Facts.ts";
import { evoluAuthorMade } from "#tests/helpers/storeFiles.ts";
import { sqliteIn, VERSION_1, VERSION_4, listOnceIn } from "dalbo-store-sqlite/shared-test";
import { factsGiven } from "#shared-test/opening.ts";

// Its tests start programs (slice-031h).
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const AUTHOR = agentSchema.parse("cl-vk7");

/** A store folder of a test's own, empty. */
const storeFolder = () => storeFolderSchema.parse(scratchFolder().folder);

/** Evolu's folder in the store's, not made yet. */
const evoluIn = (folder: StoreFolder) => evoluFolderSchema.parse(join(folder, "dalbo-db-evolu"));

/** Evolu's store with a kind more than version 1 had. */
const withInvented = evoluUnsynced(INVENTED_EVOLU, factsGiven({}));

/** The file of the author's database in `folder`. */
const fileIn = async (folder: EvoluFolder) => {
  const file = await evoluFileOf(folder, AUTHOR);
  if (file === null) throw new Error("the author's database is there");
  return file;
};

/** Version 1's SQLite, all five: what these bring a store up to (slice-003a2a moved it to `v1/`). */
const v1Sqlite = () => sqliteUpTo(5);

/** What the version-1 SQLite store at `file` holds of slices, by id, author and fields. */
const slicesIn = async (file: ReturnType<typeof sqliteIn>, sqlite: ReturnType<typeof v1Sqlite>) => {
  const store = openSqliteStore(sqlite, file, null, TEN_SECONDS, NODE_TIMING);
  const rows = await store.list("slice");
  await store[Symbol.asyncDispose]();
  return rows;
};

describe("SQLite brought up (Design 2, its 4; Design 3)", () => {
  it("from version 1's first four to all five, its facts unchanged", async () => {
    // Arrange
    const folder = storeFolder();
    const file = sqliteIn(folder);
    makeSqliteStore(sqliteUpTo(4), file, TEN_SECONDS, NODE_TIMING);
    const older = openSqliteStore(sqliteUpTo(4), file, AUTHOR, TEN_SECONDS, NODE_TIMING);
    await older.write([v1SliceFact({})]);
    await older[Symbol.asyncDispose]();
    const before = await slicesIn(file, sqliteUpTo(4));

    // Act
    makeSqliteStore(v1Sqlite(), file, TEN_SECONDS, NODE_TIMING);

    // Assert
    expect(listOnceIn(file)).toStrictEqual({ is: "list", migrations: VERSION_1 });
    await expect(slicesIn(file, v1Sqlite())).resolves.toStrictEqual(before);
    expect(before).toHaveLength(1);
  });

  it("to a schema with an invented fact: its table made, the facts there kept", async () => {
    // Arrange
    const folder = storeFolder();
    const file = sqliteIn(folder);
    makeSqliteStore(v1Sqlite(), file, TEN_SECONDS, NODE_TIMING);
    const current = openSqliteStore(v1Sqlite(), file, AUTHOR, TEN_SECONDS, NODE_TIMING);
    await current.write([v1SliceFact({})]);
    await current[Symbol.asyncDispose]();
    const invented = inventedSqlite();

    // Act
    makeSqliteStore(invented, file, TEN_SECONDS, NODE_TIMING);

    // Assert
    const list = listOnceIn(file);
    expect(list).toMatchObject({
      migrations: [...VERSION_1.map(({ name }) => ({ name })), { name: "20261213120000_invented" }],
    });
    const store = openSqliteStore(invented, file, null, TEN_SECONDS, NODE_TIMING);
    const rows = await store.list("invented");
    const slices = await store.list("slice");
    expect([rows.length, slices.length]).toStrictEqual([0, 1]);
    await store[Symbol.asyncDispose]();
  });
});

describe("Evolu brought up (Design 2, its 5; cl-rv1's F3)", () => {
  it("opens each author's database, one fact type listed, its facts kept, none made for another", async () => {
    // Arrange
    const folder = storeFolder();
    const evolu = evoluIn(folder);
    await evoluAuthorMade(evolu, AUTHOR);
    const file = await fileIn(evolu);
    const { size } = statSync(file);

    // Act, Assert
    await expect(withInvented(folder).broughtUp()).resolves.toStrictEqual([AUTHOR]);
    expect(statSync(file).size).toBeGreaterThanOrEqual(size);
    await expect(evoluAuthorsIn(evolu)).resolves.toStrictEqual([AUTHOR]);

    // Assert
    const reader = await openEvoluReader(INVENTED_EVOLU, { folder: evolu, author: AUTHOR });
    const rows = await reader.list("invented");
    const slices = await reader.list("slice");
    expect([rows.length, slices.length]).toStrictEqual([0, 1]);
    await reader[Symbol.asyncDispose]();
  });
});

/** Who rewrites an older dalbo's rows (slice-012c, R8), and a bring-up that rewrote none. */
const BY = {
  runner: AUTHOR,
  migration: migrationNameSchema.parse("20261220162356_facts"),
  labelsBlob: blobSchema.parse("edd4f3a3233fe20730f729e954b3c0f47a926edc"),
};
const HOW = { by: BY, rowsFrom: null };
const NONE = { authors: [], ids: new Map() };

/** The kinds whose tables the seventh migration rebuilds, each holding a row (slice-012c, Design 1). */
const REBUILT: readonly Parameters<typeof factOf>[0][] = [
  "slikWritten",
  "measured",
  "referenceAttached",
  "rowBlocked",
  "rowLabelled",
  "rowSettled",
  "runStarted",
  "slikHighlighted",
];

describe("the seventh migration, slikRelatesTo in place of slikAnswers (slice-012c, Design 1)", () => {
  it("brings a store at the sixth up, every row in a table it rebuilds kept, a slik's relation taken", async () => {
    // Arrange
    const folder = storeFolder();
    const file = sqliteIn(folder);
    const lists = {
      ...DEFAULT_LISTS,
      stages: [stageNameSchema.parse("build")],
      measures: [measureNameSchema.parse("check-time")],
    };
    const sixth = { ...DALBO_SQLITE, migrations: migrationsUpTo(6, false), lists };
    makeSqliteStore(sixth, file, TEN_SECONDS, NODE_TIMING);
    const older = openSqliteStore(sixth, file, AUTHOR, TEN_SECONDS, NODE_TIMING);
    await older.write(REBUILT.map((kind) => factOf(kind, {})));
    await older[Symbol.asyncDispose]();

    // Act, Assert
    // Its message is an older dalbo's, `replaces_slik_id` a column at the sixth: rewritten (R8),
    // and labelled `migrated` beside the label written.
    const bringUp = await broughtUpIn(folder, "sqlite", HOW, MAKING);
    expect(bringUp.ids.size).toBe(1);

    // Assert
    const now = openSqliteStore(DALBO_SQLITE, file, AUTHOR, TEN_SECONDS, NODE_TIMING);
    const held = await Promise.all(
      REBUILT.map(async (kind) => {
        const { length } = await now.list(kind);
        return [kind, length];
      }),
    );
    expect(Object.fromEntries(held)).toStrictEqual({
      ...Object.fromEntries(REBUILT.map((kind) => [kind, 1])),
      rowLabelled: 2,
    });
    expect(listOnceIn(file)).toStrictEqual({ is: "list", migrations: VERSION_4 });
    await now.write([factOf("slikRelatesTo", {})]);
    await expect(now.list("slikRelatesTo")).resolves.toHaveLength(1);
    await now[Symbol.asyncDispose]();
  });
});

describe("a store in a folder brought up, by its type (the adapter's port)", () => {
  it("brings SQLite up, no author for it; Evolu with none, none", async () => {
    // Arrange
    const folder = storeFolder();
    makeSqliteStore(sqliteUpTo(4), sqliteIn(folder), TEN_SECONDS, NODE_TIMING);

    // Act, Assert
    await expect(broughtUpIn(folder, "sqlite", HOW, MAKING)).resolves.toStrictEqual(NONE);
    expect(listOnceIn(sqliteIn(folder))).toStrictEqual({
      is: "list",
      migrations: VERSION_4,
    });
    await expect(broughtUpIn(folder, "evolu", HOW, MAKING)).resolves.toStrictEqual(NONE);
  });

  it("rejects when SQLite can't be brought up", async () => {
    // Arrange
    const folder = storeFolder();
    writeFileSync(sqliteIn(folder), "x".repeat(4096));

    // Act, Assert
    await expect(broughtUpIn(folder, "sqlite", HOW, MAKING)).rejects.toThrow(/./u);
  });
});
