import type { RowKind } from "../facts/kinds/lists.ts";

/** Where the files dalbo ships of its kinds are written (slice-003a2a, Design 7, G5); what each says is `kinds/files.ts`. */

/** Where a kind's JSON Schema is written, in `packages/dalbo`. */
export const KIND_SCHEMAS_FOLDER = "schemas/facts";

/** A kind's JSON Schema's file, in `packages/dalbo`. */
export const kindSchemaFileOf = (kind: RowKind): string =>
  `${KIND_SCHEMAS_FOLDER}/${kind}.schema.json`;

/** Where the labels dalbo ships are written, in `packages/dalbo`. */
export const LABELS_FILE = "defaults/labels.json";
