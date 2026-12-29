import { defaultBranded } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import { repoPathSchema } from "#src/report.ts";
import type { RepoPath } from "#src/report.ts";

/**
 * Git's list of files, split (slice-024, Design 10): asked with `-z`, so each name is whole and ends in
 * NUL. Without it git quotes a name outside ASCII (`café.txt` as `"caf\303\251.txt"`), and the file,
 * not found by that name, was never counted.
 */

/** What `git ls-files -z` prints. */
export const gitListSchema = defaultBranded("ListedByGit", z.string()).schema();
export type GitList = Inferred<typeof gitListSchema>;

/** The paths in the list, each once: a file in conflict is listed for each side. */
export const pathsIn = (list: GitList): readonly RepoPath[] =>
  [...new Set(list.split("\0"))]
    .filter((path) => path !== "")
    .map((path) => repoPathSchema.parse(path));
