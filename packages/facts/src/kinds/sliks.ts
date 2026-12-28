import { z } from "zod";
import { repoIdSchema } from "#src/stores/storeWhere.ts";
import {
  agentNameSchema,
  rowIdSchema,
  slikFreeTextSchema,
  slikIdSchema,
  slikNumberSchema,
  timestampSchema,
} from "./brands.ts";
import { rowKindSchema } from "./lists.ts";
import { bothOrNeither } from "./rules.ts";

/** Sliks: words written, to whom, what each relates to, seen, and what's highlighted in them (`data/sliks.md`). */

const OF_A_SLIK = { atTime: timestampSchema, slikId: slikIdSchema };

/**
 * How a message relates to one it names (slice-012c, Design 1; `schema-review.md`): `re` answers
 * it, `adds` adds to it, `corrects` corrects it, `after` follows it without answering, `supersedes`
 * supersedes it, which stands, shown superseded (R12: devalbo, "Supersedes only, no replace"). A
 * row for each message named.
 */
const slikRelationSchema = z.enum(["re", "adds", "corrects", "after", "supersedes"]);
export const SLIK_RELATIONS = slikRelationSchema.options;

export const SLIK_KINDS = {
  slikWritten: z.strictObject({
    repoId: repoIdSchema,
    atTime: timestampSchema,
    writtenByAgent: agentNameSchema,
    slikNumber: slikNumberSchema,
    slikText: slikFreeTextSchema,
  }),
  slikRelatesTo: z.strictObject({
    ...OF_A_SLIK,
    toSlikId: slikIdSchema,
    relation: slikRelationSchema,
  }),
  slikAddressedTo: z.strictObject({ ...OF_A_SLIK, toAgent: agentNameSchema }),
  slikSeen: z.strictObject({ ...OF_A_SLIK, seenByAgent: agentNameSchema }),
  slikHighlighted: z
    .strictObject({
      ...OF_A_SLIK,
      highlightedText: slikFreeTextSchema.nullable(),
      aboutKind: rowKindSchema.nullable(),
      aboutId: rowIdSchema.nullable(),
    })
    .refine((row) => bothOrNeither(row.aboutKind, row.aboutId), {
      error: "a highlight is about a row by its kind and its id, or about none",
    }),
};
