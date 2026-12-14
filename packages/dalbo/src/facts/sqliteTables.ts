import { defaultBranded } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import type { SQL } from "drizzle-orm";
import {
  check,
  integer,
  type SQLiteColumn,
  type SQLiteTable,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";
import { z } from "zod";
import { isBoolean, isInteger, isText, oneOf, orNull } from "./columns.ts";
import { type FieldKind, fieldKindsOf } from "./fieldKinds.ts";
import {
  type DalboFacts,
  FACTS,
  type FactSchema,
  type FactSchemas,
  type FactType,
  type FactTypeName,
  factTypeNameSchema,
  type FieldName,
  fieldNameSchema,
} from "./schema.ts";

/**
 * The SQLite store's tables, made from the fact schemas (schema.ts) rather than written by hand:
 * one table per fact type, a column per field (its name in snake case), plus `id` and `author`. Drizzle has no STRICT
 * tables, so each column's rule is a CHECK as well, and SQLite itself refuses a row the schema
 * would: text that isn't empty, null only where the field allows it, an enum's own values, a
 * whole number at least its minimum, yes or no as 1 or 0.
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

/** A name in camel case, in snake case (`sliceUpdate` → `slice_update`). */
const snakeOf = (name: FactTypeName | FieldName): SqlName =>
  sqlNameSchema.parse(name.replaceAll(/[A-Z]/gu, (upper) => `_${upper.toLowerCase()}`));

/** A fact type's table name: its name in snake case. */
export const tableNameOf = (type: FactTypeName): SqlName => snakeOf(type);

/** A field's column name: its name in snake case (`planBlob` → `plan_blob`). */
export const columnNameOf = (field: FieldName): SqlName => snakeOf(field);

/** The CHECK a field's column carries, by its kind. */
const ruleOf = (column: SQLiteColumn, field: FieldKind): SQL => {
  const rule =
    field.type === "boolean"
      ? isBoolean(column)
      : field.type === "integer"
        ? isInteger(column, field.minimum)
        : field.enum === undefined
          ? isText(column)
          : oneOf(column, field.enum);
  return field.nullable ? orNull(column, rule) : rule;
};

/** A field's column, by its kind: text, a whole number, or yes or no kept as 1 or 0. */
const columnOf = (key: FieldName, field: FieldKind) => {
  const name = columnNameOf(key);
  const column =
    field.type === "boolean"
      ? integer(name, { mode: "boolean" })
      : field.type === "integer"
        ? integer(name)
        : text(name);
  return field.nullable ? column : column.notNull();
};

/** One fact type's table, made from its schema. */
export const sqliteTableOf = (type: FactTypeName, schema: FactSchema) => {
  const name = tableNameOf(type);
  const fields = fieldKindsOf(schema);
  const columns = {
    id: text().primaryKey(),
    author: text(),
    ...Object.fromEntries([...fields].map(([key, field]) => [key, columnOf(key, field)])),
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

/** A kind's table, made from its schema. */
const tableOf = <K extends keyof typeof FACTS>(kind: K) =>
  sqliteTableOf(factTypeNameSchema.parse(kind), FACTS[kind]);

export const sliceAdded = tableOf("sliceAdded");
export const sliceStateSet = tableOf("sliceStateSet");
export const sliceOwnerSet = tableOf("sliceOwnerSet");
export const sliceStartedOnBranch = tableOf("sliceStartedOnBranch");
export const sliceWorkflowSet = tableOf("sliceWorkflowSet");
export const branchMergedIntoSlice = tableOf("branchMergedIntoSlice");
export const planPartWritten = tableOf("planPartWritten");
export const planApproved = tableOf("planApproved");
export const workDone = tableOf("workDone");
export const workAccepted = tableOf("workAccepted");
export const mergeRequested = tableOf("mergeRequested");
export const mergeReviewAsked = tableOf("mergeReviewAsked");
export const mergeReviewed = tableOf("mergeReviewed");
export const rowLabelled = tableOf("rowLabelled");
export const rowBlocked = tableOf("rowBlocked");
export const rowUnblocked = tableOf("rowUnblocked");
export const rowSettled = tableOf("rowSettled");
export const referenceAttached = tableOf("referenceAttached");
export const candidateProposed = tableOf("candidateProposed");
export const candidateIncluded = tableOf("candidateIncluded");
export const candidateReadyToLand = tableOf("candidateReadyToLand");
export const candidateAbandoned = tableOf("candidateAbandoned");
export const candidateLandingTried = tableOf("candidateLandingTried");
export const runStarted = tableOf("runStarted");
export const runStageReached = tableOf("runStageReached");
export const runEnded = tableOf("runEnded");
export const slikWritten = tableOf("slikWritten");
export const slikAnswers = tableOf("slikAnswers");
export const slikAddressedTo = tableOf("slikAddressedTo");
export const slikSeen = tableOf("slikSeen");
export const slikHighlighted = tableOf("slikHighlighted");
export const commandRan = tableOf("commandRan");
export const workSpent = tableOf("workSpent");
export const measured = tableOf("measured");
export const repoNamed = tableOf("repoNamed");
export const agentAdded = tableOf("agentAdded");

/** dalbo's tables, each kind's: a kind without one doesn't compile. */
export const SQLITE_TABLES = {
  sliceAdded,
  sliceStateSet,
  sliceOwnerSet,
  sliceStartedOnBranch,
  sliceWorkflowSet,
  branchMergedIntoSlice,
  planPartWritten,
  planApproved,
  workDone,
  workAccepted,
  mergeRequested,
  mergeReviewAsked,
  mergeReviewed,
  rowLabelled,
  rowBlocked,
  rowUnblocked,
  rowSettled,
  referenceAttached,
  candidateProposed,
  candidateIncluded,
  candidateReadyToLand,
  candidateAbandoned,
  candidateLandingTried,
  runStarted,
  runStageReached,
  runEnded,
  slikWritten,
  slikAnswers,
  slikAddressedTo,
  slikSeen,
  slikHighlighted,
  commandRan,
  workSpent,
  measured,
  repoNamed,
  agentAdded,
} as const satisfies SqliteTables<DalboFacts>;
