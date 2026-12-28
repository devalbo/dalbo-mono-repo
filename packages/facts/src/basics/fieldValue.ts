import { counted, freeText } from "dalbo-brands";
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
