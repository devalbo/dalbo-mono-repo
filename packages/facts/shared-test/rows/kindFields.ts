import { counted, freeText, type Inferred } from "dalbo-brands";
import { z } from "zod";
import type { fieldNameSchema } from "#src/schema.ts";
import { KINDS, type Kinds } from "#src/kinds/all.ts";

/** Each kind's fields as their JSON Schemas say them, for the tests of what a store can hold of them. */

export const KIND_NAMES = Object.keys(KINDS).filter((name): name is keyof Kinds => name in KINDS);

const TYPE = freeText("a JSON Schema's type");

/** A field's JSON Schema, as much as these tests read of it. */
const jsonFieldSchema = z
  .object({
    type: z.union([TYPE, z.array(TYPE)]).optional(),
    anyOf: z.array(z.object({ type: TYPE }).loose()).optional(),
    enum: z.array(freeText("one of the field's values")).optional(),
    maxLength: counted("the most characters the field takes", z.number()).optional(),
    pattern: freeText("the regular expression the field's text matches").optional(),
    brand: freeText("the field's brand").optional(),
  })
  .loose();
export type JsonField = Inferred<typeof jsonFieldSchema>;

/** A kind's field: its name, and what its JSON Schema says. */
type NamedField = readonly [name: z.input<typeof fieldNameSchema>, field: JsonField];

/** Each field of a kind, by name, its JSON Schema with null taken off. */
export const fieldsOf = (kind: keyof Kinds): readonly NamedField[] =>
  Object.entries(KINDS[kind].shape).map(([name, field]): NamedField => {
    const json = jsonFieldSchema.parse(z.toJSONSchema(field, { io: "input" }));
    return [name, jsonFieldSchema.parse(json.anyOf?.[0] ?? json)];
  });
