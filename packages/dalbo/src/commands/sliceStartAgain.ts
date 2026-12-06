import { join } from "node:path";
import { type Context, type FilePath, filePathSchema } from "../adapters/ports.ts";
import { findRoot } from "./repoRoot.ts";
import type { SliceView } from "./sliceView.ts";
import { storeFolderOf } from "./storeAccess.ts";

/** Where `Code` keeps a plan for the maintainer's commands to copy: the store folder's `starting/`. */
export const stagingOf = async (ctx: Context, root: FilePath): Promise<FilePath> =>
  filePathSchema.parse(join(await storeFolderOf(ctx, root), "starting"));

/**
 * The git commands again, for each slice `slices` found started with its branch not made, or made
 * with nothing on it (Design §3: "with the commands again"): asked of `Code` as `slice start`
 * asked, with the plan as it was kept for the maintainer then.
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
  const staging = await stagingOf(ctx, root);
  for (const view of views) {
    const kind = view.branch?.kind;
    if (view.started !== null && (kind === "not-made" || kind === "no-commit")) {
      const { branch, onto, plan } = view.started;
      const ontoCommit = await ctx.code.whereWorkStarts(root, onto);
      if (ontoCommit === null) {
        throw new Error(`slices: no branch ${onto}, which ${view.slice} starts on`);
      }
      await ctx.code.startSlice(root, {
        slice: view.slice,
        branch,
        onto: ontoCommit,
        planPath: plan,
        planText: await ctx.files.readText(filePathSchema.parse(join(staging, `${branch}.md`))),
        staging,
      });
    }
  }
};
