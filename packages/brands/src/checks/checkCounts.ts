import type { z } from "zod";
import { type CheckCount, checkCountSchema } from "./checkResult.contract.ts";

/** One thing a checker found, and where: a line of its result, before they're added up (slice-023h). */
export type FoundIn = Readonly<Pick<z.input<typeof checkCountSchema>, "of" | "in">>;

/** By its own characters, so the same on every computer. */
const inOrder = (one: CheckCount, other: CheckCount) => {
  if (one.of !== other.of) return one.of < other.of ? -1 : 1;
  return one.in < other.in ? -1 : 1;
};

/** Counts a checker has made itself, in a result's order: by `of`, then `in`. */
export const countsInOrder = (
  counts: readonly Readonly<z.input<typeof checkCountSchema>>[],
): readonly CheckCount[] => counts.map((each) => checkCountSchema.parse(each)).toSorted(inOrder);

/** How many of each thing in each place, in a result's order; `needsApproval` where the checker's approved list must have a row for each. */
export const countsOf = (
  found: readonly FoundIn[],
  needsApproval: CheckCount["needsApproval"],
): readonly CheckCount[] =>
  countsInOrder(
    [...Map.groupBy(found, (each) => JSON.stringify([each.of, each.in])).values()].flatMap(
      (alike) =>
        alike
          .slice(0, 1)
          .map((one) => ({ of: one.of, in: one.in, many: alike.length, needsApproval })),
    ),
  );
