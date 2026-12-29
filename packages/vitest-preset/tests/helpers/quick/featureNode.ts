import type { testFileSchema } from "dalbo-vitest-preset";
import type { z } from "zod";
import type { lineNumberSchema, Tagged, writtenTagSchema } from "#src/tags/tags.contract.ts";

/** A node of a made-up feature, as its tags are read, for a case to say which scenarios run (slice-031g). */

type Line = z.input<typeof lineNumberSchema>;
type Tag = z.input<typeof writtenTagSchema>;
export type TagLines = Readonly<Record<Tag, Line>>;
interface Node {
  readonly file: z.input<typeof testFileSchema>;
  readonly line: Line;
  readonly on: Tagged["on"];
  readonly title: null;
  readonly tags: readonly { readonly tag: Tag; readonly line: Line }[];
  readonly under: readonly Line[];
}

export const FEATURE_FILE = "docs/dalbo/features/a.feature";
export const nodeOf = (
  on: Tagged["on"],
  line: Line,
  tags: TagLines,
  under: readonly Line[],
): Node => ({
  file: FEATURE_FILE,
  line,
  on,
  title: null,
  tags: Object.entries(tags).map(([tag, at]) => ({ tag, line: at })),
  under,
});
