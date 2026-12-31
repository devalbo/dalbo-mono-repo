import { blobSchema, planPathSchema } from "dalbo-facts";
import { z } from "zod";
import type { AddedFile, Answer } from "dalbo-version-control";
import { shownWords } from "dalbo-brands";
import { answered } from "#src/answering.ts";
import type { Printed } from "#src/runner.ts";

/** What the pattern's named groups matched. */
const addedMatchSchema = z.strictObject({ blob: blobSchema, path: planPathSchema });

/** One file added, in `diff-tree -r -z --no-abbrev`'s raw output: `:<modes> <old> <new> A`, path. */
const ADDED = /:\d+ \d+ [0-9a-f]+ (?<blob>[0-9a-f]+) A\0(?<path>[^\0]+)\0/gu;

/** The files a commit added, every byte of git's output accounted for, or a failure saying not. */
export const addedFrom = (raw: Printed): Answer<readonly AddedFile[]> => {
  const matches = [...raw.matchAll(ADDED)];
  if (matches.reduce((length, match) => length + match[0].length, 0) !== raw.length) {
    return {
      is: "failed",
      said: shownWords(`git diff-tree: output that isn't only files added: ${JSON.stringify(raw)}`),
    };
  }
  return answered(matches.map((match) => addedMatchSchema.parse(match.groups)));
};
