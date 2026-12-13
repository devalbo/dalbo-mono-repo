import { type Evolu, id, type TableId } from "@evolu/common";
import type { z } from "zod";
import { agentSchema } from "./sliceSchema.ts";
import {
  type DalboFacts,
  FACTS,
  type FactSchema,
  type FactSchemas,
  type FactShape,
  type FactType,
} from "./schema.ts";

/**
 * The id column of every Evolu table: a fact's content id (store.ts), which is in Evolu's id format
 * already. One table brand serves them all, since an id is unique across every fact type.
 */
export const FACT_ROW_ID = id("Fact");
export type FactRowId = TableId<"Fact">;

/** Who wrote a row: an agent, or no one said. */
const authorColumn = agentSchema.nullable();

/** One fact type's Evolu table: its fields, as their zod schemas, and the id and author. */
export type EvoluTable<F extends FactSchema> = F["shape"] & {
  readonly id: FactRowId;
  readonly author: typeof authorColumn;
};

/** Evolu's tables for a set of fact types: one per type, by the type's name. */
export type EvoluTables<S extends FactSchemas<S>> = {
  readonly [K in FactType<S>]: EvoluTable<S[K]>;
};

/**
 * One fact type's Evolu table, made from its schema (Design §3). Evolu takes Standard Schema
 * columns, so a fact's zod fields serve as they are, brands and all. Evolu has no migrations: it
 * makes a table or column it doesn't have when it opens, and never drops one, so nothing here is
 * written by drizzle-kit, and the SQLite store's migrations don't touch it (devalbo, 2026-12-05:
 * "evolu should not be coupled to vanilla DB migration").
 */
export const evoluTableOf = <Shape extends FactShape>(
  schema: z.ZodObject<Shape, z.core.$ZodObjectConfig>,
): Shape & { readonly id: FactRowId; readonly author: typeof authorColumn } => ({
  ...schema.shape,
  id: FACT_ROW_ID,
  author: authorColumn,
});

/** dalbo's facts, as Evolu keeps them: a fact type without a table doesn't compile. */
export const EVOLU_TABLES = {
  slice: evoluTableOf(FACTS.slice),
  sliceUpdate: evoluTableOf(FACTS.sliceUpdate),
  sliceStarted: evoluTableOf(FACTS.sliceStarted),
} as const satisfies EvoluTables<DalboFacts>;

/**
 * Evolu's view of any store's tables: each a fact type's text fields, and the id. A store is
 * generic over its schema, and Evolu's own types check a schema they can see whole, so the store
 * hands Evolu its tables as this, which every `EvoluTables<S>` is.
 */
export type AnyTables = { readonly [type: string]: FactShape & { readonly id: FactRowId } };

/** An Evolu app over a store's tables. */
export type FactsEvolu = Evolu<AnyTables>;
