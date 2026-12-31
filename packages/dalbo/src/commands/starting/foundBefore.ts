import { commandLine, lineBreak, message, value } from "@optique/core/message";
import { type ShownWords, shownWords } from "dalbo-brands";
import { join } from "node:path";
import {
  type BranchName,
  type Commit,
  type FilePath,
  filePathSchema,
  type SliceId,
} from "dalbo-facts";
import type { StepsRunning } from "#src/commands/starting/runSteps.ts";
import type { AddedFile, Context } from "#src/adapters/ports.ts";
import { optionNamed } from "#src/catalog/said.ts";
import { shellQuoted } from "#src/cli/words.ts";
import { type CommandResult, failed, succeeded } from "#src/commands/result.ts";
import { branchTaken, planTaken } from "#src/commands/sliceStartChecks.ts";
import { type BranchHas, EVERYWHERE, type Worktree } from "dalbo-version-control";

/**
 * What's there already of a start by `--in`, looked at before anything is made (slice-044, Design 6): each thing isn't
 * there, is this start's own from an earlier try, or is another's, which is refused. Nothing here changes anything.
 */

/** The start that's looking, and where. */
export interface Looking {
  readonly root: FilePath;
  readonly slice: SliceId;
  readonly folder: FilePath;
  /** What the folder is locked with while it's being started. */
  readonly mark: ShownWords;
  readonly branch: BranchName;
  readonly onto: BranchName;
  readonly ontoCommit: Commit;
  readonly plan: AddedFile | null;
}

/** What an earlier try had done, the commit the start is from, and whether its branch is made. */
export interface Found extends Pick<StepsRunning, "already" | "from"> {
  readonly made: boolean;
}

/** The start's own branch as it stands: where it's from, and whether the plan's commit is on it. */
interface OwnBranch {
  readonly from: Commit;
  readonly committed: boolean;
}

const branchOwn = ({ branch, plan }: Looking, has: BranchHas): CommandResult<OwnBranch | null> => {
  if (has.is === "not-there") return succeeded(null);
  if (has.is === "nothing") return succeeded({ from: has.from, committed: false });
  if (has.is === "more" || plan === null) return branchTaken(branch);
  const [file, ...others] = has.files;
  if (file?.path !== plan.path || others.length > 0) return branchTaken(branch);
  return file.blob === plan.blob
    ? succeeded({ from: has.from, committed: true })
    : failed(
        "BRANCH_EXISTS",
        message`branch ${value(branch)} has an earlier version of this plan, committed${lineBreak()}start with that version, or take the branch away first`,
      );
};

const folderTaken = <T>(folder: FilePath, why: ShownWords): CommandResult<T> =>
  failed(
    "FOLDER_TAKEN",
    message`${value(folder)} ${why}${lineBreak()}give another folder: nothing in this one was changed`,
  );

/** A folder git still has and the disk doesn't: what clears it, its lock first where a start left it. */
const folderGone = <T>({ folder, mark }: Looking, tree: Worktree): CommandResult<T> => {
  const pasted = shellQuoted(folder);
  const remove = commandLine(`git worktree remove ${pasted}`);
  if (tree.mark === null) {
    return failed(
      "FOLDER_TAKEN",
      message`${value(folder)} is gone, and git still has it${lineBreak()}clear it, then run this again: ${remove}`,
    );
  }
  return tree.mark === mark
    ? failed(
        "FOLDER_TAKEN",
        message`${value(folder)} is gone, and git still has it, with this start's mark${lineBreak()}clear it, then run this again: ${commandLine(`git worktree unlock ${pasted}`)}${lineBreak()}then: ${remove}`,
      )
    : folderTaken(folder, shownWords(`is gone, and git keeps it, locked: ${tree.mark}`));
};

/** Whether a folder on no branch yet is as this start's first step left it: its mark, a commit on the line, and no more than the plan. */
const asLeft = async (ctx: Context, looking: Looking, { mark, head }: Worktree) => {
  if (mark !== looking.mark || head === null) return false;
  const isOnLine = await ctx.history.beenAt(looking.root, looking.onto, head);
  if (!isOnLine) return false;
  const plan = looking.plan === null ? null : filePathSchema.parse(looking.plan.path);
  const changed = await ctx.workingFolder.changed(looking.folder, EVERYWHERE);
  return changed.every((file) => file === plan);
};

/** The start's own folder, or null where there's none yet. */
const folderOwn = async (
  ctx: Context,
  looking: Looking,
  trees: readonly Worktree[],
  own: OwnBranch | null,
): Promise<CommandResult<Worktree | null>> => {
  const { folder, branch } = looking;
  const tree = trees.find((each) => each.folder === folder);
  const there = await ctx.files.exists(folder);
  if (tree === undefined) {
    return there
      ? folderTaken(folder, shownWords("is there, and isn't one of this repo's worktrees"))
      : succeeded(null);
  }
  if (tree.main) return folderTaken(folder, shownWords("is the main checkout"));
  if (!there) return folderGone(looking, tree);
  if (tree.branch === branch) return succeeded(tree);
  const isLeft = await (tree.branch === null && own === null && asLeft(ctx, looking, tree));
  return isLeft
    ? succeeded(tree)
    : folderTaken(folder, shownWords("is there, and isn't this start's"));
};

/** What's found of the start so far: the commit it's from, its folder where it's made, and whether its plan's committed. */
interface SoFar extends Pick<Found, "from"> {
  readonly tree: Worktree | null;
  readonly committed: boolean;
}

const soFarOf = (tree: Worktree | null, own: OwnBranch | null, { ontoCommit }: Looking): SoFar => ({
  from: own?.from ?? tree?.head ?? ontoCommit,
  tree,
  committed: own?.committed === true,
});

/** The plan's steps done: all three by its commit, or its file alone; refused where the file there is another's, a folder not made yet looked at in the commit it's to be made from. */
const planDone = async (
  ctx: Context,
  { root, folder, plan, slice, onto }: Looking,
  { from, tree, committed }: SoFar,
): Promise<CommandResult<Found["already"]>> => {
  if (committed) return succeeded(["write-plan", "add-plan", "commit-plan"]);
  if (plan === null) return succeeded([]);
  if (tree === null) {
    const there = await ctx.history.filesAt(root, from, filePathSchema.parse(plan.path));
    return there.length === 0
      ? succeeded([])
      : failed(
          "PLAN_EXISTS",
          message`${value(plan.path)} is on ${value(onto)} already, where ${value(slice)}'s plan goes${lineBreak()}give ${optionNamed("short")} for another branch and plan`,
        );
  }
  const file = filePathSchema.parse(join(folder, plan.path));
  const exists = await ctx.files.exists(file);
  if (!exists) return succeeded([]);
  const text = await ctx.files.readText(file);
  const blob = await ctx.depths.hashOf(root, text);
  return blob === plan.blob ? succeeded(["write-plan"]) : planTaken(plan.path, slice);
};

/** What the start's own folder says is done: made, on the branch or not yet, and its mark off or still on. */
const folderDone = (looking: Looking, tree: Worktree): Found["already"] => {
  const branched: Found["already"] = tree.branch === null ? [] : ["branch"];
  const unmarked: Found["already"] = tree.mark === looking.mark ? [] : ["unmark-folder"];
  return ["folder", ...branched, ...unmarked];
};

/** What's there of this start already; or the refusal of the first thing that's another's. */
export const foundBefore = async (
  ctx: Context,
  looking: Looking,
): Promise<CommandResult<Found>> => {
  const { root, folder, branch, onto } = looking;
  const { startLooks } = ctx;
  const branchHas = await startLooks.branchHas(root, branch, onto);
  const own = branchOwn(looking, branchHas);
  if (!own.success) return own;
  const trees = await startLooks.worktrees(root);
  const elsewhere = trees.find((each) => each.branch === branch && each.folder !== folder);
  if (elsewhere !== undefined) {
    return failed(
      "BRANCH_EXISTS",
      message`branch ${value(branch)} is this start's, and it's checked out in ${value(elsewhere.folder)}${lineBreak()}go on there, or give that folder`,
    );
  }
  const tree = await folderOwn(ctx, looking, trees, own.data);
  if (!tree.success) return tree;
  const soFar = soFarOf(tree.data, own.data, looking);
  const plan = await planDone(ctx, looking, soFar);
  if (!plan.success) return plan;
  return succeeded({
    already: [...(tree.data === null ? [] : folderDone(looking, tree.data)), ...plan.data],
    from: soFar.from,
    made: own.data !== null,
  });
};
