import type { Context } from "../adapters/ports.ts";
import { type CommandResult, failed, succeeded } from "./result.ts";
import { findRoot } from "./workspace.ts";

export const HOOKS_PATH = ".githooks";

export interface HooksInstalled {
  readonly path: string;
  /** False when git already pointed there, and nothing was written. */
  readonly changed: boolean;
}

/**
 * Points git at the repo's tracked hooks (`.githooks/`), so every clone and worktree runs the same
 * commit-msg check. dalbo installs its own hooks rather than depending on a hook manager. Every
 * `pnpm install` runs this (the root `prepare`), so it reads first and writes git's config only
 * when the setting differs.
 */
export const installHooks = async (
  ctx: Context,
  from: string,
): Promise<CommandResult<HooksInstalled>> => {
  const root = await findRoot(ctx, from);
  if (root === undefined) {
    return failed("ROOT_NOT_FOUND", `no pnpm-workspace.yaml at or above ${from}`);
  }
  if ((await ctx.git.hooksPath(root)) === HOOKS_PATH) {
    return succeeded({ path: HOOKS_PATH, changed: false });
  }
  await ctx.git.setHooksPath(root, HOOKS_PATH);
  return succeeded({ path: HOOKS_PATH, changed: true });
};
