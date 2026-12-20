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

/** A name in camel case, in snake case (`sliceStateSet` → `slice_state_set`). */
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

/** Each kind's table, made from its schema. */
export const sliceAdded = sqliteTableOf(factTypeNameSchema.parse("sliceAdded"), FACTS.sliceAdded);
export const sliceStateSet = sqliteTableOf(
  factTypeNameSchema.parse("sliceStateSet"),
  FACTS.sliceStateSet,
);
export const sliceOwnerSet = sqliteTableOf(
  factTypeNameSchema.parse("sliceOwnerSet"),
  FACTS.sliceOwnerSet,
);
export const sliceStartedOnBranch = sqliteTableOf(
  factTypeNameSchema.parse("sliceStartedOnBranch"),
  FACTS.sliceStartedOnBranch,
);
export const sliceWorkflowSet = sqliteTableOf(
  factTypeNameSchema.parse("sliceWorkflowSet"),
  FACTS.sliceWorkflowSet,
);
export const branchMergedIntoSlice = sqliteTableOf(
  factTypeNameSchema.parse("branchMergedIntoSlice"),
  FACTS.branchMergedIntoSlice,
);
export const planPartWritten = sqliteTableOf(
  factTypeNameSchema.parse("planPartWritten"),
  FACTS.planPartWritten,
);
export const planApproved = sqliteTableOf(
  factTypeNameSchema.parse("planApproved"),
  FACTS.planApproved,
);
export const workDone = sqliteTableOf(factTypeNameSchema.parse("workDone"), FACTS.workDone);
export const workAccepted = sqliteTableOf(
  factTypeNameSchema.parse("workAccepted"),
  FACTS.workAccepted,
);
export const mergeRequested = sqliteTableOf(
  factTypeNameSchema.parse("mergeRequested"),
  FACTS.mergeRequested,
);
export const mergeReviewAsked = sqliteTableOf(
  factTypeNameSchema.parse("mergeReviewAsked"),
  FACTS.mergeReviewAsked,
);
export const mergeReviewed = sqliteTableOf(
  factTypeNameSchema.parse("mergeReviewed"),
  FACTS.mergeReviewed,
);
export const rowLabelled = sqliteTableOf(
  factTypeNameSchema.parse("rowLabelled"),
  FACTS.rowLabelled,
);
export const rowBlocked = sqliteTableOf(factTypeNameSchema.parse("rowBlocked"), FACTS.rowBlocked);
export const rowUnblocked = sqliteTableOf(
  factTypeNameSchema.parse("rowUnblocked"),
  FACTS.rowUnblocked,
);
export const rowSettled = sqliteTableOf(factTypeNameSchema.parse("rowSettled"), FACTS.rowSettled);
export const referenceAttached = sqliteTableOf(
  factTypeNameSchema.parse("referenceAttached"),
  FACTS.referenceAttached,
);
export const candidateProposed = sqliteTableOf(
  factTypeNameSchema.parse("candidateProposed"),
  FACTS.candidateProposed,
);
export const candidateIncluded = sqliteTableOf(
  factTypeNameSchema.parse("candidateIncluded"),
  FACTS.candidateIncluded,
);
export const candidateReadyToLand = sqliteTableOf(
  factTypeNameSchema.parse("candidateReadyToLand"),
  FACTS.candidateReadyToLand,
);
export const candidateAbandoned = sqliteTableOf(
  factTypeNameSchema.parse("candidateAbandoned"),
  FACTS.candidateAbandoned,
);
export const candidateLandingTried = sqliteTableOf(
  factTypeNameSchema.parse("candidateLandingTried"),
  FACTS.candidateLandingTried,
);
export const runStarted = sqliteTableOf(factTypeNameSchema.parse("runStarted"), FACTS.runStarted);
export const runStageReached = sqliteTableOf(
  factTypeNameSchema.parse("runStageReached"),
  FACTS.runStageReached,
);
export const runEnded = sqliteTableOf(factTypeNameSchema.parse("runEnded"), FACTS.runEnded);
export const slikWritten = sqliteTableOf(
  factTypeNameSchema.parse("slikWritten"),
  FACTS.slikWritten,
);
export const slikRelatesTo = sqliteTableOf(
  factTypeNameSchema.parse("slikRelatesTo"),
  FACTS.slikRelatesTo,
);
export const slikAddressedTo = sqliteTableOf(
  factTypeNameSchema.parse("slikAddressedTo"),
  FACTS.slikAddressedTo,
);
export const slikSeen = sqliteTableOf(factTypeNameSchema.parse("slikSeen"), FACTS.slikSeen);
export const slikHighlighted = sqliteTableOf(
  factTypeNameSchema.parse("slikHighlighted"),
  FACTS.slikHighlighted,
);
export const commandRan = sqliteTableOf(factTypeNameSchema.parse("commandRan"), FACTS.commandRan);
export const workSpent = sqliteTableOf(factTypeNameSchema.parse("workSpent"), FACTS.workSpent);
export const measured = sqliteTableOf(factTypeNameSchema.parse("measured"), FACTS.measured);
export const repoNamed = sqliteTableOf(factTypeNameSchema.parse("repoNamed"), FACTS.repoNamed);
export const agentAdded = sqliteTableOf(factTypeNameSchema.parse("agentAdded"), FACTS.agentAdded);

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
  slikRelatesTo,
  slikAddressedTo,
  slikSeen,
  slikHighlighted,
  commandRan,
  workSpent,
  measured,
  repoNamed,
  agentAdded,
} as const satisfies SqliteTables<DalboFacts>;
