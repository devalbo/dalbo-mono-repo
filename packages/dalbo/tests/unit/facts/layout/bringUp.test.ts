import {
  lockedBySomebody,
  NODE_TIMING,
  factOf,
  scratchFolder,
  wsAt,
} from "dalbo-facts/shared-test";
import { statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import {
  evoluAuthorsIn,
  evoluFileOf,
  openEvoluReader,
  DALBO_EVOLU,
  evoluFolderSchema,
  openEvoluStore,
} from "dalbo-store-evolu";
import { bringUpEvolu, bringUpIn, bringUpSqlite } from "../../../../src/facts/layout/bringUp.ts";
import { EvoluBringUpFailed } from "../../../../src/facts/layout/bringUpFailed.ts";
import { readMigrations } from "../../../../src/facts/layout/migrations.ts";
import {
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
  INVENTED_SQLITE,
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

let place: ReturnType<typeof scratchFolder>;
const evolu = () => evoluFolderSchema.parse(join(place.folder, "dalbo-db-evolu"));

beforeEach(() => {
  place = scratchFolder();
});

/** Version 1's SQLite, all five: what these bring a store up to (slice-003a2a moved it to `v1/`). */
const V1_SQLITE = () => sqliteUpTo(VERSION_1.length);

/** What the version-1 SQLite store at `file` holds of slices, by id, author and fields. */
const slicesIn = async (file: ReturnType<typeof sqliteIn>) => {
  const store = openSqliteStore(V1_SQLITE(), file, null, TEN_SECONDS, NODE_TIMING);
  const rows = await store.list("slice");
  await store[Symbol.asyncDispose]();
  return rows;
};

describe("SQLite brought up (Design 2, its 4; Design 3)", () => {
  it("from version 1's first four to all five, its facts unchanged", async () => {
    const file = sqliteIn(place.folder);
    makeSqliteStore(sqliteUpTo(4), file, TEN_SECONDS, NODE_TIMING);
    const older = openSqliteStore(sqliteUpTo(4), file, AUTHOR, TEN_SECONDS, NODE_TIMING);
    await older.write([v1SliceFact()]);
    await older[Symbol.asyncDispose]();
    const before = await slicesIn(file);
    bringUpSqlite(V1_SQLITE(), file, TEN_SECONDS, NODE_TIMING);
    expect(await readMigrations(file, TEN_SECONDS, NODE_TIMING)).toEqual({ migrations: VERSION_1 });
    expect(await slicesIn(file)).toEqual(before);
    expect(before).toHaveLength(1);
  });

  it("to a schema with an invented fact: its table made, the facts there kept", async () => {
    const file = sqliteIn(place.folder);
    makeSqliteStore(V1_SQLITE(), file, TEN_SECONDS, NODE_TIMING);
    const current = openSqliteStore(V1_SQLITE(), file, AUTHOR, TEN_SECONDS, NODE_TIMING);
    await current.write([v1SliceFact()]);
    await current[Symbol.asyncDispose]();
    const invented = INVENTED_SQLITE();
    bringUpSqlite(invented, file, TEN_SECONDS, NODE_TIMING);
    const list = await readMigrations(file, TEN_SECONDS, NODE_TIMING);
    expect("migrations" in list ? list.migrations.map((m) => m.name).at(-1) : list).toBe(
      "20261213120000_invented",
    );
    const store = openSqliteStore(invented, file, null, TEN_SECONDS, NODE_TIMING);
    expect([(await store.list("invented")).length, (await store.list("slice")).length]).toEqual([
      0, 1,
    ]);
    await store[Symbol.asyncDispose]();
  });
});

describe("Evolu brought up (Design 2, its 5; cl-rv1's F3)", () => {
  it("opens each author's database, one fact type listed, its facts kept, none made for another", async () => {
    await evoluAuthorMade(evolu(), AUTHOR);
    const file = (await evoluFileOf(evolu(), AUTHOR)) ?? "";
    const size = statSync(file).size;
    expect(await bringUpEvolu(INVENTED_EVOLU, evolu())).toEqual([AUTHOR]);
    expect(statSync(file).size).toBeGreaterThanOrEqual(size);
    expect(await evoluAuthorsIn(evolu())).toEqual([AUTHOR]);
    const reader = await openEvoluReader(INVENTED_EVOLU, { folder: evolu(), author: AUTHOR });
    expect([(await reader.list("invented")).length, (await reader.list("slice")).length]).toEqual([
      0, 1,
    ]);
    await reader[Symbol.asyncDispose]();
  });

  it("is none, with no author's database", async () => {
    expect(await bringUpEvolu(DALBO_EVOLU, evolu())).toEqual([]);
  });

  it("names the author whose database couldn't be opened", async () => {
    const own = await openEvoluStore(DALBO_EVOLU, {
      folder: evolu(),
      author: AUTHOR,
      relay: NO_RELAY,
      clock: realClock,
      running: nodeProcesses.running,
    });
    await own[Symbol.asyncDispose]();
    const failing = bringUpEvolu(DALBO_EVOLU, evolu(), refusing);
    await expect(failing).rejects.toBeInstanceOf(EvoluBringUpFailed);
    await expect(failing).rejects.toMatchObject({
      author: AUTHOR,
      message: "file is not a database",
    });
    expect(new EvoluBringUpFailed(AUTHOR, "no words").message).toBe("no words");
  });

  it("passes a lock held past its wait on, no author's database failing (slice-033)", async () => {
    await evoluAuthorMade(evolu(), AUTHOR);
    const locked = lockedBySomebody(folder(), TEN_SECONDS.ms(), "folder");
    const failing = bringUpEvolu(INVENTED_EVOLU, evolu(), () => Promise.reject(locked));
    await expect(failing).rejects.toBe(locked);
  });
});

const folder = () => storeFolderSchema.parse(place.folder);

/** Who rewrites an older dalbo's rows (slice-012c, R8), and a bring-up that rewrote none. */
const BY = {
  runner: AUTHOR,
  migration: migrationNameSchema.parse("20261220162356_facts"),
  labelsBlob: blobSchema.parse("edd4f3a3233fe20730f729e954b3c0f47a926edc"),
};
const NONE = { authors: [], ids: new Map() };

/** The kinds whose tables the seventh migration rebuilds, each holding a row (slice-012c, Design 1). */
const REBUILT = [
  "slikWritten",
  "measured",
  "referenceAttached",
  "rowBlocked",
  "rowLabelled",
  "rowSettled",
  "runStarted",
  "slikHighlighted",
] as const;

describe("the seventh migration, slikRelatesTo in place of slikAnswers (slice-012c, Design 1)", () => {
  it("brings a store at the sixth up, every row in a table it rebuilds kept, a slik's relation taken", async () => {
    const file = sqliteIn(place.folder);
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
    // Its message is an older dalbo's, `replaces_slik_id` a column at the sixth: rewritten (R8),
    // and labelled `migrated` beside the label written.
    expect((await bringUpIn(folder(), "sqlite", BY, factsGiven())).ids.size).toBe(1);
    const now = openSqliteStore(DALBO_SQLITE, file, AUTHOR, TEN_SECONDS, NODE_TIMING);
    for (const kind of REBUILT) {
      expect(await now.list(kind), kind).toHaveLength(kind === "rowLabelled" ? 2 : 1);
    }
    expect(await readMigrations(file, TEN_SECONDS, NODE_TIMING)).toEqual({ migrations: VERSION_4 });
    await now.write([factOf("slikRelatesTo")]);
    expect(await now.list("slikRelatesTo")).toHaveLength(1);
    await now[Symbol.asyncDispose]();
  });
});

describe("a store in a folder brought up, by its type (the adapter's port)", () => {
  it("brings SQLite up, no author for it; Evolu with none, none", async () => {
    makeSqliteStore(sqliteUpTo(4), sqliteIn(place.folder), TEN_SECONDS, NODE_TIMING);
    expect(await bringUpIn(folder(), "sqlite", BY, factsGiven())).toEqual(NONE);
    expect(await readMigrations(sqliteIn(place.folder), TEN_SECONDS, NODE_TIMING)).toEqual({
      migrations: VERSION_4,
    });
    expect(await bringUpIn(folder(), "evolu", BY, factsGiven())).toEqual(NONE);
  });

  it("rejects when SQLite can't be brought up", async () => {
    writeFileSync(sqliteIn(place.folder), "x".repeat(4096));
    await expect(bringUpIn(folder(), "sqlite", BY, factsGiven())).rejects.toThrow(/./u);
  });
});
