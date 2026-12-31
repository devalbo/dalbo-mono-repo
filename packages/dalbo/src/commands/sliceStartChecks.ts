import { commandLine, lineBreak, type Message, message, value } from "@optique/core/message";
import type { ShownWords } from "dalbo-brands";
import { join } from "node:path";
import { type Context } from "#src/adapters/ports.ts";
import {
  type FilePath,
  filePathSchema,
  type StoredOf,
  type DalboFacts,
  type Timestamp,
  type Agent,
  type Blob,
  type BranchName,
  type PlanPath,
  type PlanSource,
  planSourceSchema,
  type SliceId,
  parentOf,
} from "dalbo-facts";
import { type CommandResult, failed, succeeded } from "./result.ts";
import { ENDED, type SliceFacts, stateOf } from "./sliceView.ts";
import { optionNamed, suggested } from "#src/catalog/said.ts";

/**
 * A start run again (slice-003a1, Design 5; backlog item 56): what a held start, the first one
 * recorded for the slice, makes of a run of `slice start` that finds it. It's the run's own when
 * the same author gives the same branch, start, plan, hash and source, matched by the held row's
 * fields, never by an id made again (slice-003a2a); then what's missing is finished, the rows
 * remade with the held start's time and author so they're the same rows, and the plan written
 * unless it's there. Anything else, or a start with nothing missing, is `SLICE_STARTED`,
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
      ? message`started all the same; if its work isn't over: ${commandLine(suggested("slice set", [parent, ["state", "planned"]], asMe))}`
      : message`started all the same: its work has landed, and a landed slice stays so`;
  return message`${value(parent)}, which ${value(slice)} is part of, is ${value(state)}${lineBreak()}${todo}`;
};

/** A start as recorded: the held one. */
export type HeldStart = StoredOf<DalboFacts, "sliceStartedOnBranch">;

/**
 * What this run would record, in the command's words, to match against the held start. A purpose
 * subslice's start has no plan (slice-003a2a, Design 6): its plan, hash and source are none.
 */
export interface StartGiven {
  readonly branch: BranchName;
  readonly onto: BranchName;
  readonly plan: PlanPath | null;
  readonly planBlob: Blob | null;
  readonly from: PlanSource | null;
}

/** What remakes a held start's rows as they are. */
export interface HeldRows {
  /** The held start's time, so the rows remade are the held ones. */
  readonly at: Timestamp;
  /** Whether the start wrote `planned` too, the slice having no state before it. */
  readonly withPlanned: boolean;
}

/** A matched re-run: when it was first written, and what of it is there already. */
export interface Again extends HeldRows {
  /** The plan file is at its path with the held hash: kept, not written. */
  readonly planKept: boolean;
  /** Its branch is made already: git's commands switch to it. */
  readonly made: boolean;
}

/**
 * Where a plan came from, as a start keeps it (slice-003a3, Design 8; the messages' rule, devalbo,
 * 2026-12-13): a file in the repo by its path from the repo's root, one outside it by its name
 * alone, so no one's home folder is kept. A source kept already from the root is as it is.
 */
export const sourceOf = (root: FilePath, file: FilePath | PlanSource): PlanSource => {
  if (file.startsWith(`${root}/`)) return planSourceSchema.parse(file.slice(root.length + 1));
  return planSourceSchema.parse(
    file.startsWith("/") ? file.slice(file.lastIndexOf("/") + 1) : file,
  );
};

/** The held start in the command's words: each field a refusal names, as text, or none. */
const heldWords = (held: HeldStart) => ({
  branch: held.sliceBranchName,
  onto: held.startsFromBranchName,
  plan: held.docLocation,
  planBlob: held.docBlob,
  from: held.planDraftedIn,
});

/** Each field that has to agree, by what a refusal calls it: the author first. */
const FIELDS = [
  ["branch", "branch"],
  ["onto", "branch to start on"],
  ["plan", "plan's path"],
  ["planBlob", "plan's hash"],
  ["from", "plan's source"],
] as const;

/** The refusal of a start run again, the first line as it always was, then why, then what to do. */
export const startedAlready = <T>(held: HeldStart, why: Message): CommandResult<T> =>
  failed(
    "SLICE_STARTED",
    message`${value(held.sliceId)} started already, at ${value(held.atTime)}, with ${value(held.docLocation ?? "no plan")} on ${value(held.sliceBranchName)}${lineBreak()}${why}${lineBreak()}a slice starts once: ${commandLine(suggested("slices", [], ""))} says how its branch stands`,
  );

/** The first of author and the fields that differs, held and given; or null, all agreeing. */
const differs = (held: HeldStart, me: Agent, given: StartGiven): Message | null => {
  if (held.author !== me) {
    return message`this run's author is ${value(me)}, not ${value(held.author ?? "none")}`;
  }
  const words = heldWords(held);
  const field = FIELDS.find(([key]) => words[key] !== given[key]);
  return field === undefined
    ? null
    : message`this run's ${field[1]} is ${value(given[field[0]] ?? "none")}, not ${value(words[field[0]] ?? "none")}`;
};

/** Whether the slice had no state before the held start, which then wrote `planned` too. */
const plannedWith = (facts: SliceFacts, held: HeldStart): boolean =>
  stateOf(
    { ...facts, sliceStateSet: facts.sliceStateSet.filter((each) => each.atTime < held.atTime) },
    held.sliceId,
  ) === null;

/** Whether `planned`, the held start's own, is held: looked for by its fields. */
const plannedHeld = (facts: SliceFacts, held: HeldStart): boolean =>
  facts.sliceStateSet.some(
    (each) =>
      each.sliceId === held.sliceId && each.atTime === held.atTime && each.sliceState === "planned",
  );

/**
 * The plan file at the held path, which the run gives, agreeing: absent (null), the held start's
 * own (true: its hash is the held one, or a start with no plan has none to write), or someone
 * else's (false).
 */
const planThere = async (
  ctx: Context,
  root: FilePath,
  given: StartGiven,
): Promise<boolean | null> => {
  if (given.plan === null) {
    return true;
  }
  const at = filePathSchema.parse(join(root, given.plan));
  const exists = await ctx.files.exists(at);
  if (!exists) {
    return null;
  }
  const text = await ctx.files.readText(at);
  const hash = await ctx.depths.hashOf(root, text);
  return hash === given.planBlob;
};

/** A branch there already that isn't the start's own. */
export const branchTaken = <T>(branch: BranchName): CommandResult<T> =>
  failed(
    "BRANCH_EXISTS",
    message`branch ${value(branch)} is there already${lineBreak()}give ${optionNamed("short")} for another branch`,
  );

/** A file at a held start's plan's path that isn't its plan. */
export const planTaken = <T>(plan: PlanPath, slice: SliceId): CommandResult<T> =>
  failed(
    "PLAN_EXISTS",
    message`${value(plan)} is in the working copy already, not ${value(slice)}'s plan as it started${lineBreak()}move it aside, then run it again`,
  );

/** A first start's own checks: its branch and its plan's path not taken. */
export const firstStart = async (
  ctx: Context,
  root: FilePath,
  branch: BranchName,
  planPath: PlanPath,
): Promise<CommandResult<null>> => {
  const head = await ctx.history.headOf(root, branch);
  if (head !== null) return branchTaken(branch);
  const exists = await ctx.files.exists(filePathSchema.parse(join(root, planPath)));
  return exists
    ? failed(
        "PLAN_EXISTS",
        message`${value(planPath)} is in the working copy already, where slice start writes the plan${lineBreak()}move it aside, or give ${optionNamed("short")} for another branch and plan`,
      )
    : succeeded(null);
};

/** A held start, the facts it's among, and who's running. */
interface Holding {
  readonly facts: SliceFacts;
  readonly held: HeldStart;
  readonly me: Agent;
}

/** The held start when this run gives the same one, for its rows to be remade as they are; or `SLICE_STARTED`, saying what differs. */
export const sameStart = (
  root: FilePath,
  { facts, held, me }: Holding,
  given: StartGiven,
): CommandResult<HeldRows> => {
  // A start held before slice-003a3 kept its plan's full path: read as a start keeps it now.
  const source = held.planDraftedIn === null ? null : sourceOf(root, held.planDraftedIn);
  const why = differs({ ...held, planDraftedIn: source }, me, given);
  return why === null
    ? succeeded({ at: held.atTime, withPlanned: plannedWith(facts, held) })
    : startedAlready(held, why);
};

/**
 * What's finished of a held start this run matches; or `SLICE_STARTED`, another's or nothing
 * missing; or `PLAN_EXISTS`, another file at its plan's path.
 */
export const againOf = async (
  ctx: Context,
  root: FilePath,
  { facts, held, me }: Holding,
  given: StartGiven,
): Promise<CommandResult<Again>> => {
  const same = sameStart(root, { facts, held, me }, given);
  if (!same.success) return same;
  const plan = await planThere(ctx, root, given);
  if (plan === false && given.plan !== null) return planTaken(given.plan, held.sliceId);
  const { withPlanned } = same.data;
  if (plan === true && (!withPlanned || plannedHeld(facts, held))) {
    return startedAlready(
      held,
      given.plan === null
        ? message`its facts are all there: nothing to finish`
        : message`its facts and its plan file are all there: nothing to finish`,
    );
  }
  const head = await ctx.history.headOf(root, given.branch);
  return succeeded({
    ...same.data,
    planKept: plan === true,
    made: head !== null,
  });
};
