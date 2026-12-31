import { counted, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { brandNameSchema } from "#src/repoLists/repoLists.ts";
import { enumLiteralSchema, type FieldValue } from "#src/basics/fieldValue.ts";
import { type FactSchema, type FieldName, fieldNameSchema } from "./schema.ts";

/**
 * What kind of value a fact's field holds (slice-003a2a): text, one of an enum's values, a whole
 * number (zod gives it a least always, a safe integer's if none other), or yes or no, and whether
 * it may be null. Read from zod's own JSON Schema of the field
 * (`z.toJSONSchema`), so a store makes its column, its CHECK and its conversions from the schema
 * alone; what else the JSON Schema says (a pattern, a maximum, a brand) the schema checks itself.
 */

const jsonTextSchema = z.object({
  type: z.literal("string"),
  enum: z.array(enumLiteralSchema).optional(),
  brand: brandNameSchema.optional(),
});
const jsonIntegerSchema = z.object({
  type: z.literal("integer"),
  minimum: counted("the least it may be", z.number()),
});
const jsonBooleanSchema = z.object({ type: z.literal("boolean") });
const jsonKindSchema = z.union([jsonTextSchema, jsonIntegerSchema, jsonBooleanSchema]);
/** A field of yes, no or null, as zod gives it: its types in a list. */
const jsonBooleanOrNullSchema = z.object({
  type: z.tuple([z.literal("boolean"), z.literal("null")]),
});
/** A field's kind, from either way zod gives it: one of two, the other null; or by itself. */
const jsonFieldSchema = z.union([
  z
    .object({ anyOf: z.tuple([jsonKindSchema, z.object({ type: z.literal("null") })]) })
    .transform(({ anyOf: [kind] }) => ({ ...kind, nullable: true })),
  jsonKindSchema.transform((kind) => ({ ...kind, nullable: false })),
]);

/** A field's kind, and whether it may be null. */
export type FieldKind = Inferred<typeof jsonKindSchema> & { readonly nullable: boolean };

/** A field's kind, from its schema. */
export const fieldKindOf = (field: z.core.$ZodType): FieldKind => {
  const schema = z.toJSONSchema(field);
  if (jsonBooleanOrNullSchema.safeParse(schema).success) return { type: "boolean", nullable: true };
  return jsonFieldSchema.parse(schema);
};

type FieldKinds = ReadonlyMap<FieldName, FieldKind>;

/** Worked out already, by schema: a schema never changes, and Evolu's rows ask for theirs once each, 3.6 s of a poll (cl-ops1/933). */
const worked = new WeakMap<FactSchema, FieldKinds>();

/** Each of a fact type's fields, by name, with its kind: worked out once a schema. */
export const fieldKindsOf = (schema: FactSchema): FieldKinds => {
  const already = worked.get(schema);
  if (already !== undefined) return already;
  const kinds = new Map(
    Object.entries<z.core.$ZodType>(schema.shape).map(([raw, field]) => [
      fieldNameSchema.parse(raw),
      fieldKindOf(field),
    ]),
  );
  worked.set(schema, kinds);
  return kinds;
};

/** A whole number as text, as a CSV holds it. */
const WHOLE = /^-?(?:0|[1-9]\d*)$/u;

/**
 * A value read as text (a CSV's cell) as its field's kind holds it: a whole number or yes or no from
 * the words that write them, else the text as it is, for the schema to refuse.
 */
export const valueAs = (kind: FieldKind | undefined, text: FieldValue): FieldValue => {
  if (typeof text !== "string" || kind === undefined) return text;
  if (kind.type === "integer" && WHOLE.test(text)) return Number(text);
  if (kind.type === "boolean" && (text === "true" || text === "false")) return text === "true";
  return text;
};
