import { commandLine, lineBreak, message, value } from "@optique/core/message";
import { join } from "node:path";
import { told } from "#src/cli/told.ts";
import { type Context } from "#src/adapters/ports.ts";
import { type FilePath, filePathSchema } from "dalbo-facts";
import { findRoot } from "#src/commands/repoRoot.ts";
import type { SliceView } from "#src/commands/sliceView.ts";
import { suggested } from "#src/catalog/said.ts";

/**
 * The git commands again, for each slice `slices` found started with its branch not made, or made
 * with nothing on it (Design §3: "with the commands again"): asked of `Code` as `slice start`
 * asked, from what's recorded; a branch made already is switched to, not made again. A branch to
 * start on that's gone is said, with what to do, and gets no commands. `slice start` wrote the plan into the working copy (slice-002a1's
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
    if (
      view.started !== null &&
      view.started.plan !== null &&
      (kind === "not-made" || kind === "no-commit")
    ) {
      const { branch, onto, plan } = view.started;
      const ontoCommit = await ctx.history.headOf(root, onto);
      if (ontoCommit === null) {
        // Said in words, as onto-missing is, not thrown (cl-rp1's finding 4 on slice-002a).
        const gone = message`${value(view.slice)}'s branch ${value(branch)} can't be made: there's no branch ${value(onto)} now, which it starts on${lineBreak()}bring ${value(onto)} back, then ${commandLine(suggested("slices", [], ""))} gives the git commands`;
        ctx.print(told(ctx.say, gone, { lead: "dalbo: ", base: "", within: "trouble" }));
        continue;
      }
      const exists = await ctx.files.exists(filePathSchema.parse(join(root, plan.path)));
      if (!exists) {
        const missing = message`${value(view.slice)}'s plan isn't at ${value(plan.path)} in the working copy${lineBreak()}git add needs it there`;
        ctx.print(told(ctx.say, missing, { lead: "dalbo: ", base: "", within: "trouble" }));
      }
      await ctx.branches.startSlice(root, {
        slice: view.slice,
        branch,
        onto: ontoCommit,
        plan,
        made: kind === "no-commit",
        into: null,
      });
    }
  }
};
