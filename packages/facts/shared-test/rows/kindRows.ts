import { KINDS, type Kinds } from "#src/kinds/all.ts";
import type { FactOf } from "#src/schema.ts";
import type { RawFields, RawRows } from "./rawFields.ts";
import { RAW_OF_RUNS } from "./rawOfRuns.ts";
import { RAW_OF_WORK } from "./rawOfWork.ts";

/** A row of each of the 36 kinds (slice-003a2a), valid, for a test to write, change or break. */

/** Each kind's fields, as a writer would give them. */
const RAW: RawRows<keyof Kinds> = { ...RAW_OF_WORK, ...RAW_OF_RUNS };

/** The raw fields of a row of `kind`, `fields` over them: for a test that breaks one. */
export const rawRowOf = (kind: keyof Kinds, fields: RawFields = {}): RawFields => ({
  ...RAW[kind],
  ...fields,
});

/** A row of `kind`, parsed by its schema, `fields` over it. */
export const rowOf = (kind: keyof Kinds, fields: RawFields = {}): Omit<FactOf<Kinds>, "type"> =>
  KINDS[kind].parse(rawRowOf(kind, fields));
