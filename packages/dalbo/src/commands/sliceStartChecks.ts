import {
  commandLine,
  lineBreak,
  type Message,
  message,
  optionName,
  value,
} from "@optique/core/message";
import type { ShownWords } from "dalbo-brands";
import { join } from "node:path";
import { type Context, type FilePath, filePathSchema } from "../adapters/ports.ts";
import type { StoredOf } from "../facts/schema.ts";
import type { DalboFacts } from "../facts/schema.ts";
import type { Agent, BranchName, FactTime, PlanPath, SliceId } from "../facts/sliceSchema.ts";
import type { SliceStarted } from "../facts/v1/schemas.ts";
import { type CommandResult, failed, succeeded } from "./result.ts";
import { parentOf } from "./sliceIds.ts";
import { ENDED, type SliceFacts, stateOf } from "./sliceView.ts";

/**
 * A start run again (slice-003a1, Design 5; backlog item 56): what a held start, the first one
 * recorded for the slice, makes of a run of `slice start` that finds it. It's the run's own when
 * the same author gives the same branch, start, plan, hash and source; then what's missing is
 * finished, the facts remade with the held start's time so they're the same facts, and the plan
 * written unless it's there. Anything else, or a start with nothing missing, is `SLICE_STARTED`,
 * saying why (G2, at 3.2). Beside it, what else a start checks of what's there: a first start's
 * branch and plan file, and a parent ended.
 */

/**
 * A part started under a parent that's ended: said, not refused (slice-002a1's plan, Design 10;
 * devalbo, at cl-albo1's review of 002a: "why not warn now?").
 */
export const parentEnded = (
  facts: SliceFacts,
  slice: SliceId,
  asMe: ShownWords,
): Message | null => {
  const parent = parentOf(slice);
  if (parent === null) {
    return null;
  }
  const state = stateOf(facts, parent);
  if (state === null || !ENDED.includes(state)) {
    return null;
  }
  // A dropped parent can be taken up again (Design 15), with a whole command (Design 16); a
  // landed one is final.
  const todo =
    state === "dropped"
      ? message`started all the same; if its work isn't over: ${commandLine(`pnpm dalbo slice set ${parent} --state planned${asMe}`)}`
      : message`started all the same: its work has landed, and a landed slice stays so`;
  return message`${value(parent)}, which ${value(slice)} is part of, is ${value(state)}${lineBreak()}${todo}`;
};

/** A start as recorded: the held one. */
export type HeldStart = StoredOf<DalboFacts, "sliceStarted">;

/** What this run would record, to match against the held start. */
export type StartGiven = Omit<SliceStarted, "repo" | "slice" | "at">;

/** A matched re-run: when it was first written, and what of it is there already. */
export interface Again {
  /** The held start's time, so the facts remade are the held ones, by id. */
  readonly at: FactTime;
  /** Whether the start wrote `planned` too, the slice having no state before it. */
  readonly withPlanned: boolean;
  /** The plan file is at its path with the held hash: kept, not written. */
  readonly planKept: boolean;
  /** Its branch is made already: git's commands switch to it. */
  readonly made: boolean;
}

/** Each field that has to agree, by what a refusal calls it: the author first. */
const FIELDS = [
  ["branch", "branch"],
  ["onto", "branch to start on"],
  ["plan", "plan's path"],
  ["planBlob", "plan's hash"],
  ["from", "plan's source"],
] as const;

/** The refusal of a start run again, the first line as it always was, then why, then what to do. */
const startedAlready = <T>(held: HeldStart, why: Message): CommandResult<T> =>
  failed(
    "SLICE_STARTED",
    message`${value(held.slice)} started already, at ${value(held.at)}, with ${value(held.plan)} on ${value(held.branch)}${lineBreak()}${why}${lineBreak()}a slice starts once: ${commandLine("pnpm dalbo slices")} says how its branch stands`,
  );

/** The first of author and the fields that differs, held and given; or null, all agreeing. */
const differs = (held: HeldStart, me: Agent, given: StartGiven): Message | null => {
  if (held.author !== me) {
    return message`this run's author is ${value(me)}, not ${value(held.author ?? "none")}`;
  }
  const field = FIELDS.find(([key]) => held[key] !== given[key]);
  return field === undefined
    ? null
    : message`this run's ${field[1]} is ${value(given[field[0]])}, not ${value(held[field[0]])}`;
};

/** Whether the slice had no state before the held start, which then wrote `planned` too. */
const plannedWith = (facts: SliceFacts, held: HeldStart): boolean =>
  stateOf(
    { ...facts, sliceUpdate: facts.sliceUpdate.filter((each) => each.at < held.at) },
    held.slice,
  ) === null;

/** Whether `planned`, the held start's own, is held. */
const plannedHeld = (facts: SliceFacts, held: HeldStart): boolean =>
  facts.sliceUpdate.some(
    (each) => each.slice === held.slice && each.at === held.at && each.state === "planned",
  );

/**
 * The plan file at the held path: absent (null), the held start's own (true: its hash is the held
 * one), or someone else's (false).
 */
const planThere = async (
  ctx: Context,
  root: FilePath,
  held: HeldStart,
): Promise<boolean | null> => {
  const at = filePathSchema.parse(join(root, held.plan));
  if (!(await ctx.files.exists(at))) {
    return null;
  }
  return (await ctx.code.hashOf(root, await ctx.files.readText(at))) === held.planBlob;
};

/** A first start's own checks: its branch and its plan's path not taken. */
export const firstStart = async (
  ctx: Context,
  root: FilePath,
  branch: BranchName,
  planPath: PlanPath,
): Promise<CommandResult<null>> => {
  if ((await ctx.code.whereWorkStarts(root, branch)) !== null) {
    return failed(
      "BRANCH_EXISTS",
      message`branch ${value(branch)} is there already${lineBreak()}give ${optionName("--short")} for another branch`,
    );
  }
  return (await ctx.files.exists(filePathSchema.parse(join(root, planPath))))
    ? failed(
        "PLAN_EXISTS",
        message`${value(planPath)} is in the working copy already, where slice start writes the plan${lineBreak()}move it aside, or give ${optionName("--short")} for another branch and plan`,
      )
    : succeeded(null);
};

/**
 * What's finished of a held start this run matches; or `SLICE_STARTED`, another's or nothing
 * missing; or `PLAN_EXISTS`, another file at its plan's path.
 */
export const againOf = async (
  ctx: Context,
  root: FilePath,
  { facts, held, me }: { readonly facts: SliceFacts; readonly held: HeldStart; readonly me: Agent },
  given: StartGiven,
): Promise<CommandResult<Again>> => {
  const why = differs(held, me, given);
  if (why !== null) {
    return startedAlready(held, why);
  }
  const plan = await planThere(ctx, root, held);
  if (plan === false) {
    return failed(
      "PLAN_EXISTS",
      message`${value(held.plan)} is in the working copy already, not ${value(held.slice)}'s plan as it started${lineBreak()}move it aside, then run it again`,
    );
  }
  const withPlanned = plannedWith(facts, held);
  if (plan === true && (!withPlanned || plannedHeld(facts, held))) {
    return startedAlready(
      held,
      message`its facts and its plan file are all there: nothing to finish`,
    );
  }
  return succeeded({
    at: held.at,
    withPlanned,
    planKept: plan === true,
    made: (await ctx.code.whereWorkStarts(root, given.branch)) !== null,
  });
};
