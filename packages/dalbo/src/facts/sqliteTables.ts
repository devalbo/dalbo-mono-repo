import { defaultBranded } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import type { SQL } from "drizzle-orm";
import {
  check,
  type SQLiteColumn,
  type SQLiteTable,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";
import { z } from "zod";
import { type EnumLiteral, enumLiteralSchema, isText, oneOf, orNull } from "./columns.ts";
import {
  type DalboFacts,
  FACTS,
  type FactSchema,
  type FactSchemas,
  type FactType,
} from "./schema.ts";

/**
 * The SQLite store's tables, made from the fact schemas (schema.ts) rather than written by hand:
 * one table per fact type, a column per field, plus `id` and `author`. Drizzle has no STRICT
 * tables, so each column's rule is a CHECK as well, and SQLite itself refuses a row the schema
 * would: text that isn't empty, null only where the field allows it, an enum's own values.
 *
 * drizzle-kit reads the tables this module exports by name to write the migrations
 * (drizzle.config.ts; `pnpm --filter dalbo db:generate`).
 */

/** A table's or a column's name in SQL: lowercase, digits and underscores. */
export const sqlNameSchema = defaultBranded(
  "SqlName",
  z
    .string()
    .regex(/^[a-z][a-z0-9_]*$/u, "an SQL name is lowercase letters, digits and underscores"),
).schema();
export type SqlName = Inferred<typeof sqlNameSchema>;

/** A fact type's name, as a set of fact types keys it (`slice`, `sliceUpdate`). */
export const factTypeNameSchema = defaultBranded(
  "FactTypeName",
  z.string().regex(/^[a-z][A-Za-z0-9]*$/u, "a fact type's name is camel case"),
).schema();
export type FactTypeName = Inferred<typeof factTypeNameSchema>;

/** A fact's field's name, as its schema keys it (`repo`, `slice`, `note`). */
export const fieldNameSchema = defaultBranded(
  "FieldName",
  z.string().regex(/^[a-z][A-Za-z0-9]*$/u, "a field's name is camel case"),
).schema();
export type FieldName = Inferred<typeof fieldNameSchema>;

/** A name in camel case, in snake case (`sliceUpdate` → `slice_update`). */
const snakeOf = (name: FactTypeName | FieldName): SqlName =>
  sqlNameSchema.parse(name.replaceAll(/[A-Z]/gu, (upper) => `_${upper.toLowerCase()}`));

/** A fact type's table name: its name in snake case. */
export const tableNameOf = (type: FactTypeName): SqlName => snakeOf(type);

/**
 * A field's kind, as zod's own JSON Schema gives it (`z.toJSONSchema`): a type, and an enum's
 * values; a nullable field is that or null. What else it says (a pattern, a brand) is left out.
 */
const jsonKindSchema = z.object({
  type: z.enum(["string", "number", "integer", "boolean", "object", "array", "null"]),
  enum: z.array(enumLiteralSchema).optional(),
});
const jsonFieldSchema = z.union([
  z.object({ anyOf: z.tuple([jsonKindSchema, z.object({ type: z.literal("null") })]) }),
  jsonKindSchema,
]);

/** What a field's column holds: whether it may be null, and its values when it's an enum. */
interface Field {
  readonly nullable: boolean;
  readonly values: readonly EnumLiteral[] | null;
}

/** A field as its column holds it; a throw for a kind of field the store doesn't map yet. */
const fieldOf = (table: SqlName, key: FieldName, field: z.core.$ZodType): Field => {
  const json = jsonFieldSchema.parse(z.toJSONSchema(field));
  const nullable = "anyOf" in json;
  const kind = "anyOf" in json ? json.anyOf[0] : json;
  if (kind.type !== "string") {
    throw new Error(
      `dalbo: ${table}.${key} is a ${kind.type}, and the SQLite store maps only text and enums so far`,
    );
  }
  return { nullable, values: kind.enum ?? null };
};

/** The CHECK a field's column carries. */
const ruleOf = (column: SQLiteColumn, field: Field): SQL => {
  const rule = field.values === null ? isText(column) : oneOf(column, field.values);
  return field.nullable ? orNull(column, rule) : rule;
};

/** One fact type's table, made from its schema. */
export const sqliteTableOf = (type: FactTypeName, schema: FactSchema) => {
  const name = tableNameOf(type);
  const fields = new Map(
    Object.entries<z.core.$ZodType>(schema.shape).map(([raw, field]) => {
      const key = fieldNameSchema.parse(raw);
      return [key, fieldOf(name, key, field)];
    }),
  );
  const columns = {
    id: text().primaryKey(),
    author: text(),
    ...Object.fromEntries(
      [...fields].map(([key, field]) => [key, field.nullable ? text() : text().notNull()]),
    ),
  };
  return sqliteTable(name, columns, (table) => [
    check(`${name}_id`, isText(table.id)),
    check(`${name}_author`, orNull(table.author, isText(table.author))),
    // Every column but id and author is a field's.
    ...Object.entries(table).flatMap(([raw, column]) => {
      const field = fields.get(fieldNameSchema.parse(raw));
      return field === undefined
        ? []
        : [check(`${name}_${snakeOf(fieldNameSchema.parse(raw))}`, ruleOf(column, field))];
    }),
  ]);
};

/** A store's tables: one per fact type in its schema. */
export type SqliteTables<S extends FactSchemas<S>> = { readonly [T in FactType<S>]: SQLiteTable };

export const slice = sqliteTableOf(factTypeNameSchema.parse("slice"), FACTS.slice);
export const sliceUpdate = sqliteTableOf(
  factTypeNameSchema.parse("sliceUpdate"),
  FACTS.sliceUpdate,
);

/** dalbo's tables, each fact type's: a fact type without one doesn't compile. */
export const SQLITE_TABLES = { slice, sliceUpdate } as const satisfies SqliteTables<DalboFacts>;
