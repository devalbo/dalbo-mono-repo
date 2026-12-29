import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { type moonWordSchema } from "#src/daily/checkList.contract.ts";
import { underReviewSchema } from "#src/daily/checkWords.contract.ts";
import type { UnderReview } from "./steps.ts";

/** What `checks.ts` hands to the program that runs a step, beside what's that program's own (slice-003a4): never passed on to moon. */

export const TOLD_IN = "--told-in";
export const REVIEWING = "--reviewing";
const OURS: ReadonlySet<Word> = new Set<Word>([TOLD_IN, REVIEWING]);

type Word = z.input<typeof moonWordSchema>;
export const toldFileSchema = defaultBranded("ToldFile", z.string().min(1)).schema();
export type ToldFile = Inferred<typeof toldFileSchema>;

export interface Handed {
  /** The file to tell in; null where nobody listens. */
  readonly toldIn: ToldFile | null;
  /** Nothing where all of it is asked for. */
  readonly reviewing: readonly UnderReview[];
  /** The rest, in its order. */
  readonly rest: readonly Word[];
}

export const handedIn = (typed: readonly Word[]): Handed => {
  const after = (word: Word) => typed.filter((_, at) => typed[at - 1] === word);
  return {
    toldIn: toldFileSchema.nullable().parse(after(TOLD_IN).at(-1) ?? null),
    reviewing: after(REVIEWING).map((word) => underReviewSchema.parse(word)),
    rest: typed.filter((word, at) => !OURS.has(word) && !OURS.has(typed[at - 1] ?? "")),
  };
};
