import { DatabaseSync } from "node:sqlite";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { getTableColumns } from "drizzle-orm";
import { getTableConfig } from "drizzle-orm/sqlite-core";
import { describe, expect, it } from "vitest";
import { makeSqliteStore, sqliteFileSchema } from "../../../src/facts/sqliteStore.ts";
import { V1_EVOLU_TABLES } from "../../../src/facts/v1/evoluTables.ts";
import { V1_FACTS } from "../../../src/facts/v1/schemas.ts";
import { V1_SQLITE_TABLES } from "../../../src/facts/v1/sqliteTables.ts";
import { sqliteUpTo } from "../../helpers/invented.ts";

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
  it("has its three facts' tables as its five migrations made them, every column and CHECK", async () => {
    const file = sqliteFileSchema.parse(
      join(await mkdtemp(join(tmpdir(), "dalbo-v1-")), "dalbo-db.sqlite"),
    );
    makeSqliteStore(sqliteUpTo(5), file);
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
