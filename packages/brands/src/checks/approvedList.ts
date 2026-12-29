import { z } from "zod";
import { defaultBranded } from "#src/brand.ts";
import { nonEmptyFreeText } from "#src/declaredLeaves.ts";

/**
 * What every `*.approved.json` has above its rows (slice-047d, Design 6), for the checks that read one of their own. What an approval's parts
 * have to be is `lists-held`'s to say, in `packages/lint/src/counts/held/listsHeld.contract.ts`: it reads them all, so a check asks here only that
 * there is one.
 */

/** A part of an approval, as `approver` or `at`. */
const partSchema = defaultBranded("ApprovalPart", z.string().min(1)).schema();

export const approvalGivenSchema = z
  .record(partSchema, nonEmptyFreeText("a part of an approval, as when it was given"))
  .refine(
    (parts) => Object.keys(parts).length > 0,
    "who approved it, when, what of and their words",
  );

/** Beside a list's `rows`. */
export const ABOVE_ROWS = {
  note: nonEmptyFreeText("what a reader of the list should know").optional(),
  approvedBy: z.array(approvalGivenSchema),
};
