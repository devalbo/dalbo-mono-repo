import { type ToolArg, toolArgSchema } from "#src/adapters/ports.ts";
import type { CheckAsked } from "./asked.ts";

/** What the program is asked, in its own words, and what was typed for it alone handed through as it was (slice-003a4, Design 10). */
export const askedWords = (
  { before, reviewing }: CheckAsked,
  through: readonly ToolArg[],
): readonly ToolArg[] =>
  ["--before", before, ...reviewing.flatMap((each) => ["--reviewing", each]), ...through].map(
    (word) => toolArgSchema.parse(word),
  );
