import { defaultBranded } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import { type Agent, agentSchema, SLICE_SCHEMAS } from "./sliceSchema.ts";

/**
 * The facts dalbo keeps, defined once, here, and passed down to the stores, which make their tables
 * from it (devalbo, 2026-12-05: "define the schema up front, then pass it down to the stores"). A
 * fact type is a name and a strict zod object of its fields. A fact is written once and never
 * changed. Each slice that promotes more of dalbo adds its fact types to `FACTS`, and a migration.
 */
export const FACTS = { ...SLICE_SCHEMAS } as const;
export type DalboFacts = typeof FACTS;

/** One fact type's schema: a strict object of its fields. */
export type FactSchema = z.ZodObject;

/**
 * A set of fact types, by name: what a store is opened with. Written against the set's own keys
 * (`S extends FactSchemas<S>`), so each of its fact types is exactly the schema it holds.
 */
export type FactSchemas<S> = { readonly [K in keyof S]: FactSchema };

/** A fact type's name in a set: one of its keys. */
export type FactType<S extends FactSchemas<S>> = Extract<keyof S, string>;

/** A fact as written: its type, and its fields. */
export type FactOf<S extends FactSchemas<S>, T extends FactType<S> = FactType<S>> = {
  readonly [K in T]: z.output<S[K]> & { readonly type: K };
}[T];

/** A fact's id: a hash of its type and fields, in Evolu's id format, the same in every store. */
export const factIdSchema = defaultBranded(
  "FactId",
  z.string().regex(/^[\w-]{22}$/u, "a fact id is 22 letters, digits, dashes or underscores"),
).schema();
export type FactId = Inferred<typeof factIdSchema>;

/** What a store keeps with every fact: its id, and who wrote it (if anyone said). */
const storedHeadSchema = z.looseObject({ id: factIdSchema, author: agentSchema.nullable() });

export interface StoredHead {
  readonly id: FactId;
  readonly author: Agent | null;
}

/** A fact as a store lists it: its fields, without its type, with its id and author. */
export type StoredOf<S extends FactSchemas<S>, T extends FactType<S>> = z.output<S[T]> & StoredHead;

/**
 * A stored row as a fact of `schema`: its id and author by their schemas, its fields by the fact's,
 * so what a store lists is branded, and a row the schema wouldn't allow is refused.
 */
export const parseStored = <F extends FactSchema>(
  schema: F,
  row: unknown,
): z.output<F> & StoredHead => {
  const { id, author, ...fields } = storedHeadSchema.parse(row);
  return { ...schema.parse(fields), id, author };
};
