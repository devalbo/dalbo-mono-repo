import { MAIN } from "#src/commands/sliceStart.ts";
import type { Commit, FilePath } from "dalbo-facts";
import type { ConflictRow, ConflictsOf, SliceToTry } from "./conflicts.contract.ts";
import type { TriedMerges } from "dalbo-version-control";

/**
 * Which slices' branches conflict with `main` (slice-048, Designs 2 and 9): data, for whatever asks. Each branch is tried
 * by itself, on `main`'s commit as it was read once, first.
 */

const rowOf = async (
  merges: TriedMerges,
  cwd: FilePath,
  main: Commit,
  { slice, branch }: SliceToTry,
): Promise<ConflictRow> => {
  if (branch === null) return { is: "no-start-kept", slice };
  const head = await merges.headOf(cwd, branch);
  if (head === null) return { is: "no-branch-here", slice, branch };
  return { is: "tried", slice, head, conflicts: [...(await merges.between(cwd, main, head))] };
};

export const conflictsOf: ConflictsOf = async (merges, cwd, slices) => {
  const main = await merges.headOf(cwd, MAIN);
  if (main === null) throw new Error(`there's no branch ${MAIN} here to try them on`);
  return {
    main,
    rows: await Promise.all(slices.map((each) => rowOf(merges, cwd, main, each))),
  };
};
