import { z } from "zod";
import { KINDS, type Kinds } from "../../src/kinds/all.ts";

/** Each kind's fields as their JSON Schemas say them, for the tests of what a store can hold of them. */

export const KIND_NAMES = Object.keys(KINDS).filter((name): name is keyof Kinds => name in KINDS);

/** A field's JSON Schema, as much as these tests read of it. */
const jsonFieldSchema = z
  .object({
    type: z.union([z.string(), z.array(z.string())]).optional(),
    anyOf: z.array(z.object({ type: z.string() }).loose()).optional(),
    enum: z.array(z.string()).optional(),
    maxLength: z.number().optional(),
    pattern: z.string().optional(),
    brand: z.string().optional(),
  })
  .loose();
export type JsonField = z.output<typeof jsonFieldSchema>;

/** Each field of a kind, by name, its JSON Schema with null taken off. */
export const fieldsOf = (kind: keyof Kinds): readonly (readonly [string, JsonField])[] =>
  Object.entries(KINDS[kind].shape).map(([name, field]) => {
    const json = jsonFieldSchema.parse(z.toJSONSchema(field, { io: "input" }));
    return [name, jsonFieldSchema.parse(json.anyOf?.[0] ?? json)] as const;
  });
