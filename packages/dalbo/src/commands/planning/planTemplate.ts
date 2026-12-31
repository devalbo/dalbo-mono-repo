import { join } from "node:path";
import {
  type Commit,
  type FilePath,
  filePathSchema,
  type FileText,
  planSourceSchema,
} from "dalbo-facts";
import type { Context } from "#src/adapters/ports.ts";
import { type PlanTemplate, planTextSchema } from "#src/commands/planning/planText.ts";

/** The template a slice's plan is written from: the repo's own, or the one dalbo ships (slice-078). */

/** Where plans are kept in the repo, and the template they're written from. */
export const PLANS = "docs/dalbo/plans";
const TEMPLATE = join(PLANS, "TEMPLATE.md");

/** The one dalbo ships, in `packages/dalbo`: read where a repo has none of its own. */
const PLAN_TEMPLATE_FILE = "defaults/plan-template.md";

/** Where a start is made. */
export interface StartPlace {
  /** The checkout it's run in. */
  readonly root: FilePath;
  /** The folder a plan's file given is named from. */
  readonly from: FilePath;
  /** The folder its branch is made in, which its plan's source is told from: `root`, or `--in`'s. */
  readonly folder: FilePath;
  /** The commit `folder` is to be made at, whose template the plan's read against; null, it's there, and has its own. */
  readonly at: Commit | null;
}

/** The template dalbo ships, for a repo with none of its own (slice-078): no file of theirs, so a plan's recorded as from dalbo's. */
const shippedTemplate = async ({ files, env }: Context): Promise<PlanTemplate> => {
  const at = filePathSchema.parse(join(env.dalboFolder, PLAN_TEMPLATE_FILE));
  const text = await files.readText(at);
  return {
    text: planTextSchema.parse(text),
    at,
    source: planSourceSchema.parse(`dalbo's ${PLAN_TEMPLATE_FILE}`),
  };
};

/** The repo's own, by its text. */
const ownTemplate = (text: FileText): PlanTemplate => ({
  text: planTextSchema.parse(text),
  at: filePathSchema.parse(TEMPLATE),
  source: planSourceSchema.parse(TEMPLATE),
});

/** The repo's own template, in the folder the start is made in or the commit it will be at; the shipped one where there's none. */
export const templateIn = async (
  ctx: Context,
  { root, folder, at }: StartPlace,
): Promise<PlanTemplate> => {
  if (at === null) {
    const own = filePathSchema.parse(join(folder, TEMPLATE));
    const isThere = await ctx.files.exists(own);
    if (!isThere) return shippedTemplate(ctx);
    const text = await ctx.files.readText(own);
    return ownTemplate(text);
  }
  const [file] = await ctx.history.filesAt(root, at, filePathSchema.parse(TEMPLATE));
  return file === undefined ? shippedTemplate(ctx) : ownTemplate(file.text);
};
