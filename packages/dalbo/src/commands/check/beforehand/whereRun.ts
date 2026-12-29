import { type FilePath, worktreeNameSchema } from "dalbo-facts";
import { EVERYWHERE, type WorkingFolder } from "dalbo-version-control";
import type { ToolArg } from "#src/adapters/ports.ts";
import {
  startedCommandSchema,
  typedInFolderSchema,
} from "#src/commands/check/dalboCheck.contract.ts";
import type { RunStart } from "#src/commands/check/running/recorded.ts";

/**
 * Where a run of checks was, as its log has it (slice-003a4, Design 3): each path from its worktree's root, since a line will be a row in git and a person's own
 * folders don't go there; and what the worktree was as it began.
 */

export const worktreeNameOf = (root: FilePath): RunStart["worktreeName"] =>
  worktreeNameSchema.parse(root.slice(root.lastIndexOf("/") + 1));

/** The folder it was typed in, from the root; the root for one outside it, as `pnpm --dir` leaves it. */
export const typedInFolderOf = (root: FilePath, typedIn: FilePath): RunStart["typedInFolder"] =>
  typedInFolderSchema.parse(typedIn.startsWith(`${root}/`) ? typedIn.slice(root.length + 1) : ".");

/** Each word that was started, a path under the root from there. */
export const startedCommandOf = (
  root: FilePath,
  words: readonly ToolArg[],
): RunStart["startedCommand"] =>
  startedCommandSchema.parse(
    words.map((word) => (word.startsWith(`${root}/`) ? word.slice(root.length + 1) : word)),
  );

/** What's asked of the folder for it. */
export type AsksTree = Pick<WorkingFolder, "at" | "changed">;

export type TreeSeen = Pick<RunStart, "commit" | "filesUncommitted">;

/** The commit that's checked out, and whether a file isn't in it: one that's new, and isn't ignored, isn't. */
export const treeSeen = async (folder: AsksTree, root: FilePath): Promise<TreeSeen> => {
  const [commit, changed] = await Promise.all([folder.at(root), folder.changed(root, EVERYWHERE)]);
  return { commit, filesUncommitted: changed.length > 0 };
};

/** Whether the commit or a file moved. Where a file wasn't committed as it began, another change to it isn't seen: such a run is no commit's pass as it is. */
export const hasMoved = (began: TreeSeen, ended: TreeSeen): TreeSeen["filesUncommitted"] =>
  began.commit !== ended.commit || began.filesUncommitted !== ended.filesUncommitted;
