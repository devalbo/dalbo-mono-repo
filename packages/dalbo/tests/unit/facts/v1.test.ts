import { NODE_TIMING } from "../../helpers/locks/timed.ts";
import { DatabaseSync } from "node:sqlite";
import { join } from "node:path";
import { getTableColumns } from "drizzle-orm";
import { getTableConfig } from "drizzle-orm/sqlite-core";
import { describe, expect, it } from "vitest";
import { nodeProcesses } from "../../../src/adapters/node.ts";
import { nodeClock } from "../../../src/adapters/node/lock.ts";
import { evoluFolderSchema, openEvoluStore } from "../../../src/facts/evoluStore.ts";
import { STORE_FILES } from "../../../src/facts/storeWhere.ts";
import { V1_EVOLU } from "../../../src/facts/v1/stores.ts";
import { v1IdOf } from "../../helpers/idOf.ts";
import { NO_RELAY } from "../../helpers/parts.ts";
import { readMigrations } from "../../../src/facts/layout/migrations.ts";
import { agentSchema } from "../../../src/facts/sliceSchema.ts";
import {
  DALBO_SQLITE,
  makeSqliteStore,
  openSqliteStore,
  sqliteFileSchema,
  VersionOneRowsHeld,
} from "../../../src/facts/sqliteStore.ts";
import { V1_EVOLU_TABLES } from "../../../src/facts/v1/evoluTables.ts";
import { V1_FACTS } from "../../../src/facts/v1/schemas.ts";
import { V1_SQLITE_TABLES } from "../../../src/facts/v1/sqliteTables.ts";
import { sqliteUpTo } from "../../helpers/invented.ts";
import { VERSION_1, VERSION_4 } from "../../helpers/storeConfigs.ts";
import { v1SliceFact, v1SliceUpdateFact } from "../../helpers/older/v1Facts.ts";
import { tempFolder } from "dalbo-vitest-preset";
import { TEN_SECONDS } from "../../../src/facts/lockWait.ts";

/**
 * What SQLite says of a table's columns: each one's name, type and whether it takes null, the
 * primary key's as Drizzle says it (SQLite takes null in a key that isn't an integer; its CHECK
 * doesn't).
 */
const columnsSchemaOf = (raw: DatabaseSync, table: string) =>
  raw
    .prepare(
      `SELECT name, lower(type) AS type, "notnull" OR pk AS required FROM pragma_table_info(?) ORDER BY name`,
    )
    .all(table)
    .map((row) => ({
      name: String(row.name),
      type: String(row.type),
      notNull: row.required === 1,
    }));

describe("version 1, kept to read (slice-003a2a, implementation 11)", () => {
  it("has its three facts' tables as its five migrations made them, every column and CHECK", () => {
    const file = sqliteFileSchema.parse(join(tempFolder("dalbo-v1-"), "dalbo-db.sqlite"));
    makeSqliteStore(sqliteUpTo(5), file, TEN_SECONDS, NODE_TIMING);
    const raw = new DatabaseSync(file);
    for (const table of Object.values(V1_SQLITE_TABLES)) {
      const { name, checks } = getTableConfig(table);
      const made = Object.values(getTableColumns(table))
        .map((column) => ({
          name: column.name,
          type: column.getSQLType(),
          notNull: column.notNull,
        }))
        .toSorted((a, b) => (a.name < b.name ? -1 : 1));
      expect(columnsSchemaOf(raw, name), name).toEqual(made);
      const sql = String(
        raw.prepare("SELECT sql FROM sqlite_master WHERE name = ?").get(name)?.sql,
      );
      expect(
        checks.map((check) => sql.includes(`CONSTRAINT "${check.name}" CHECK`)),
        name,
      ).not.toContain(false);
    }
    raw.close();
  });

  it("keeps its facts in Evolu with the same fields, the id and the author", () => {
    for (const type of ["slice", "sliceUpdate", "sliceStarted"] as const) {
      expect(Object.keys(V1_EVOLU_TABLES[type]).toSorted()).toEqual(
        [...Object.keys(V1_FACTS[type].shape), "id", "author"].toSorted(),
      );
    }
  });
});

/** A version-1 store's file, made at its five migrations, holding `facts` by devalbo. */
const versionOneFile = async (facts: readonly ReturnType<typeof v1SliceFact>[]) => {
  const file = sqliteFileSchema.parse(join(tempFolder("dalbo-v1-"), "dalbo-db.sqlite"));
  makeSqliteStore(sqliteUpTo(5), file, TEN_SECONDS, NODE_TIMING);
  const store = openSqliteStore(
    sqliteUpTo(5),
    file,
    agentSchema.parse("devalbo"),
    TEN_SECONDS,
    NODE_TIMING,
  );
  await store.write(facts);
  await store[Symbol.asyncDispose]();
  return file;
};

describe("the guard on a version-1 store's rows (slice-003a2a, Design 5)", () => {
  it("refuses this dalbo's migrations on a file whose version-1 tables hold a row, changing nothing", async () => {
    const file = await versionOneFile([v1SliceFact(), v1SliceFact({ slice: "slice-002" })]);
    expect(() => {
      makeSqliteStore(DALBO_SQLITE, file, TEN_SECONDS, NODE_TIMING);
    }).toThrow(VersionOneRowsHeld);
    expect(() => {
      makeSqliteStore(DALBO_SQLITE, file, TEN_SECONDS, NODE_TIMING);
    }).toThrow(/holds 2 rows of version 1/u);
    expect(await readMigrations(file, TEN_SECONDS, NODE_TIMING)).toEqual({ migrations: VERSION_1 });
  });

  it("migrates one holding none, dropping version 1's tables; and version 1's own schemas pass", async () => {
    const held = await versionOneFile([v1SliceFact()]);
    makeSqliteStore(sqliteUpTo(5), held, TEN_SECONDS, NODE_TIMING);
    const empty = await versionOneFile([]);
    makeSqliteStore(DALBO_SQLITE, empty, TEN_SECONDS, NODE_TIMING);
    expect(await readMigrations(empty, TEN_SECONDS, NODE_TIMING)).toEqual({
      migrations: VERSION_4,
    });
    const raw = new DatabaseSync(empty);
    const tables = raw
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE 'slice%'")
      .all()
      .map((row) => String(row.name))
      .toSorted();
    raw.close();
    expect(tables).toEqual([
      "slice_added",
      "slice_owner_set",
      "slice_started_on_branch",
      "slice_state_set",
      "slice_workflow_set",
    ]);
  });
});

describe("the evolu store's batch, all or none (slice-003a1, Design 3, V8)", () => {
  it("refuses a batch with a fact over maxMutationSize before its first upsert, storing none", async () => {
    const folder = evoluFolderSchema.parse(join(tempFolder("dalbo-evolu-"), STORE_FILES.evolu));
    // Every kind's text has a maximum since slice-003a2a, so none of the 36 reaches Evolu's
    // 640,000 bytes; version 1's note has none, so the refusal is met through its schema. Evolu
    // packs plain text, so a million characters measure about 750,000 bytes.
    const store = await openEvoluStore(V1_EVOLU, {
      folder,
      author: agentSchema.parse("agent-a"),
      relay: NO_RELAY,
      clock: nodeClock,
      running: nodeProcesses.running,
    });
    const large = v1SliceUpdateFact({ note: "x".repeat(1_000_000) });
    const refused = await store.write([v1SliceFact(), large]).catch((error: unknown) => error);
    expect(await store.list("slice")).toEqual([]);
    expect(await store.list("sliceUpdate")).toEqual([]);
    // The refusal names the fact and both sizes (V20).
    expect(refused instanceof Error ? refused.message : refused).toMatch(
      new RegExp(
        `^sliceUpdate ${v1IdOf(large).slice(0, 8)} is \\d+ bytes, over Evolu's maxMutationSize \\(640000\\)$`,
        "u",
      ),
    );
    await store[Symbol.asyncDispose]();
  });
});
