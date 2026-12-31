import type { RowKind } from "dalbo-facts";

/** Where the files dalbo ships of its kinds are written (slice-003a2a, Design 7, G5); what each says is `kinds/files.ts`. */

/** Where a kind's JSON Schema is written, in `packages/dalbo`. */
export const KIND_SCHEMAS_FOLDER = "schemas/facts";

/** A kind's JSON Schema's file, in `packages/dalbo`. */
export const kindSchemaFileOf = (kind: RowKind): string =>
  `${KIND_SCHEMAS_FOLDER}/${kind}.schema.json`;

/** Where the labels dalbo ships are written, in `packages/dalbo`. */
export const LABELS_FILE = "defaults/labels.json";

/** The plan's template dalbo ships, in `packages/dalbo`: read where a repo has none of its own. */
export const PLAN_TEMPLATE_FILE = "defaults/plan-template.md";
