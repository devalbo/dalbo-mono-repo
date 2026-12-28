import { csvOf, type CsvRow } from "#src/facts/export/csv.ts";
import type { Counted } from "#src/facts/export/manifest.ts";
import { zipNameSchema } from "#src/facts/export/zip.ts";
import { type FieldName, fieldNameSchema, type FieldValue } from "dalbo-facts";
import { V1_FACTS } from "#src/facts/v1/schemas.ts";
import type { OldRows } from "./classify.ts";

/**
 * A version-1 store's rows as `old.zip` holds them (slice-003a2a, implementation 5): a CSV a kind,
 * `id` and `author` first, then its fields in its schema's order, in time then id order, as an
 * export writes the kinds. What the first run read, and what the second checks the store still is.
 */

/** Version 1's kinds, in the order its schemas name them. */
export const V1_TYPES = ["slice", "sliceUpdate", "sliceStarted"] as const;
type V1Type = (typeof V1_TYPES)[number];

const columnsOf = (type: V1Type): readonly FieldName[] =>
  ["id", "author", ...Object.keys(V1_FACTS[type].shape)].map((raw) => fieldNameSchema.parse(raw));

/** Two texts compared by their characters' codes, as no locale changes. */
const byCode = (a: string, b: string): number => (a < b ? -1 : Number(a > b));

/** A row's cells by column, from what the store listed. */
const cellsOf = (row: object): CsvRow =>
  new Map(
    Object.entries(row).map(([raw, cell]: [string, FieldValue]) => [
      fieldNameSchema.parse(raw),
      cell,
    ]),
  );

/** One kind's rows as a file, in time then id order. */
const fileOf = (
  type: V1Type,
  rows: readonly { readonly id: string; readonly at: string }[],
): Counted => ({
  name: zipNameSchema.parse(`${type}.csv`),
  bytes: new TextEncoder().encode(
    csvOf(
      columnsOf(type),
      rows.toSorted((a, b) => byCode(a.at, b.at) || byCode(a.id, b.id)).map((row) => cellsOf(row)),
    ),
  ),
  rows: rows.length,
});

/** Every kind's file, version 1's three, in their order. */
export const oldFilesOf = (old: OldRows): readonly Counted[] =>
  V1_TYPES.map((type) => fileOf(type, old[type]));
