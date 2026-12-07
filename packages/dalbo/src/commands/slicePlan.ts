import { join, resolve } from "node:path";
import { shownWords } from "dalbo-brands";
import { type Context, type FilePath, filePathSchema } from "../adapters/ports.ts";
import { type PlanSource, planSourceSchema } from "../facts/sliceSchema.ts";
import {
  type PlanText,
  planTextSchema,
  readPlan,
  type ShortName,
  shortFromTitle,
} from "./planFile.ts";
import { type CommandResult, failed, succeeded } from "./result.ts";
import type { StartAsked } from "./sliceStart.ts";

/**
 * The plan `slice start` starts a slice with: the file `--plan-from` names, or one drafted from the
 * template with `--title` (slice-002a1's plan, Design 7; devalbo, 2026-12-06: "OK for --title to
 * draft the plan"), read against the template, with its short name.
 */

/** Where plans are kept in the repo, and the template they're written from. */
export const PLANS = "docs/dalbo/plans";
const TEMPLATE = join(PLANS, "TEMPLATE.md");

/** The template's title line, as it is before a title is given. */
const UNTITLED = "# slice-NNN: <title>";

/** A plan for `slice start`: its text, its short name, and where it came from. */
export interface SlicePlan {
  readonly text: PlanText;
  readonly short: ShortName;
  readonly source: PlanSource;
}

/** The plan's text and where it came from: the file given, or the template with the title. */
const draftOf = async (
  ctx: Context,
  from: FilePath,
  template: { readonly file: FilePath; readonly text: PlanText },
  asked: StartAsked,
): Promise<CommandResult<{ readonly text: PlanText; readonly source: PlanSource }>> => {
  const { planFrom, title } = asked;
  if (title !== null && planFrom === null) {
    return /[\r\n]/u.test(title)
      ? failed("PLAN_INVALID", shownWords("a plan's title is one line"))
      : succeeded({
          text: planTextSchema.parse(
            template.text.replace(UNTITLED, () => `# slice-NNN: ${title}`),
          ),
          source: planSourceSchema.parse(template.file),
        });
  }
  if (planFrom === null || title !== null) {
    return failed(
      "PLAN_INVALID",
      shownWords("give --plan-from <file> or --title <title>: one of the two"),
    );
  }
  const file = filePathSchema.parse(resolve(from, planFrom));
  if (!(await ctx.files.exists(file))) {
    return failed("PLAN_INVALID", shownWords(`no plan at ${file}`));
  }
  return succeeded({
    text: planTextSchema.parse(await ctx.files.readText(file)),
    source: planSourceSchema.parse(file),
  });
};

/** The plan, read against the template, naming this slice or none yet, and its short name. */
export const planFor = async (
  ctx: Context,
  root: FilePath,
  from: FilePath,
  asked: StartAsked,
): Promise<CommandResult<SlicePlan>> => {
  const file = filePathSchema.parse(join(root, TEMPLATE));
  const template = { file, text: planTextSchema.parse(await ctx.files.readText(file)) };
  const draft = await draftOf(ctx, from, template, asked);
  if (!draft.success) {
    return draft;
  }
  const read = readPlan(template.text, draft.data.text);
  if (!read.success) {
    return read;
  }
  const { slice, short, title } = read.data;
  if (slice !== null && slice !== asked.slice) {
    return failed("PLAN_INVALID", shownWords(`the plan names ${slice}, not ${asked.slice}`));
  }
  if (short !== null && asked.short !== null && short !== asked.short) {
    return failed(
      "PLAN_INVALID",
      shownWords(`the plan's short name is ${short}, not --short ${asked.short}`),
    );
  }
  const chosen = asked.short ?? short ?? shortFromTitle(title);
  return chosen === null
    ? failed("PLAN_INVALID", shownWords("the plan's title gives no short name: give --short"))
    : succeeded({ ...draft.data, short: chosen });
};
