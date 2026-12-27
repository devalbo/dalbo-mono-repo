import { NODE_TIMING, factOf, scratchFolder, wsAt } from "dalbo-facts/shared-test";
import { statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import {
  evoluAuthorsIn,
  evoluFileOf,
  openEvoluReader,
  DALBO_EVOLU,
  type EvoluFolder,
  evoluFolderSchema,
  openEvoluStore,
} from "dalbo-store-evolu";
import { bringUpEvolu, bringUpIn, bringUpSqlite } from "../../../../src/facts/layout/bringUp.ts";
import { EvoluBringUpFailed } from "../../../../src/facts/layout/bringUpFailed.ts";
import { readMigrations } from "../../../../src/facts/layout/migrations.ts";
import {
  StoreLocked,
  relayAddressSchema,
  agentSchema,
  storeFolderSchema,
  blobSchema,
  measureNameSchema,
  stageNameSchema,
  DEFAULT_LISTS,
  TEN_SECONDS,
  realClock,
} from "dalbo-facts";
import { DALBO_SQLITE, makeSqliteStore, openSqliteStore } from "dalbo-store-sqlite";
import {
  INVENTED_EVOLU,
  inventedSqlite,
  migrationsUpTo,
  sqliteUpTo,
} from "../../../helpers/invented.ts";
import { migrationNameSchema } from "../../../../src/facts/layout/config.ts";
import { v1SliceFact } from "../../../helpers/older/v1Facts.ts";
import { factsGiven } from "../../../../shared-test/opening.ts";
import { evoluAuthorMade } from "../../../helpers/storeFiles.ts";
import { sqliteIn } from "dalbo-store-sqlite/shared-test";
import { VERSION_1, VERSION_4 } from "../../../helpers/storeConfigs.ts";
import { nodeProcesses } from "../../../../src/adapters/node.ts";

// Its tests start programs (slice-031h).
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const AUTHOR = agentSchema.parse("cl-vk7");
const refusing = () => Promise.reject(new Error("file is not a database"));
const NO_RELAY = relayAddressSchema.parse(wsAt("localhost:9/"));

/** A store folder of a test's own, empty. */
const storeFolder = () => storeFolderSchema.parse(scratchFolder().folder);

/** An Evolu folder of a test's own, not made yet. */
const evoluFolder = () => evoluFolderSchema.parse(join(storeFolder(), "dalbo-db-evolu"));

/** The file of the author's database in `folder`. */
const fileIn = async (folder: EvoluFolder) => {
  const file = await evoluFileOf(folder, AUTHOR);
  if (file === null) throw new Error("the author's database is there");
  return file;
};

/** Version 1's SQLite, all five: what these bring a store up to (slice-003a2a moved it to `v1/`). */
const v1Sqlite = () => sqliteUpTo(VERSION_1.length);

/** What the version-1 SQLite store at `file` holds of slices, by id, author and fields. */
const slicesIn = async (file: ReturnType<typeof sqliteIn>) => {
  const store = openSqliteStore(v1Sqlite(), file, null, TEN_SECONDS, NODE_TIMING);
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
    await older.write([v1SliceFact()]);
    await older[Symbol.asyncDispose]();
    const before = await slicesIn(file);

    // Act
    bringUpSqlite(v1Sqlite(), file, TEN_SECONDS, NODE_TIMING);

    // Assert
    expect(await readMigrations(file, TEN_SECONDS, NODE_TIMING)).toEqual({ migrations: VERSION_1 });
    expect(await slicesIn(file)).toEqual(before);
    expect(before).toHaveLength(1);
  });

  it("to a schema with an invented fact: its table made, the facts there kept", async () => {
    // Arrange
    const folder = storeFolder();
    const file = sqliteIn(folder);
    makeSqliteStore(v1Sqlite(), file, TEN_SECONDS, NODE_TIMING);
    const current = openSqliteStore(v1Sqlite(), file, AUTHOR, TEN_SECONDS, NODE_TIMING);
    await current.write([v1SliceFact()]);
    await current[Symbol.asyncDispose]();
    const invented = inventedSqlite();

    // Act
    bringUpSqlite(invented, file, TEN_SECONDS, NODE_TIMING);

    // Assert
    const list = await readMigrations(file, TEN_SECONDS, NODE_TIMING);
    expect(list).toMatchObject({
      migrations: [...VERSION_1.map(({ name }) => ({ name })), { name: "20261213120000_invented" }],
    });
    const store = openSqliteStore(invented, file, null, TEN_SECONDS, NODE_TIMING);
    expect([(await store.list("invented")).length, (await store.list("slice")).length]).toEqual([
      0, 1,
    ]);
    await store[Symbol.asyncDispose]();
  });
});

describe("Evolu brought up (Design 2, its 5; cl-rv1's F3)", () => {
  it("opens each author's database, one fact type listed, its facts kept, none made for another", async () => {
    // Arrange
    const evolu = evoluFolder();
    await evoluAuthorMade(evolu, AUTHOR);
    const file = await fileIn(evolu);
    const { size } = statSync(file);

    // Act, Assert
    expect(await bringUpEvolu(INVENTED_EVOLU, evolu)).toEqual([AUTHOR]);
    expect(statSync(file).size).toBeGreaterThanOrEqual(size);
    expect(await evoluAuthorsIn(evolu)).toEqual([AUTHOR]);

    // Assert
    const reader = await openEvoluReader(INVENTED_EVOLU, { folder: evolu, author: AUTHOR });
    expect([(await reader.list("invented")).length, (await reader.list("slice")).length]).toEqual([
      0, 1,
    ]);
    await reader[Symbol.asyncDispose]();
  });

  it("is none, with no author's database", async () => {
    // Arrange
    const evolu = evoluFolder();

    // Act, Assert
    expect(await bringUpEvolu(DALBO_EVOLU, evolu)).toEqual([]);
  });
});

describe("Evolu not brought up, one author's database refused (Design 2)", () => {
  it("names the author whose database couldn't be opened", async () => {
    // Arrange
    const evolu = evoluFolder();
    const own = await openEvoluStore(DALBO_EVOLU, {
      folder: evolu,
      author: AUTHOR,
      relay: NO_RELAY,
      clock: realClock,
      running: nodeProcesses.running,
    });
    await own[Symbol.asyncDispose]();

    // Act
    const failing = bringUpEvolu(DALBO_EVOLU, evolu, refusing);

    // Assert
    await expect(failing).rejects.toBeInstanceOf(EvoluBringUpFailed);
    await expect(failing).rejects.toMatchObject({
      author: AUTHOR,
      message: "file is not a database",
    });
    expect(new EvoluBringUpFailed(AUTHOR, "no words").message).toBe("no words");
  });

  it("passes a lock held past its wait on, no author's database failing (slice-033)", async () => {
    // Arrange
    const evolu = evoluFolder();
    await evoluAuthorMade(evolu, AUTHOR);
    const locked = new StoreLocked(storeFolder(), TEN_SECONDS.ms(), "folder");

    // Act
    const failing = bringUpEvolu(INVENTED_EVOLU, evolu, () => Promise.reject(locked));

    // Assert
    await expect(failing).rejects.toBe(locked);
  });
});

/** Who rewrites an older dalbo's rows (slice-012c, R8), and a bring-up that rewrote none. */
const BY = {
  runner: AUTHOR,
  migration: migrationNameSchema.parse("20261220162356_facts"),
  labelsBlob: blobSchema.parse("edd4f3a3233fe20730f729e954b3c0f47a926edc"),
};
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
    const sixth = { ...DALBO_SQLITE, migrations: migrationsUpTo(6), lists };
    makeSqliteStore(sixth, file, TEN_SECONDS, NODE_TIMING);
    const older = openSqliteStore(sixth, file, AUTHOR, TEN_SECONDS, NODE_TIMING);
    await older.write(REBUILT.map((kind) => factOf(kind)));
    await older[Symbol.asyncDispose]();

    // Act, Assert
    // Its message is an older dalbo's, `replaces_slik_id` a column at the sixth: rewritten (R8),
    // and labelled `migrated` beside the label written.
    expect((await bringUpIn(folder, "sqlite", BY, factsGiven())).ids.size).toBe(1);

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
    expect(await readMigrations(file, TEN_SECONDS, NODE_TIMING)).toEqual({ migrations: VERSION_4 });
    await now.write([factOf("slikRelatesTo")]);
    expect(await now.list("slikRelatesTo")).toHaveLength(1);
    await now[Symbol.asyncDispose]();
  });
});

describe("a store in a folder brought up, by its type (the adapter's port)", () => {
  it("brings SQLite up, no author for it; Evolu with none, none", async () => {
    // Arrange
    const folder = storeFolder();
    makeSqliteStore(sqliteUpTo(4), sqliteIn(folder), TEN_SECONDS, NODE_TIMING);

    // Act, Assert
    expect(await bringUpIn(folder, "sqlite", BY, factsGiven())).toEqual(NONE);
    expect(await readMigrations(sqliteIn(folder), TEN_SECONDS, NODE_TIMING)).toEqual({
      migrations: VERSION_4,
    });
    expect(await bringUpIn(folder, "evolu", BY, factsGiven())).toEqual(NONE);
  });

  it("rejects when SQLite can't be brought up", async () => {
    // Arrange
    const folder = storeFolder();
    writeFileSync(sqliteIn(folder), "x".repeat(4096));

    // Act, Assert
    await expect(bringUpIn(folder, "sqlite", BY, factsGiven())).rejects.toThrow(/./u);
  });
});
