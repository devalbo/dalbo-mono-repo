import { defaultBranded, type Inferred } from "dalbo-brands";
import { type RepoPath, repoPathSchema } from "dalbo-limits";
import { z } from "zod";

/** Where a file in conflict was in each of a merge's versions, by what git found moved (slice-051, Design 5). */

/** What `git diff -M --diff-filter=R --name-status -z` prints. */
export const renamesPrintedSchema = defaultBranded("RenamesPrinted", z.string()).schema();

/** One move, as git prints it. */
const moveSchema = z.object({ from: repoPathSchema, to: repoPathSchema });

/** Where each moved file was, by where a side has it now. */
export type MovedFrom = ReadonlyMap<RepoPath, RepoPath>;

export const movedFrom = (printed: Inferred<typeof renamesPrintedSchema>): MovedFrom =>
  new Map(
    [...printed.matchAll(/R\d+\0(?<from>[^\0]+)\0(?<to>[^\0]+)\0/gu)].map(({ groups }) => {
      const { from, to } = moveSchema.parse(groups);
      return [to, from];
    }),
  );

/** The path in each version: the side that moved it has it where it's now, and the others where it was. */
export interface Places {
  readonly base: RepoPath;
  readonly ours: RepoPath;
  readonly theirs: RepoPath;
}

export const placesOf = (file: RepoPath, ours: MovedFrom, theirs: MovedFrom): Places => {
  const was = ours.get(file) ?? theirs.get(file) ?? file;
  return {
    base: was,
    ours: ours.has(file) ? file : was,
    theirs: theirs.has(file) ? file : was,
  };
};
