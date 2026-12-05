import { dirname, join, resolve } from "node:path";
import type { Context } from "../../adapters/ports.ts";
import { type CommandResult, failed, succeeded } from "../result.ts";
import { CANDIDATE_REF } from "./record.ts";

/** The merge worktree: where a candidate is prepared, installed and checked (steps 3 to 5). */

/** The merge worktree's folder: `--worktree`, or beside main's folder. */
export const worktreeOf = async (
  ctx: Context,
  cwd: string,
  requested: string | undefined,
): Promise<{ readonly folder: string; readonly common: string }> => {
  const common = await ctx.git.commonDir(cwd);
  if (common === undefined) {
    throw new Error(`dalbo candidate: ${cwd} is not in a git repo`);
  }
  const folder = requested === undefined ? `${dirname(common)}-merge` : resolve(cwd, requested);
  return { folder, common };
};

/** Step 3: the merge worktree, made the first time, else switched to the merge if it's usable. */
export const mergeWorktree = async (
  ctx: Context,
  cwd: string,
  where: { readonly folder: string; readonly common: string },
  merge: string,
): Promise<CommandResult<string>> => {
  const { folder, common } = where;
  if (!(await ctx.files.exists(folder))) {
    await ctx.git.addWorktree(cwd, folder, merge);
    return succeeded(folder);
  }
  if ((await ctx.git.commonDir(folder)) !== common) {
    return failed("WORKTREE_UNUSABLE", `${folder} isn't a worktree of this repo`);
  }
  const branch = await ctx.git.currentBranch(folder);
  if (branch !== undefined) {
    return failed("WORKTREE_UNUSABLE", `${folder} has ${branch} out; a merge worktree is detached`);
  }
  if (!(await ctx.git.isClean(folder))) {
    return failed("WORKTREE_UNUSABLE", `${folder} has changes of its own`);
  }
  await ctx.git.checkoutDetached(folder, merge);
  return succeeded(folder);
};

/** Step 4: install, in the merge worktree. */
export const install = async (ctx: Context, folder: string): Promise<CommandResult<string>> => {
  ctx.print(`dalbo candidate: checking it in ${folder}`);
  return (await ctx.processes.stream("pnpm", ["install", "--frozen-lockfile"], folder)) === 0
    ? succeeded(folder)
    : failed("INSTALL_FAILED", `pnpm install failed in ${folder}`);
};

/** Step 5: every check, in the merge worktree; hands back how long the check took. */
export const checkIn = async (ctx: Context, folder: string): Promise<CommandResult<number>> => {
  const start = ctx.now();
  const dalbo = join(folder, "packages", "dalbo", "bin", "dalbo.ts");
  if ((await ctx.processes.stream("node", [dalbo, "all"], folder)) !== 0) {
    return failed(
      "CHECK_FAILED",
      `the candidate's check failed; it stays at ${CANDIDATE_REF}. Fix the branch and run dalbo candidate again`,
    );
  }
  return succeeded(Math.round(ctx.now() - start));
};
