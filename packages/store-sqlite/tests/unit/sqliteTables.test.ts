import { getTableColumns } from "drizzle-orm";
import { getTableConfig, SQLiteDialect } from "drizzle-orm/sqlite-core";
import { DatabaseSync } from "node:sqlite";
import { madeFile } from "#tests/helpers/madeFile.ts";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { counted } from "dalbo-brands";
import { FACT_TYPES, FACTS, factTypeNameSchema, fieldNameSchema } from "dalbo-facts";
import {
  columnNameOf,
  SQLITE_TABLES,
  sqliteTableOf,
  tableNameOf,
} from "#src/tables/sqliteTables.ts";

const TYPES = FACT_TYPES;

describe("the SQLite tables, made from the fact schemas", () => {
  it.each(TYPES)("%s has the fact's fields, an id and an author, and nothing else", (type) => {
    // Act, Assert
    expect(Object.keys(getTableColumns(SQLITE_TABLES[type])).toSorted()).toStrictEqual(
      ["id", "author", ...Object.keys(FACTS[type].shape)].toSorted(),
    );
  });

  it.each(TYPES)("%s has a CHECK for every column", (type) => {
    // Act, Assert
    expect(getTableConfig(SQLITE_TABLES[type]).checks).toHaveLength(
      Object.keys(FACTS[type].shape).length + 2,
    );
  });
});

/** What a made file says of each of its tables. */
const madeTables = () => {
  using raw = new DatabaseSync(madeFile(), { readOnly: true });
  const tables = raw.prepare("SELECT name, sql FROM sqlite_master WHERE type = 'table'").all();
  return new Map(tables.map(({ name, sql }) => [name, String(sql)]));
};
const DIALECT = new SQLiteDialect();

describe("the SQLite tables, beside those the migrations make", () => {
  it("have the same CHECKs, word for word, so a kind that's changed has its migration", () => {
    // Arrange
    const made = madeTables();

    // Act
    const others = TYPES.flatMap((type) => {
      const { name, checks } = getTableConfig(SQLITE_TABLES[type]);
      const said = checks.map((check) => {
        const { sql } = DIALECT.sqlToQuery(check.value);
        return `CONSTRAINT "${check.name}" CHECK(${sql.replaceAll(`"${name}".`, "")})`;
      });
      return said.filter((each) => made.get(name)?.includes(each) !== true);
    });

    // Assert
    expect(others).toStrictEqual([]);
  });
});

describe("the SQLite tables' names, and each kind of column", () => {
  it("names a table, and a column, in snake case", () => {
    // Act, Assert
    expect(
      ["sliceAdded", "sliceStartedOnBranch"].map((type) =>
        tableNameOf(factTypeNameSchema.parse(type)),
      ),
    ).toStrictEqual(["slice_added", "slice_started_on_branch"]);
    expect(columnNameOf(fieldNameSchema.parse("docBlob"))).toBe("doc_blob");

    // Act
    const columns = new Map(Object.entries(getTableColumns(SQLITE_TABLES.sliceStartedOnBranch)));

    // Assert
    expect(columns.get("docBlob")?.name).toBe("doc_blob");
  });

  it("refuses a kind of field the stores don't keep: a number not whole", () => {
    // Arrange
    const tally = z.strictObject({ count: counted("a tally", z.number()) });

    // Act, Assert
    expect(() => sqliteTableOf(factTypeNameSchema.parse("tally"), tally)).toThrow(z.ZodError);
  });

  it("keeps a whole number as an integer, and yes or no as 1 or 0, with a CHECK each", () => {
    // Act
    const tally = sqliteTableOf(
      factTypeNameSchema.parse("tally"),
      z.strictObject({ count: counted("a tally", z.number().int()), seen: z.boolean().nullable() }),
    );

    // Assert
    const columns = new Map(Object.entries(getTableColumns(tally)));
    const count = columns.get("count");
    const seen = columns.get("seen");
    expect([count?.getSQLType(), count?.notNull]).toStrictEqual(["integer", true]);
    expect([seen?.getSQLType(), seen?.notNull]).toStrictEqual(["integer", false]);
    expect(getTableConfig(tally).checks.map((check) => check.name)).toStrictEqual([
      "tally_id",
      "tally_author",
      "tally_count",
      "tally_seen",
    ]);
  });
});
