import { blobSchema, planPathSchema } from "dalbo-facts";
import { z } from "zod";
import { type AddedFile, VersionControlFailedError } from "dalbo-version-control";
import { shownWords } from "dalbo-brands";
import type { Printed } from "#src/runner.ts";

/** What the pattern's named groups matched. */
const addedMatchSchema = z.strictObject({ blob: blobSchema, path: planPathSchema });

/** One file added, in `diff-tree -r -z --no-abbrev`'s raw output: `:<modes> <old> <new> A`, path. */
const ADDED = /:\d+ \d+ [0-9a-f]+ (?<blob>[0-9a-f]+) A\0(?<path>[^\0]+)\0/gu;

/** The files a commit added, every byte of git's output accounted for, or a throw saying not. */
export const addedFrom = (raw: Printed): readonly AddedFile[] => {
  const matches = [...raw.matchAll(ADDED)];
  if (matches.reduce((length, match) => length + match[0].length, 0) !== raw.length) {
    // fails loudly: git said what this can't read whole
    throw new VersionControlFailedError(
      shownWords(`git diff-tree: output that isn't only files added: ${JSON.stringify(raw)}`),
    );
  }
  return matches.map((match) => addedMatchSchema.parse(match.groups));
};
