import { lineBreak, message, value } from "@optique/core/message";
import { shownWords } from "dalbo-brands";
import { join, resolve } from "node:path";
import { type Context } from "../adapters/ports.ts";
import {
  type FilePath,
  filePathSchema,
  fileTextSchema,
  type BranchName,
  type Commit,
  type PlanPath,
  type PlanSource,
  type SliceId,
  type Blob,
} from "dalbo-facts";
import { type Again, sourceOf } from "./sliceStartChecks.ts";
import {
  type PlanText,
  planTextSchema,
  readPlan,
  type ShortName,
  shortFromTitle,
} from "./planFile.ts";
import { type CommandError, type CommandResult, failed, succeeded } from "./result.ts";
import type { StartAsked } from "./sliceStart.ts";
import { optionNamed } from "../catalog/said.ts";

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
/**
 * The template's note on how to use it, to the blank line after: left out of a plan dalbo drafts,
 * which is used already (slice-002a1's plan, Design 20; devalbo, at validation: "Drop how-to, fill
 * date"), as `<date>` is filled with the day it's drafted.
 */
const HOW_TO = /^How to use this template:[\s\S]*?\r?\n\r?\n/mu;

const draftOf = async (
  ctx: Context,
  { root, from }: { readonly root: FilePath; readonly from: FilePath },
  template: { readonly file: FilePath; readonly text: PlanText },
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
          source: sourceOf(root, template.file),
        });
  }
  const file = filePathSchema.parse(resolve(from, planFrom));
  if (!(await ctx.files.exists(file))) {
    return failed(
      "PLAN_INVALID",
      message`no plan at ${value(file)}${lineBreak()}give ${optionNamed("plan-from")} a plan's file, or ${optionNamed("title")} for dalbo to draft one`,
    );
  }
  return succeeded({
    text: planTextSchema.parse(await ctx.files.readText(file)),
    source: sourceOf(root, file),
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
  const draft = await draftOf(ctx, { root, from }, template, asked);
  if (!draft.success) {
    return draft;
  }
  const read = readPlan(template.text, draft.data.text);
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
 * and git asked for the branch, switched to when it's made already.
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
    readonly ontoCommit: Commit;
    readonly again: Again | null;
  },
): Promise<CommandResult<null>> => {
  const plan =
    prepared.again?.planKept === true
      ? succeeded(null)
      : await writePlan(ctx, root, slice, prepared);
  if (!plan.success) {
    return plan;
  }
  await ctx.code.startSlice(root, {
    slice,
    branch: prepared.branch,
    onto: prepared.ontoCommit,
    plan: { path: prepared.plan, blob: prepared.planBlob },
    made: prepared.again?.made ?? false,
  });
  return succeeded(null);
};

/**
 * A start whose facts were written in part, Evolu holding them and SQLite not (its COMMIT failing
 * after Evolu stored: slice-003a1, the pair's one gap): the refusal, then
 * that its plan isn't written nor git's commands printed, and that once the facts are copied the
 * same start run again does both (`againOf`; devalbo at slice-003a1's docs review: "yes, have vk7
 * fix the partStarted advice first"), and the plan's text on stdout, as `PLAN_WRITE_FAILED` gives
 * it (cl-rp1's finding 3 on slice-002a).
 */
export const partStarted = <T>(
  slice: SliceId,
  made: { readonly plan: PlanPath; readonly text: PlanText },
  error: CommandError,
): CommandResult<T> =>
  failed(
    error.code,
    [
      ...error.message,
      ...message`${lineBreak()}${value(slice)}'s plan isn't written to ${value(made.plan)}, nor git's commands printed: once they're copied, run this slice start again, which writes it and gives them (its text is on stdout, this on stderr)`,
    ],
    shownWords(made.text),
  );
