import { counted } from "dalbo-brands";
import { z } from "zod";

/** How long a text of a row's may be: given to its brand, and read back from it. */

const mostSchema = counted("the most characters a text may have", z.int().positive());

/** Text of at least one character and at most `max`, as JavaScript counts them. */
export const textUpTo = (max: z.input<typeof mostSchema>) =>
  z.string().min(1).max(mostSchema.parse(max));

/**
 * The most a text brand holds, read from the brand itself, so the two never drift apart (slice-012a,
 * A4; devalbo: "the brand and the size should be coupled").
 */
export const mostOf = ({
  maxLength,
}: Pick<z.ZodString, "maxLength">): z.output<typeof mostSchema> => {
  if (maxLength === null) throw new Error("a brand with no most has none to read");
  return mostSchema.parse(maxLength);
};
