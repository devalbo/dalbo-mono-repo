import type { shownWordsSchema } from "dalbo-brands";
import { describe } from "vitest";
import type { z } from "zod";
import { keepingEvery, refusingEach } from "./keeping.ts";
import type { FreshKinds } from "./opened.ts";
import { holdingLabels, listing } from "./words.ts";

/**
 * What a store does under the 36 kinds (slice-003a2a, part 4): a row of each written, and listed as
 * it was written, its whole numbers, its yes or no and its nulls too; a row its schema refuses
 * refused, and nothing of its write kept.
 */
export const kindsContract = (name: z.input<typeof shownWordsSchema>, fresh: FreshKinds): void => {
  describe(`${name}: under the 36 kinds (slice-003a2a, part 4)`, () => {
    keepingEvery(fresh);
    refusingEach(fresh);
    listing(fresh);
    holdingLabels(fresh);
  });
};
