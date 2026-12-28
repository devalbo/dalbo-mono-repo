import { defaultBranded } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import { type Agent, agentSchema } from "./sliceSchema.ts";
import { KINDS } from "#src/kinds/all.ts";

/**
 * The facts dalbo keeps, defined once, here, and passed down to the stores, which make their tables
 * from it (devalbo, 2026-12-05: "define the schema up front, then pass it down to the stores"). A
 * fact type is a name and a strict zod object of its fields. A fact is written once and never
 * changed. Each slice that promotes more of dalbo adds its fact types to `FACTS`, and a migration.
 */
export const FACTS = KINDS;
export type DalboFacts = typeof FACTS;

/**
 * What a fact's field holds: text, a whole number, yes or no, or null (slice-003a2a). SQLite keeps
 * yes or no as 1 or 0 (sqliteTables.ts), and so does Evolu (evoluTables.ts), which wants a column's
 * values to be ones SQLite keeps.
 */
export type FieldValue = string | number | boolean | null;

/** A fact type's fields, by name, each a zod schema of a field's value. */
export type FactShape = { readonly [field: string]: z.ZodType<FieldValue> };

/** One fact type's schema: a strict object of its fields. */
export type FactSchema = z.ZodObject<FactShape, z.core.$ZodObjectConfig>;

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

/**
 * A fact of a set, by its type: a row's fields made a fact again, checked by its kind's own schema
 * (slice-003a2a: zod won't extend a kind with rules across its fields into one union).
 */
export const factOfSchema = <S extends FactSchemas<S>>(schemas: S) =>
  z.custom<FactOf<S>>((value) => {
    const head = z.looseObject({ type: z.string() }).safeParse(value);
    if (!head.success) return false;
    const { type, ...fields } = head.data;
    const schema: FactSchema | undefined = Object.entries<FactSchema>(schemas).find(
      ([name]) => name === type,
    )?.[1];
    return schema?.safeParse(fields).success === true;
  });

/** A fact type's name, as a set of fact types keys it (`sliceAdded`, `sliceStateSet`). */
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

/** A fact's id: a hash of its type and fields, in Evolu's id format, the same in every store. */
export const factIdSchema = defaultBranded(
  "FactId",
  z.string().regex(/^[\w-]{22}$/u, "a fact id is 22 letters, digits, dashes or underscores"),
).schema();
export type FactId = Inferred<typeof factIdSchema>;

/** What a store keeps with every fact: its id, and who wrote it (if anyone said). */
export const storedHeadSchema = z.looseObject({ id: factIdSchema, author: agentSchema.nullable() });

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

/** dalbo's fact types, from its schema. */
export const FACT_TYPES: readonly FactType<DalboFacts>[] = Object.keys(FACTS).filter(
  (name): name is FactType<DalboFacts> => name in FACTS,
);
