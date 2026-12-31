import { lineBreak, message, value } from "@optique/core/message";
import { shownWords } from "dalbo-brands";
import { join, resolve } from "node:path";
import { type Context } from "#src/adapters/ports.ts";
import {
  type FilePath,
  filePathSchema,
  type FileText,
  fileTextSchema,
  type BranchName,
  type Commit,
  type PlanPath,
  type PlanSource,
  planSourceSchema,
  type SliceId,
  type Blob,
} from "dalbo-facts";
import { type Again, sourceOf } from "./sliceStartChecks.ts";
import { readPlan } from "#src/commands/planning/planFile.ts";
import { type ShortName, shortFromTitle } from "#src/commands/planning/planLines.ts";
import {
  type PlanTemplate,
  type PlanText,
  planTextSchema,
} from "#src/commands/planning/planText.ts";
import { type CommandError, type CommandResult, failed, succeeded } from "./result.ts";
import type { StartAsked } from "./sliceStart.ts";
import { optionNamed } from "#src/catalog/said.ts";
import { startedFrom } from "#src/commands/starting/startedFrom.ts";
import { PLAN_TEMPLATE_FILE } from "#src/workspace/shippedFiles.ts";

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
const templateIn = async (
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

/** The plan's text and where it came from: the file given, or the template with the title. */
/**
 * The template's note on how to use it, to the blank line after: left out of a plan dalbo drafts,
 * which is used already (slice-002a1's plan, Design 20; devalbo, at validation: "Drop how-to, fill
 * date"), as `<date>` is filled with the day it's drafted.
 */
const HOW_TO = /^How to use this template:[\s\S]*?\r?\n\r?\n/mu;

const draftOf = async (
  ctx: Context,
  { folder, from }: StartPlace,
  template: PlanTemplate,
  asked: StartAsked,
): Promise<CommandResult<{ readonly text: PlanText; readonly source: PlanSource }>> => {
  const { planFrom, title } = asked;
  if (planFrom === null) {
    return /[\r\n]/u.test(title)
      ? failed(
          "PLAN_INVALID",
          message`a plan's title is one line${lineBreak()}give ${optionNamed("title")} a title with no line breaks`,
        )
      : succeeded({
          text: planTextSchema.parse(
            template.text
              .replace(UNTITLED, () => `# slice-NNN: ${title}`)
              .replace(HOW_TO, "")
              .replaceAll("<date>", new Date(ctx.now()).toISOString().slice(0, 10)),
          ),
          source: template.source,
        });
  }
  const file = filePathSchema.parse(resolve(from, planFrom));
  const exists = await ctx.files.exists(file);
  if (!exists) {
    return failed(
      "PLAN_INVALID",
      message`no plan at ${value(file)}${lineBreak()}give ${optionNamed("plan-from")} a plan's file, or ${optionNamed("title")} for dalbo to draft one`,
    );
  }
  const text = await ctx.files.readText(file);
  return succeeded({
    text: planTextSchema.parse(text),
    source: sourceOf(folder, file),
  });
};

/** The plan, read against the template, naming this slice or none yet, and its short name. */
export const planFor = async (
  ctx: Context,
  place: StartPlace,
  asked: StartAsked,
): Promise<CommandResult<SlicePlan>> => {
  const template = await templateIn(ctx, place);
  const draft = await draftOf(ctx, place, template, asked);
  if (!draft.success) {
    return draft;
  }
  const read = readPlan(template, draft.data.text);
  if (!read.success) {
    return read;
  }
  const { slice, short, title } = read.data;
  if (slice !== null && slice !== asked.slice) {
    return failed(
      "PLAN_INVALID",
      message`the plan names ${value(slice)}, not ${value(asked.slice)}${lineBreak()}start ${value(slice)} with it, or leave its id ${value("slice-NNN")}`,
    );
  }
  if (short !== null && asked.short !== null && short !== asked.short) {
    return failed(
      "PLAN_INVALID",
      message`the plan's short name is ${value(short)}, not ${optionNamed("short")} ${value(asked.short)}${lineBreak()}leave out ${optionNamed("short")}, or leave the plan's short name ${value("<short>")}`,
    );
  }
  const chosen = asked.short ?? short ?? shortFromTitle(title);
  return chosen === null
    ? failed(
        "PLAN_INVALID",
        message`the plan's title gives no short name${lineBreak()}give ${optionNamed("short")}`,
      )
    : succeeded({ ...draft.data, short: chosen });
};

/**
 * The plan written into the working copy, after the facts; or, when it can't be, its text printed,
 * as it's kept nowhere else, and refused as `PLAN_WRITE_FAILED`, saying what to do.
 */
export const writePlan = async (
  ctx: Context,
  root: FilePath,
  slice: SliceId,
  prepared: { readonly plan: PlanPath; readonly text: PlanText },
): Promise<CommandResult<null>> => {
  try {
    await ctx.files.writeText(
      filePathSchema.parse(join(root, prepared.plan)),
      fileTextSchema.parse(prepared.text),
    );
    return succeeded(null);
  } catch (error) {
    return failed(
      "PLAN_WRITE_FAILED",
      message`${value(slice)} is started, but its plan couldn't be written to ${value(prepared.plan)}: ${String(error)}${lineBreak()}its text is on stdout (this on stderr): make ${value(PLANS)} writable, then run this slice start again, which writes it and gives the git commands`,
      shownWords(prepared.text),
    );
  }
};

/**
 * After the facts: the plan written into the working copy, unless a start run again found it there,
 * and git asked for the branch, switched to when it's made already. Gives the commit the branch is from.
 */
export const finishStart = async (
  ctx: Context,
  root: FilePath,
  slice: SliceId,
  prepared: {
    readonly plan: PlanPath;
    readonly planBlob: Blob;
    readonly text: PlanText;
    readonly branch: BranchName;
    readonly onto: BranchName;
    readonly ontoCommit: Commit;
    readonly again: Again | null;
  },
): Promise<CommandResult<Commit>> => {
  const plan =
    prepared.again?.planKept === true
      ? succeeded(null)
      : await writePlan(ctx, root, slice, prepared);
  if (!plan.success) {
    return plan;
  }
  await ctx.branches.startSlice(root, {
    slice,
    branch: prepared.branch,
    onto: prepared.ontoCommit,
    plan: { path: prepared.plan, blob: prepared.planBlob },
    made: prepared.again?.made ?? false,
    into: null,
  });
  const started = await startedFrom(ctx, root, prepared);
  return succeeded(started);
};

/**
 * A start whose facts some store holds and SQLite doesn't yet (its COMMIT failing after the others stored): the refusal, then
 * that its plan isn't written nor git's commands printed, and that the same start run again does both (`againOf`; devalbo at
 * slice-003a1's docs review: "yes, have vk7 fix the partStarted advice first"), its facts finished first by their note
 * (slice-062g), and the plan's text on stdout, as `PLAN_WRITE_FAILED` gives it (cl-rp1's finding 3 on slice-002a).
 */
export const partStarted = <T>(
  slice: SliceId,
  made: { readonly plan: PlanPath; readonly text: PlanText },
  error: CommandError,
): CommandResult<T> => ({
  success: false,
  error: {
    ...error,
    message: [
      ...error.message,
      ...message`${lineBreak()}${value(slice)}'s plan isn't written to ${value(made.plan)}, nor git's commands printed: run this slice start again all the same, which adds nothing twice, writes it and gives them (its text is on stdout, this on stderr)`,
    ],
    output: shownWords(made.text),
  },
});
