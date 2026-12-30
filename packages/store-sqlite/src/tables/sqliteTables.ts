import { defaultBranded, type Inferred } from "dalbo-brands";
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
import {
  type FieldKind,
  fieldKindsOf,
  type DalboFacts,
  FACTS,
  type FactSchema,
  type FactSchemas,
  type FactType,
  type FactTypeName,
  factTypeNameSchema,
  type FieldName,
  fieldNameSchema,
} from "dalbo-facts";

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

/** A name in camel case, in snake case (`sliceStateSet` → `slice_state_set`). */
const snakeOf = (name: FactTypeName | FieldName): SqlName =>
  sqlNameSchema.parse(name.replaceAll(/[A-Z]/gu, (upper) => `_${upper.toLowerCase()}`));

/** A fact type's table name: its name in snake case. */
export const tableNameOf = (type: FactTypeName): SqlName => snakeOf(type);

/** A field's column name: its name in snake case (`planBlob` → `plan_blob`). */
export const columnNameOf = (field: FieldName): SqlName => snakeOf(field);

/** What a value of its kind has to be, null apart. */
const kindRuleOf = (column: SQLiteColumn, field: FieldKind): SQL => {
  switch (field.type) {
    case "boolean":
      return isBoolean(column);
    case "integer":
      return isInteger(column, field);
    case "string":
      return field.enum === undefined ? isText(column) : oneOf(column, field.enum);
  }
};

/** The CHECK a field's column carries, by its kind. */
const ruleOf = (column: SQLiteColumn, field: FieldKind): SQL => {
  const rule = kindRuleOf(column, field);
  return field.nullable ? orNull(column, rule) : rule;
};

/** A column of a kind: text, a whole number, or yes or no kept as 1 or 0. */
const kindColumnOf = (name: SqlName, { type }: Pick<FieldKind, "type">) => {
  switch (type) {
    case "boolean":
      return integer(name, { mode: "boolean" });
    case "integer":
      return integer(name);
    case "string":
      return text(name);
  }
};

/** A field's column, by its kind. */
const columnOf = (key: FieldName, field: FieldKind) => {
  const column = kindColumnOf(columnNameOf(key), field);
  return field.nullable ? column : column.notNull();
};

/** One fact type's table, made from its schema. */
export const sqliteTableOf = (type: FactTypeName, schema: FactSchema): SQLiteTable => {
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
export type SqliteTables<S extends FactSchemas<S>> = Readonly<Record<FactType<S>, SQLiteTable>>;

const tableFor = (type: FactType<DalboFacts>): SQLiteTable =>
  sqliteTableOf(factTypeNameSchema.parse(type), FACTS[type]);

/** Each kind's table, made from its schema. */
export const sliceAdded = tableFor("sliceAdded");
export const sliceStateSet = tableFor("sliceStateSet");
export const sliceOwnerSet = tableFor("sliceOwnerSet");
export const sliceStartedOnBranch = tableFor("sliceStartedOnBranch");
export const sliceWorkflowSet = tableFor("sliceWorkflowSet");
export const branchMergedIntoSlice = tableFor("branchMergedIntoSlice");
export const planPartWritten = tableFor("planPartWritten");
export const planApproved = tableFor("planApproved");
export const workDone = tableFor("workDone");
export const workAccepted = tableFor("workAccepted");
export const mergeRequested = tableFor("mergeRequested");
export const mergeReviewAsked = tableFor("mergeReviewAsked");
export const mergeReviewed = tableFor("mergeReviewed");
export const rowLabelled = tableFor("rowLabelled");
export const rowBlocked = tableFor("rowBlocked");
export const rowUnblocked = tableFor("rowUnblocked");
export const rowSettled = tableFor("rowSettled");
export const referenceAttached = tableFor("referenceAttached");
export const candidateProposed = tableFor("candidateProposed");
export const candidateIncluded = tableFor("candidateIncluded");
export const candidateReadyToLand = tableFor("candidateReadyToLand");
export const candidateAbandoned = tableFor("candidateAbandoned");
export const candidateLandingTried = tableFor("candidateLandingTried");
export const runStarted = tableFor("runStarted");
export const runStageReached = tableFor("runStageReached");
export const runEnded = tableFor("runEnded");
export const slikWritten = tableFor("slikWritten");
export const slikRelatesTo = tableFor("slikRelatesTo");
export const slikAddressedTo = tableFor("slikAddressedTo");
export const slikSeen = tableFor("slikSeen");
export const slikHighlighted = tableFor("slikHighlighted");
export const commandRan = tableFor("commandRan");
export const workSpent = tableFor("workSpent");
export const measured = tableFor("measured");
export const repoNamed = tableFor("repoNamed");
export const agentAdded = tableFor("agentAdded");

/** dalbo's tables, each kind's: a kind without one doesn't compile. */
export const SQLITE_TABLES: SqliteTables<DalboFacts> = {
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
  slikRelatesTo,
  slikAddressedTo,
  slikSeen,
  slikHighlighted,
  commandRan,
  workSpent,
  measured,
  repoNamed,
  agentAdded,
};
