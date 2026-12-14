import { z } from "zod";
import { repoIdSchema } from "../storeWhere.ts";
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

/** Sliks: words written, to whom, answering what, seen, and what's highlighted in them (`data/sliks.md`). */

const OF_A_SLIK = { atTime: timestampSchema, slikId: slikIdSchema };

export const SLIK_KINDS = {
  slikWritten: z.strictObject({
    repoId: repoIdSchema,
    atTime: timestampSchema,
    writtenByAgent: agentNameSchema,
    slikNumber: slikNumberSchema,
    replacesSlikId: slikIdSchema.nullable(),
    slikText: slikFreeTextSchema,
  }),
  slikAnswers: z.strictObject({ ...OF_A_SLIK, answersSlikId: slikIdSchema }),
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
      message: "a highlight is about a row by its kind and its id, or about none",
    }),
} as const;
