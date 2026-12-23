import { defaultBranded, type Inferred } from "dalbo-brands";
import { type Agent, agentSchema, type RowId, slikIdSchema, timestampSchema } from "dalbo-facts";
import { z } from "zod";

/**
 * slice-035: a message's summary. By cl-albo1, 2026-12-23. The kind goes with the acts', in `packages/facts/src/acts/`, and
 * the choosing with the reads. A row of its own and no field on the message: a message's id is its content's, so a field
 * would change every one there is, and a summary may come later, from somebody else.
 */

/**
 * A message's summary: short free text, one line, for a person to read in a list, and never decided by, as every
 * `…FreeText` is. Named for the message, "since there could be other types of summaries sometime/somewhere" (devalbo,
 * 2026-12-23). Its 200 are code points, as a message's own limit is.
 */
export const messageSummaryFreeTextSchema = defaultBranded(
  "MessageSummaryFreeText",
  z
    .string()
    .trim()
    .min(1)
    .regex(/^[^\r\n]*$/u, "a summary is one line")
    .refine((words) => [...words].length <= 200, "a summary is 200 characters at most"),
).schema();
export type MessageSummaryFreeText = Inferred<typeof messageSummaryFreeTextSchema>;

/** `writer`: given as the message was sent, by who wrote it. `inferred`: made after, from its text, by whoever signs the row. */
export const summaryFromSchema = z.enum(["writer", "inferred"]);

/** The kind `slikSummarized`. Its author is the row's own, as every row's is, and its repo the message's, as `slikSeen`'s is. */
export const slikSummarizedSchema = z.strictObject({
  atTime: timestampSchema,
  slikId: slikIdSchema,
  summary: messageSummaryFreeTextSchema,
  summaryFrom: summaryFromSchema,
});
export type SlikSummarized = Inferred<typeof slikSummarizedSchema>;

/** The first line of a message's text, as every read shows it today. */
export const slikFirstLineSchema = defaultBranded("SlikFirstLine", z.string()).schema();

/** What a list shows for a message whose text it leaves out, and where it's from, so an inferred one is never taken for its writer's. */
export const slikShownAsSchema = z.discriminatedUnion("from", [
  z.strictObject({ from: z.literal("writer"), words: messageSummaryFreeTextSchema }),
  z.strictObject({
    from: z.literal("inferred"),
    byAgent: agentSchema,
    words: messageSummaryFreeTextSchema,
  }),
  z.strictObject({ from: z.literal("first-line"), words: slikFirstLineSchema }),
]);
export type SlikShownAs = Inferred<typeof slikShownAsSchema>;

/** A kept row, with what every row has. */
export type SummaryRow = SlikSummarized & { readonly id: RowId; readonly author: Agent };

/**
 * The writer's; with none, the newest inferred, the greater id of two at one time; with neither, the first line. `rows` are
 * the one message's. A `writer` row by anyone but the message's author is refused as it's read in, so none reaches this.
 */
export type ShownAsOf = (
  rows: readonly SummaryRow[],
  firstLine: Inferred<typeof slikFirstLineSchema>,
) => SlikShownAs;
