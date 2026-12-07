import { lineBreak, message, value } from "@optique/core/message";
import { join } from "node:path";
import { told } from "../cli/told.ts";
import { type Context, type FilePath, filePathSchema } from "../adapters/ports.ts";
import { findRoot } from "./repoRoot.ts";
import type { SliceView } from "./sliceView.ts";

/**
 * The git commands again, for each slice `slices` found started with its branch not made, or made
 * with nothing on it (Design §3: "with the commands again"): asked of `Code` as `slice start`
 * asked, from what's recorded. `slice start` wrote the plan into the working copy (slice-002a1's
 * plan, Design 5); when it isn't there now, that's said first, as `git add` needs it, and only its
 * hash is recorded.
 */
export const printStartsAgain = async (
  ctx: Context,
  from: FilePath,
  views: readonly SliceView[],
): Promise<void> => {
  const root = await findRoot(ctx, from);
  if (root === null) {
    return;
  }
  for (const view of views) {
    const kind = view.branch?.kind;
    if (view.started !== null && (kind === "not-made" || kind === "no-commit")) {
      const { branch, onto, plan } = view.started;
      const ontoCommit = await ctx.code.whereWorkStarts(root, onto);
      if (ontoCommit === null) {
        throw new Error(`slices: no branch ${onto}, which ${view.slice} starts on`);
      }
      if (!(await ctx.files.exists(filePathSchema.parse(join(root, plan))))) {
        const missing = message`${value(view.slice)}'s plan isn't at ${value(plan)} in the working copy${lineBreak()}git add needs it there`;
        ctx.print(told(ctx.say, missing, { lead: "dalbo: ", base: "", within: "trouble" }));
      }
      await ctx.code.startSlice(root, {
        slice: view.slice,
        branch,
        onto: ontoCommit,
        planPath: plan,
      });
    }
  }
};
