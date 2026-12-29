import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import type { FiledRow } from "#src/reading/filedList.ts";
import { placeInFileSchema } from "#src/reading/ruleOutput.ts";
import { type CheckReport, type RepoPath, repoPathSchema } from "#src/report.ts";

/** starts-git's contract, as types (slice-066, Design 8): what leads to git outside its own package, and where it's let by. */

/** What was found: git's name; the name as a key; a name of git's own files; a shell; git's package; and that package given on. */
export const gitUseSchema = z.strictObject({
  file: repoPathSchema,
  line: placeInFileSchema,
  column: placeInFileSchema,
  is: z.enum(["name", "key", "files", "any-program", "package", "given-on"]),
});
export type GitUse = Inferred<typeof gitUseSchema>;

/** The files that put the interface and git together: each may import git's package, and never give it on. */
export const PUTS_TOGETHER: readonly RepoPath[] = [
  "packages/dalbo/src/adapters/git/git.ts",
  "packages/dalbo/src/adapters/node.ts",
  "packages/codemods/bin/versions.ts",
  "packages/limits/bin/versions.ts",
  "packages/lint/bin/versions.ts",
  "packages/vitest-preset/bin/versions.ts",
].map((file) => repoPathSchema.parse(file));

/** The findings against the list; `held` is every file that was looked at. */
export type StartsGitReport = (
  found: readonly GitUse[],
  held: readonly RepoPath[],
  list: readonly FiledRow[],
) => CheckReport;
