import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Inferred } from "dalbo-brands";
import type { FolderPath, RepoPath } from "dalbo-limits";
import { codeLineSchema } from "#src/codemod.contract.ts";
import type { mentionSchema } from "#src/moving.contract.ts";
import type { Text } from "#src/sweeps/code.ts";

/** Where a file that isn't code we read says an old name or an old path (slice-064b, Designs 2 and 10). */

type Mention = Inferred<typeof mentionSchema>;

/** What was, and isn't changed: the archive, and the records. */
const PASSED_BY = ["archive/", "docs/dalbo/system-of-record/", "docs/dalbo/plans/"];

const TEXT: Mention["in"] = "text";

const isPassedBy = (file: RepoPath) => PASSED_BY.some((folder) => file.startsWith(folder));

/** What's in it, or none: git may have a file that's gone from the disk, or a folder that's another repo's. */
const textOf = async (root: FolderPath, file: RepoPath): Promise<Text> => {
  try {
    return await readFile(join(root, file), "utf8");
  } catch {
    return "";
  }
};

const mentionsIn = async (
  root: FolderPath,
  file: RepoPath,
  says: (line: Text) => boolean,
): Promise<readonly Mention[]> => {
  const text = await textOf(root, file);
  if (text.includes("\0") || !says(text)) return [];
  return text
    .split("\n")
    .flatMap((line, at) =>
      says(line) ? [{ file, line: codeLineSchema.parse(at + 1), in: TEXT }] : [],
    );
};

/** A line each, of `files` in their order. */
export const inText = async (
  root: FolderPath,
  files: readonly RepoPath[],
  says: (line: Text) => boolean,
): Promise<readonly Mention[]> => {
  const looked = files.filter((file) => !isPassedBy(file));
  const found = await Promise.all(looked.map((file) => mentionsIn(root, file, says)));
  return found.flat();
};
