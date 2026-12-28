import { defaultBranded, type Inferred } from "dalbo-brands";
import type { Rolldown } from "vite";
import { z } from "zod";
import type { Tagged, TestFile, TestFileText } from "./tags.contract.ts";

/** What quickpickle writes of a feature, mapped to the feature's own lines (slice-031f, TAG-06). */

const DIGITS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
const leftToWriteSchema = defaultBranded("LeftToWrite", z.int()).schema();
const mappingsSchema = defaultBranded("SourceMappings", z.string()).schema();
type Mappings = Inferred<typeof mappingsSchema>;

/** A number as a source map writes it, five bits a digit, the lowest first. */
const digits = (left: Inferred<typeof leftToWriteSchema>): Mappings => {
  const digit =
    left < 32
      ? DIGITS.charAt(left)
      : DIGITS.charAt((left % 32) + 32) + digits(leftToWriteSchema.parse(Math.floor(left / 32)));
  return mappingsSchema.parse(digit);
};

/** Each line of the code mapped to the feature's line its test or describe is of, or to none. */
const mappingsOf = (lines: readonly (Tagged["line"] | null)[]): Mappings => {
  const segments = lines.map(() => "");
  const mapped = lines.flatMap((line, at) => (line === null ? [] : [{ line, at }]));
  for (const [index, { line, at }] of mapped.entries()) {
    const linesOn = line - (mapped[index - 1]?.line ?? 1);
    // The lowest bit is its sign, which is never less than none here: quickpickle writes the tests in the feature's order.
    segments[at] = `AA${digits(leftToWriteSchema.parse(linesOn * 2))}A`;
  }
  return mappingsSchema.parse(segments.join(";"));
};

export interface Feature {
  readonly id: TestFile;
  readonly text: TestFileText;
}
/** What Vite takes of a file changed: its code, and the map to what it was. */
export interface Transformed {
  readonly code: TestFileText;
  readonly map: Rolldown.ExistingRawSourceMap;
}
/** What Vite is given of a feature: its code, and which of the feature's lines each line of that is of. */
export const transformed = (
  { id, text }: Feature,
  code: TestFileText,
  lines: readonly (Tagged["line"] | null)[],
): Transformed => ({
  code,
  map: {
    version: 3,
    sources: [id],
    sourcesContent: [text],
    names: [],
    mappings: mappingsOf(lines),
  },
});
