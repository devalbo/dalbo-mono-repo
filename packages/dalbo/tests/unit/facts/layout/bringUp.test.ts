import { statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { evoluAuthorsIn, evoluFileOf, openEvoluReader } from "../../../../src/facts/evoluReader.ts";
import {
  DALBO_EVOLU,
  evoluFolderSchema,
  openEvoluStore,
} from "../../../../src/facts/evoluStore.ts";
import { bringUpEvolu, bringUpIn, bringUpSqlite } from "../../../../src/facts/layout/bringUp.ts";
import { EvoluBringUpFailed } from "../../../../src/facts/layout/bringUpFailed.ts";
import { readMigrations } from "../../../../src/facts/layout/migrations.ts";
import { relayAddressSchema } from "../../../../src/facts/relayAddress.ts";
import { agentSchema } from "../../../../src/facts/sliceSchema.ts";
import {
  makeSqliteStore,
  openSqliteStore,
} from "../../../../src/facts/sqliteStore.ts";
import { storeFolderSchema } from "../../../../src/facts/storeWhere.ts";
import { INVENTED_EVOLU, INVENTED_SQLITE, sqliteUpTo } from "../../../helpers/invented.ts";
import { v1SliceFact } from "../../../helpers/v1Facts.ts";
import { evoluAuthorMade, scratchFolder, sqliteIn } from "../../../helpers/storeFiles.ts";
import { VERSION_1, VERSION_2 } from "../../../helpers/storeConfigs.ts";

const AUTHOR = agentSchema.parse("cl-vk7");
const refusing = () => Promise.reject(new Error("file is not a database"));
const NO_RELAY = relayAddressSchema.parse("ws://localhost:9/");

let place: ReturnType<typeof scratchFolder>;
const evolu = () => evoluFolderSchema.parse(join(place.folder, "dalbo-db-evolu"));

beforeEach(() => {
  place = scratchFolder();
});
afterEach(() => {
  place.done();
});

/** Version 1's SQLite, all five: what these bring a store up to (slice-003a2a moved it to `v1/`). */
const V1_SQLITE = () => sqliteUpTo(VERSION_1.length);

/** What the version-1 SQLite store at `file` holds of slices, by id, author and fields. */
const slicesIn = async (file: ReturnType<typeof sqliteIn>) => {
  const store = openSqliteStore(V1_SQLITE(), file, null);
  const rows = await store.list("slice");
  await store.close();
  return rows;
};

describe("SQLite brought up (Design 2, its 4; Design 3)", () => {
  it("from version 1's first four to all five, its facts unchanged", async () => {
    const file = sqliteIn(place.folder);
    makeSqliteStore(sqliteUpTo(4), file);
    const older = openSqliteStore(sqliteUpTo(4), file, AUTHOR);
    await older.write([v1SliceFact()]);
    await older.close();
    const before = await slicesIn(file);
    bringUpSqlite(V1_SQLITE(), file);
    expect(await readMigrations(file)).toEqual({ migrations: VERSION_1 });
    expect(await slicesIn(file)).toEqual(before);
    expect(before).toHaveLength(1);
  });

  it("to a schema with an invented fact: its table made, the facts there kept", async () => {
    const file = sqliteIn(place.folder);
    makeSqliteStore(V1_SQLITE(), file);
    const current = openSqliteStore(V1_SQLITE(), file, AUTHOR);
    await current.write([v1SliceFact()]);
    await current.close();
    const invented = INVENTED_SQLITE();
    bringUpSqlite(invented, file);
    const list = await readMigrations(file);
    expect("migrations" in list ? list.migrations.map((m) => m.name).at(-1) : list).toBe(
      "20261213120000_invented",
    );
    const store = openSqliteStore(invented, file, null);
    expect([(await store.list("invented")).length, (await store.list("slice")).length]).toEqual([
      0, 1,
    ]);
    await store.close();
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
    await reader.close();
  });

  it("is none, with no author's database", async () => {
    expect(await bringUpEvolu(DALBO_EVOLU, evolu())).toEqual([]);
  });

  it("names the author whose database couldn't be opened", async () => {
    const own = await openEvoluStore(DALBO_EVOLU, {
      folder: evolu(),
      author: AUTHOR,
      relay: NO_RELAY,
    });
    await own.close();
    const failing = bringUpEvolu(DALBO_EVOLU, evolu(), refusing);
    await expect(failing).rejects.toBeInstanceOf(EvoluBringUpFailed);
    await expect(failing).rejects.toMatchObject({
      author: AUTHOR,
      message: "file is not a database",
    });
    expect(new EvoluBringUpFailed(AUTHOR, "no words").message).toBe("no words");
  });
});

const folder = () => storeFolderSchema.parse(place.folder);

describe("a store in a folder brought up, by its type (the adapter's port)", () => {
  it("brings SQLite up, no author for it; Evolu with none, none", async () => {
    makeSqliteStore(sqliteUpTo(4), sqliteIn(place.folder));
    expect(await bringUpIn(folder(), "sqlite")).toEqual([]);
    expect(await readMigrations(sqliteIn(place.folder))).toEqual({ migrations: VERSION_2 });
    expect(await bringUpIn(folder(), "evolu")).toEqual([]);
  });

  it("rejects when SQLite can't be brought up", async () => {
    writeFileSync(sqliteIn(place.folder), "x".repeat(4096));
    await expect(bringUpIn(folder(), "sqlite")).rejects.toThrow(/./u);
  });
});
