import { type FilePath, filePathSchema, fileTextSchema as textSchema } from "dalbo-facts";
import { fileTextSchema, repoPathSchema } from "dalbo-limits";
import type { Conflicts, InConflict, OnOneSide } from "dalbo-version-control";
import type { ByNamePorts, Conflict } from "./command.ts";

/** What `pnpm imports:by-name --settle` asks of version control, in its own words (slice-066a). */

const sideOf = ({ path, text }: OnOneSide) => ({
  path: repoPathSchema.parse(path),
  text: fileTextSchema.parse(text),
});
const conflictOf = ({ file, versions }: InConflict): Conflict => ({
  file: repoPathSchema.parse(file),
  versions:
    versions === null
      ? null
      : {
          base: sideOf(versions.base),
          ours: sideOf(versions.ours),
          theirs: sideOf(versions.theirs),
        },
});
const HAS_IMPORTS = /\.m?ts$/u;

export const askedOf = (
  { inConflict, mergedByLine, settled }: Conflicts,
  root: FilePath,
): Pick<ByNamePorts, "conflicts" | "mergeFile" | "add"> => ({
  conflicts: async () => {
    const each = await inConflict(root);
    return each?.filter(({ file }) => HAS_IMPORTS.test(file)).map((one) => conflictOf(one)) ?? null;
  },
  mergeFile: async (ours, base, theirs) => {
    const { is, text } = await mergedByLine(root, {
      ours: textSchema.parse(ours),
      base: textSchema.parse(base),
      theirs: textSchema.parse(theirs),
    });
    return { is, text: fileTextSchema.parse(text) };
  },
  add: (file) => settled(root, filePathSchema.parse(file)),
});
