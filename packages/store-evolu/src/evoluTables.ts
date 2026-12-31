import { booleanToSqliteBoolean, type Evolu, FiniteNumber, id, SqliteBoolean } from "@evolu/common";
import type { Row } from "@evolu/common/local-first";
import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import {
  type FieldKind,
  fieldKindOf,
  fieldKindsOf,
  type Agent,
  agentSchema,
  type DalboFacts,
  FACTS,
  type FactId,
  type FactSchema,
  type FactSchemas,
  type FactType,
  fieldNameSchema,
  type FieldValue,
} from "dalbo-facts";

/**
 * The id column of every Evolu table: a fact's content id (store.ts), which is in Evolu's id format
 * already. One table brand serves them all, since an id is unique across every fact type.
 */
export const FACT_ROW_ID = id("Fact");
export type RowId = ReturnType<typeof FACT_ROW_ID.orThrow>;

/** How many ids one query names: a statement takes 32,766 words at most, SQLite's own limit. */
const IDS_A_QUERY = 30_000;

/** What `ask` gives of every one of `ids`, however many there are: asked in as many queries as that takes. */
export const askedInParts = async <R>(
  ids: readonly FactId[],
  ask: (part: readonly RowId[]) => Promise<readonly R[]>,
): Promise<readonly R[]> => {
  const parts = Array.from({ length: Math.ceil(ids.length / IDS_A_QUERY) }, (_, at) => {
    const part = ids.slice(at * IDS_A_QUERY, (at + 1) * IDS_A_QUERY);
    return ask(part.map((one) => FACT_ROW_ID.orThrow(one)));
  });
  const lists = await Promise.all(parts);
  return lists.flat();
};

/** A fact type's fields, by name. */
type Fields = FactSchema["shape"];

/** Words, as Evolu keeps them. */
const evoluTextSchema = defaultBranded("EvoluText", z.string()).schema();

/** A value Evolu keeps, as it's given. */
const evoluValueSchema = z.union([
  evoluTextSchema,
  z.custom<FiniteNumber>((value) => FiniteNumber.is(value)),
  z.null(),
]);

/**
 * A field's own schema as an Evolu column: it is one when its values are text, numbers or null,
 * which every field but yes or no's are (`columnOf`); one that isn't refuses whatever it's given.
 */
const evoluValueOf = (field: z.ZodType<FieldValue>): z.ZodType<EvoluValue> =>
  evoluValueSchema.refine((value) => field.safeParse(value).success, {
    error: "a value its field's schema refuses",
  });

/** Who wrote a row: an agent, or no one said. */
const authorColumn = agentSchema.nullable();

/** What an Evolu column holds: what SQLite keeps, a number finite, a yes or no as 1 or 0, and who wrote the row. */
export type EvoluValue = Inferred<typeof evoluValueSchema> | SqliteBoolean | Agent;

/** A row Evolu gave, with yes or no in place of its 1 or 0. */
type RowRead = { readonly [K in keyof Row]: Row[K] | boolean };

/** A fact type's columns in Evolu, by field: each a Standard Schema of what it holds. */
export type EvoluShape = { readonly [K in keyof Fields]: z.ZodType<EvoluValue> };

type EvoluColumns = {
  readonly [K in keyof Fields]: z.ZodType<EvoluValue> | typeof FACT_ROW_ID;
};
/** One fact type's Evolu table: its fields' columns, and the id and author. */
export interface EvoluTable extends EvoluColumns {
  readonly id: typeof FACT_ROW_ID;
  readonly author: typeof authorColumn;
}

/** Evolu's tables for a set of fact types: one per type, by the type's name. */
export type EvoluTables<S extends FactSchemas<S>> = Readonly<Record<FactType<S>, EvoluTable>>;

/** Yes or no, as Evolu keeps it: a raw `true` throws inside Evolu (slice-003a2a, tried). */
const zeroOrOne = z.custom<SqliteBoolean>((value) => SqliteBoolean.is(value));

/** A field's column: its own schema, or for yes or no, 1 or 0. */
const columnOf = (field: z.ZodType<FieldValue>, kind: FieldKind): z.ZodType<EvoluValue> => {
  if (kind.type === "boolean") return kind.nullable ? zeroOrOne.nullable() : zeroOrOne;
  return evoluValueOf(field);
};

/**
 * One fact type's Evolu table, made from its schema (Design §3). Evolu takes Standard Schema
 * columns, so a fact's zod fields serve as they are, brands and all, but for yes or no, which
 * Evolu keeps as 1 or 0. Evolu has no migrations: it makes a table or column it doesn't have when
 * it opens, and never drops one, so nothing here is written by drizzle-kit, and the SQLite store's
 * migrations don't touch it (devalbo, 2026-12-05: "evolu should not be coupled to vanilla DB
 * migration").
 */
export const evoluTableOf = (schema: FactSchema): EvoluTable => {
  const columns: EvoluShape = Object.fromEntries(
    Object.entries(schema.shape).map(([raw, field]) => [raw, columnOf(field, fieldKindOf(field))]),
  );
  return { ...columns, id: FACT_ROW_ID, author: authorColumn };
};

/** A fact's fields as Evolu keeps them: yes or no as 1 or 0. */
export const toEvolu = (
  fields: Readonly<Record<keyof Fields, FieldValue>>,
): { readonly [K in keyof Fields]: EvoluValue } =>
  Object.fromEntries(
    Object.entries(fields).map(([field, value]) => [
      field,
      typeof value === "boolean" ? booleanToSqliteBoolean(value) : evoluValueSchema.parse(value),
    ]),
  );

/** A row Evolu gives, its 1 or 0 as yes or no where `schema` has a field of yes or no. */
export const fromEvolu = (schema: FactSchema, row: Row): RowRead => {
  const kinds = fieldKindsOf(schema);
  return Object.fromEntries(
    Object.entries(row).map(([raw, value]) => [
      raw,
      kinds.get(fieldNameSchema.parse(raw))?.type === "boolean" && (value === 0 || value === 1)
        ? value === 1
        : value,
    ]),
  );
};

/** dalbo's facts, as Evolu keeps them: a kind without a table doesn't compile. */
export const EVOLU_TABLES: EvoluTables<DalboFacts> = {
  sliceAdded: evoluTableOf(FACTS.sliceAdded),
  sliceStateSet: evoluTableOf(FACTS.sliceStateSet),
  sliceOwnerSet: evoluTableOf(FACTS.sliceOwnerSet),
  sliceStartedOnBranch: evoluTableOf(FACTS.sliceStartedOnBranch),
  sliceWorkflowSet: evoluTableOf(FACTS.sliceWorkflowSet),
  branchMergedIntoSlice: evoluTableOf(FACTS.branchMergedIntoSlice),
  planPartWritten: evoluTableOf(FACTS.planPartWritten),
  planApproved: evoluTableOf(FACTS.planApproved),
  workDone: evoluTableOf(FACTS.workDone),
  workAccepted: evoluTableOf(FACTS.workAccepted),
  mergeRequested: evoluTableOf(FACTS.mergeRequested),
  mergeReviewAsked: evoluTableOf(FACTS.mergeReviewAsked),
  mergeReviewed: evoluTableOf(FACTS.mergeReviewed),
  rowLabelled: evoluTableOf(FACTS.rowLabelled),
  rowBlocked: evoluTableOf(FACTS.rowBlocked),
  rowUnblocked: evoluTableOf(FACTS.rowUnblocked),
  rowSettled: evoluTableOf(FACTS.rowSettled),
  referenceAttached: evoluTableOf(FACTS.referenceAttached),
  candidateProposed: evoluTableOf(FACTS.candidateProposed),
  candidateIncluded: evoluTableOf(FACTS.candidateIncluded),
  candidateReadyToLand: evoluTableOf(FACTS.candidateReadyToLand),
  candidateAbandoned: evoluTableOf(FACTS.candidateAbandoned),
  candidateLandingTried: evoluTableOf(FACTS.candidateLandingTried),
  runStarted: evoluTableOf(FACTS.runStarted),
  runStageReached: evoluTableOf(FACTS.runStageReached),
  runEnded: evoluTableOf(FACTS.runEnded),
  slikWritten: evoluTableOf(FACTS.slikWritten),
  slikRelatesTo: evoluTableOf(FACTS.slikRelatesTo),
  slikAddressedTo: evoluTableOf(FACTS.slikAddressedTo),
  slikSeen: evoluTableOf(FACTS.slikSeen),
  slikHighlighted: evoluTableOf(FACTS.slikHighlighted),
  commandRan: evoluTableOf(FACTS.commandRan),
  workSpent: evoluTableOf(FACTS.workSpent),
  measured: evoluTableOf(FACTS.measured),
  repoNamed: evoluTableOf(FACTS.repoNamed),
  agentAdded: evoluTableOf(FACTS.agentAdded),
};

/**
 * Evolu's view of any store's tables: each a fact type's columns, and the id. A store is
 * generic over its schema, and Evolu's own types check a schema they can see whole, so the store
 * hands Evolu its tables as this, which every `EvoluTables<S>` is.
 */
export type AnyTables = { readonly [K in keyof Fields]: EvoluTable };

/** An Evolu app over a store's tables. */
export type FactsEvolu = Evolu<AnyTables>;
