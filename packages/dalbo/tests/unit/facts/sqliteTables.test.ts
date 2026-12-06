import { getTableColumns } from "drizzle-orm";
import { getTableConfig } from "drizzle-orm/sqlite-core";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { FACTS, factTypeNameSchema, fieldNameSchema } from "../../../src/facts/schema.ts";
import {
  columnNameOf,
  SQLITE_TABLES,
  sqliteTableOf,
  tableNameOf,
} from "../../../src/facts/sqliteTables.ts";

const TYPES = ["slice", "sliceUpdate", "sliceStarted"] as const;

describe("the SQLite tables, made from the fact schemas", () => {
  it.each(TYPES)("%s has the fact's fields, an id and an author, and nothing else", (type) => {
    expect(Object.keys(getTableColumns(SQLITE_TABLES[type])).toSorted()).toEqual(
      ["id", "author", ...Object.keys(FACTS[type].shape)].toSorted(),
    );
  });

  it.each(TYPES)("%s has a CHECK for every column", (type) => {
    expect(getTableConfig(SQLITE_TABLES[type]).checks).toHaveLength(
      Object.keys(FACTS[type].shape).length + 2,
    );
  });

  it("names a table, and a column, in snake case", () => {
    expect(TYPES.map((type) => tableNameOf(factTypeNameSchema.parse(type)))).toEqual([
      "slice",
      "slice_update",
      "slice_started",
    ]);
    expect(columnNameOf(fieldNameSchema.parse("planBlob"))).toBe("plan_blob");
    const columns = new Map(Object.entries(getTableColumns(SQLITE_TABLES.sliceStarted)));
    expect(columns.get("planBlob")?.name).toBe("plan_blob");
  });

  it("refuses a kind of field the stores don't keep yet", () => {
    const counted = z.strictObject({ count: z.number() });
    // @ts-expect-error: a field holds only text so far (schema.ts, FieldValue)
    expect(() => sqliteTableOf(factTypeNameSchema.parse("tally"), counted)).toThrow(z.ZodError);
  });
});
