import {
  counted,
  defaultBranded,
  freeText,
  type Inferred,
  type shownWordsSchema,
} from "dalbo-brands";
import { z } from "zod";

/**
 * What a fact's field holds, whichever field it is (slice-003a2a): text, a whole number, yes or no, or null. SQLite keeps
 * yes or no as 1 or 0 (sqliteTables.ts), and so does Evolu (evoluTables.ts), which wants a column's
 * values to be ones SQLite keeps. The field's own schema says which, and brands it.
 */
const fieldValueSchema = z.union([
  freeText("a field's text, for the field's own schema to read"),
  counted("a field's number, for the field's own schema to read", z.number()),
  z.boolean(),
  z.null(),
]);
export type FieldValue = z.input<typeof fieldValueSchema>;

/** What JSON holds, readonly: a field's value, a list, or an object by its fields' names, one left out being none. */
export type JsonGiven = FieldValue | readonly JsonGiven[] | JsonFields;
export interface JsonFields {
  readonly [name: z.input<typeof shownWordsSchema>]: JsonGiven | undefined;
}

/**
 * One of an enum's values, written into a CHECK as an SQL literal: letters, digits and dashes only,
 * so nothing in it can end the literal (a kind's name, `sliceAdded`, is one: slice-003a2a).
 */
export const enumLiteralSchema = defaultBranded(
  "EnumLiteral",
  z.string().regex(/^[A-Za-z0-9-]+$/u, "an enum value is letters, digits and dashes"),
).schema();
export type EnumLiteral = Inferred<typeof enumLiteralSchema>;
