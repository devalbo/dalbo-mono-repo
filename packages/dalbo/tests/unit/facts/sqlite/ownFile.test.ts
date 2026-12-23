import { DrizzleQueryError } from "drizzle-orm";
import { sqliteReason } from "../../../../src/facts/sqlite/reason.ts";
import { DatabaseSync } from "node:sqlite";
import { join } from "node:path";
import { tempFolder } from "dalbo-vitest-preset";
import { beforeEach, describe, expect, it } from "vitest";
import { StoreLocked } from "../../../../src/facts/json/storeLocked.ts";
import { TEN_SECONDS } from "../../../../src/facts/lockWait.ts";
import { lockFileSchema } from "../../../../src/facts/openableSqlite.ts";
import { type DalboFacts, factIdSchema } from "../../../../src/facts/schema.ts";
import { agentSchema } from "../../../../src/facts/sliceSchema.ts";
import {
  isForEveryCommand,
  StoreUnwritable,
  unwritablePathSchema,
} from "../../../../src/facts/sqlite/unwritable.ts";
import { openedLock } from "../../../../src/facts/sqliteFile.ts";
import {
  DALBO_SQLITE,
  makeSqliteStore,
  openSqliteStore,
  type SqliteFile,
  sqliteFileSchema,
  type SqliteStore,
  VersionOneRowsHeld,
} from "../../../../src/facts/sqliteStore.ts";
import { NODE_TIMING } from "../../../helpers/locks/timed.ts";
import { sliceAddedFact, stateSetFact } from "../../../helpers/sliceFacts.ts";
import { refusingIn } from "../../../helpers/sqlite/sqliteFaults.ts";
import { STORE_FILES, storeFolderSchema } from "../../../../src/facts/storeWhere.ts";

/** What the SQLite store does that dalbo asks of it when it brings a store up or locks its folder (slice-031b). */

let file: SqliteFile;
beforeEach(() => {
  file = sqliteFileSchema.parse(join(tempFolder("dalbo-sqlite-"), STORE_FILES.sqlite));
});

/** The file with version 1's `slice` table in it, holding `rows` rows. */
const versionOneWith = (rows: number): void => {
  const raw = new DatabaseSync(file);
  raw.exec("CREATE TABLE slice (id TEXT)");
  for (let row = 0; row < rows; row += 1) raw.prepare("INSERT INTO slice VALUES (?)").run(row);
  raw.close();
};

const tablesIn = (): readonly string[] => {
  const raw = new DatabaseSync(file);
  const names = raw.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all();
  raw.close();
  return names.map((row) => String(row["name"]));
};

const making = () => {
  makeSqliteStore(DALBO_SQLITE, file, TEN_SECONDS, NODE_TIMING);
};

describe("a file whose version-1 tables hold a row (slice-003a2a, Design 5)", () => {
  it("is refused by a schema that would drop them, their rows counted, and nothing made in it", () => {
    versionOneWith(2);
    expect(making).toThrow(VersionOneRowsHeld);
    expect(making).toThrow("holds 2 rows of version 1");
    expect(tablesIn()).toEqual(["slice"]);
  });

  it("isn't asked of a schema that keeps them, which goes on to its migrations", () => {
    versionOneWith(1);
    const keeping = {
      ...DALBO_SQLITE,
      tables: { ...DALBO_SQLITE.tables, slice: DALBO_SQLITE.tables.sliceAdded },
    };
    expect(() => {
      makeSqliteStore(keeping, file, TEN_SECONDS, NODE_TIMING);
    }).toThrow(/^table .* already exists$/u);
  });
});

describe("the rows of an older dalbo rewritten (slice-012c, R8)", () => {
  const VK7 = agentSchema.parse("cl-vk7");
  const NEW = factIdSchema.parse(`${"B".repeat(21)}A`);
  const KEPT = { id: NEW, author: VK7, fact: stateSetFact() };
  let store: SqliteStore<DalboFacts>;
  beforeEach(async () => {
    makeSqliteStore(DALBO_SQLITE, file, TEN_SECONDS, NODE_TIMING);
    store = openSqliteStore(DALBO_SQLITE, file, VK7, TEN_SECONDS, NODE_TIMING);
    await store.write([sliceAddedFact(), sliceAddedFact({ sliceId: "slice-002" })]);
  });

  it("takes away those named and no other, and keeps those given", async () => {
    const [gone] = await store.list("sliceAdded");
    await store.rewrite(gone === undefined ? [] : [gone.id], [KEPT]);
    expect(await store.list("sliceAdded")).toHaveLength(1);
    expect((await store.list("sliceStateSet")).map(({ id }) => id)).toEqual([NEW]);
    await store[Symbol.asyncDispose]();
  });

  it("changes nothing when a row it keeps is refused", async () => {
    refusingIn(file, "sliceStateSet");
    const gone = (await store.list("sliceAdded")).map(({ id }) => id);
    await expect(store.rewrite(gone, [KEPT])).rejects.toThrow("refused by the test");
    expect(await store.list("sliceAdded")).toHaveLength(2);
    await store[Symbol.asyncDispose]();
  });
});

describe("what SQLite refuses (slice-031b, case 7)", () => {
  it("is said in SQLite's words, never as the query drizzle ran", async () => {
    const own = new Error("no such table: a");
    expect(sqliteReason(new DrizzleQueryError("select 1", [], own))).toBe(own);
    const bare = new DrizzleQueryError("select 1", []);
    for (const other of [own, bare, "words"]) expect(sqliteReason(other)).toBe(other);
    makeSqliteStore(DALBO_SQLITE, file, TEN_SECONDS, NODE_TIMING);
    const store = openSqliteStore(DALBO_SQLITE, file, null, TEN_SECONDS, NODE_TIMING);
    const raw = new DatabaseSync(file);
    raw.exec("DROP TABLE slice_added");
    raw.close();
    await expect(store.list("sliceAdded")).rejects.toThrow(/^no such table: slice_added$/u);
    await expect(store.write([sliceAddedFact()])).rejects.toThrow(
      "sqlite didn't take them (no such table: slice_added)",
    );
    await store[Symbol.asyncDispose]();
  });
});

describe("the folder's lock file", () => {
  it("is opened to lock, never waiting inside SQLite for one that holds it", () => {
    const at = lockFileSchema.parse(join(tempFolder("dalbo-lock-"), STORE_FILES.lock));
    const first = openedLock(at);
    const second = openedLock(at);
    first.exec("BEGIN EXCLUSIVE");
    const from = performance.now();
    expect(() => {
      second.exec("BEGIN EXCLUSIVE");
    }).toThrow("database is locked");
    // Node's own wait, given none, would be SQLite's five seconds here
    expect(performance.now() - from).toBeLessThan(2000);
    first.close();
    second.close();
  });
});

describe("a refusal every command meets the same way", () => {
  it("is a lock's or a file that can't be written, and nothing else thrown", () => {
    const folder = storeFolderSchema.parse("/stores/a");
    expect(isForEveryCommand(new StoreLocked(folder, TEN_SECONDS.ms(), "sqlite"))).toBe(true);
    expect(isForEveryCommand(new StoreUnwritable(unwritablePathSchema.parse("/a")))).toBe(true);
    expect(isForEveryCommand(new Error("anything else"))).toBe(false);
  });
});
