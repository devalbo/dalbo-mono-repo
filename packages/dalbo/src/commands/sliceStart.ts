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
import { type Context, type FilePath, filePathSchema, fileTextSchema } from "../adapters/ports.ts";
import {
  type BranchName,
  branchNameSchema,
  type Commit,
  type PlanPath,
  type PlanSource,
  planPathSchema,
  type SliceId,
  type SliceState,
} from "../facts/sliceSchema.ts";
import { fillPlan, type PlanText, type PlanTitle, type ShortName } from "./planFile.ts";
import { type CommandResult, failed, succeeded } from "./result.ts";
import { type Signing, type SomeFacts, type SomeSigned, signAndWriteWith } from "./signing.ts";
import { addedIds, factsIn } from "./sliceAdd.ts";
import { parentOf } from "./sliceIds.ts";
import { PLANS, partStarted, planFor, writePlan } from "./slicePlan.ts";
import { ENDED, firstStartOf, type SliceFacts, stateOf } from "./sliceView.ts";
import type { WriteArgs } from "./storeAccess.ts";

/**
 * `dalbo slice start` (slice-002's plan, Design §1 and §3): run once, by the maintainer. It checks
 * everything before it writes; fills the plan's id and short name in and hashes it; writes it into
 * the working copy at its path (slice-002a1's plan, Design 5); records `sliceStarted` (and
 * `planned`, for a slice with no state yet); and asks `Code` for the branch and its one commit,
 * which for now prints the maintainer's git commands. What git then holds is inferred when it's
 * asked for (`slices`), never recorded.
 */

/** The branch a slice at the top starts on. */
export const MAIN = branchNameSchema.parse("main");

/** The states a slice can be started in: none yet, or planned (Interview 2). */
const STARTABLE: readonly (SliceState | null)[] = [null, "planned"];

/**
 * Where the plan comes from, one of the two, as the parser lets through (slice-002a3a, START-25):
 * `--plan-from`, the plan's file, from where the command runs; or `--title`, the plan drafted from
 * the template with this title.
 */
export type PlanGiven =
  | { readonly planFrom: FilePath; readonly title: null }
  | { readonly planFrom: null; readonly title: PlanTitle };

/** What `dalbo slice start` was given. */
export type StartAsked = PlanGiven & {
  readonly slice: SliceId;
  /** `--short`; null takes the plan's, or its title's first three words. */
  readonly short: ShortName | null;
  /** `--onto`: the branch it starts on, for a subslice whose parent has no start recorded. */
  readonly onto: BranchName | null;
};

/** What `slice start` did: the facts written, and the slice's branch and plan. */
export interface Started {
  readonly signed: SomeSigned;
  readonly branch: BranchName;
  readonly onto: BranchName;
  readonly plan: PlanPath;
  /** What to know about the start that didn't stop it: its parent ended (Design 10); or null. */
  readonly warning: Message | null;
}

/** Everything a start needs, worked out and checked before anything is written. */
interface Prepared {
  readonly branch: BranchName;
  readonly onto: BranchName;
  readonly ontoCommit: Commit;
  readonly plan: PlanPath;
  readonly text: PlanText;
  readonly source: PlanSource;
}

/**
 * A part started under a parent that's ended: said, not refused (slice-002a1's plan, Design 10;
 * devalbo, at cl-albo1's review of 002a: "why not warn now?").
 */
const parentEnded = (facts: SliceFacts, slice: SliceId, asMe: ShownWords): Message | null => {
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

/** A slice's first start, by the one rule `slices` reads it by too (Design 9). */
const startOf = (facts: SliceFacts, slice: SliceId) => firstStartOf(facts.sliceStarted, slice);

/** The slice can be started: added, not started yet, with no state or `planned`. */
const startable = (facts: SliceFacts, slice: SliceId, asMe: ShownWords): CommandResult<null> => {
  if (!addedIds(facts).has(slice)) {
    return failed(
      "SLICE_NOT_FOUND",
      message`no slice ${value(slice)}${lineBreak()}add it before starting it: ${commandLine(`pnpm dalbo slice add --name "<name>"${asMe}`)}`,
    );
  }
  const started = startOf(facts, slice);
  if (started !== null) {
    return failed(
      "SLICE_STARTED",
      message`${value(slice)} started already, at ${value(started.at)}, with ${value(started.plan)} on ${value(started.branch)}${lineBreak()}a slice starts once: ${commandLine("pnpm dalbo slices")} says how its branch stands`,
    );
  }
  const state = stateOf(facts, slice);
  return STARTABLE.includes(state)
    ? succeeded(null)
    : failed(
        "SLICE_MOVE_INVALID",
        message`${value(slice)} is ${value(String(state))}${lineBreak()}slice start takes a slice with no state yet, or planned`,
      );
};

/**
 * The branch it starts on (Design §1, amended): `main` at the top; under a parent, the parent's
 * recorded branch, or `--onto` when the parent has none (as slice-002, started by hand). `--onto`
 * given has to agree with what's recorded.
 */
const ontoFor = (facts: SliceFacts, asked: StartAsked): CommandResult<BranchName> => {
  const parent = parentOf(asked.slice);
  const recorded = parent === null ? MAIN : (startOf(facts, parent)?.branch ?? null);
  if (recorded === null) {
    return asked.onto === null
      ? failed(
          "ONTO_INVALID",
          message`${value(String(parent))} has no start recorded${lineBreak()}give ${optionName("--onto")} with the branch it's on`,
        )
      : succeeded(asked.onto);
  }
  return asked.onto === null || asked.onto === recorded
    ? succeeded(recorded)
    : failed(
        "ONTO_INVALID",
        message`${value(asked.slice)} starts on ${value(recorded)}, not ${value(asked.onto)}${lineBreak()}leave out ${optionName("--onto")}`,
      );
};

/** Every check of Design §3 step 1, and the plan filled in: or the first that fails. */
const prepare = async (
  ctx: Context,
  root: FilePath,
  from: FilePath,
  facts: SliceFacts,
  asked: StartAsked,
  asMe: ShownWords,
): Promise<CommandResult<Prepared>> => {
  const can = startable(facts, asked.slice, asMe);
  if (!can.success) {
    return can;
  }
  const onto = ontoFor(facts, asked);
  if (!onto.success) {
    return onto;
  }
  const plan = await planFor(ctx, root, from, asked);
  if (!plan.success) {
    return plan;
  }
  const branch = branchNameSchema.parse(`${asked.slice}-${plan.data.short}`);
  if ((await ctx.code.whereWorkStarts(root, branch)) !== null) {
    return failed(
      "BRANCH_EXISTS",
      message`branch ${value(branch)} is there already${lineBreak()}give ${optionName("--short")} for another branch`,
    );
  }
  const planPath = planPathSchema.parse(`${PLANS}/${branch}.md`);
  if (await ctx.files.exists(filePathSchema.parse(join(root, planPath)))) {
    return failed(
      "PLAN_EXISTS",
      message`${value(planPath)} is in the working copy already, where slice start writes the plan${lineBreak()}move it aside, or give ${optionName("--short")} for another branch and plan`,
    );
  }
  const ontoCommit = await ctx.code.whereWorkStarts(root, onto.data);
  if (ontoCommit === null) {
    return failed(
      "BRANCH_NOT_FOUND",
      message`no branch ${value(onto.data)} to start on${lineBreak()}make or fetch it, then start again`,
    );
  }
  return succeeded({
    branch,
    onto: onto.data,
    ontoCommit,
    plan: planPath,
    text: fillPlan(plan.data.text, asked.slice, branch),
    source: plan.data.source,
  });
};

/** The start, and `planned` for a slice with no state yet: the facts `slice start` writes. */
const factsFor = async (
  ctx: Context,
  { at, repo, root }: Signing,
  facts: SliceFacts,
  asked: StartAsked,
  { branch, onto, plan, text, source }: Prepared,
): Promise<SomeFacts> => {
  const started = {
    type: "sliceStarted",
    repo,
    slice: asked.slice,
    branch,
    onto,
    plan,
    planBlob: await ctx.code.hashOf(root, fileTextSchema.parse(text)),
    from: source,
    at,
  } as const;
  const planned = {
    type: "sliceUpdate",
    repo,
    slice: asked.slice,
    state: "planned",
    owner: null,
    note: null,
    at,
  } as const;
  return stateOf(facts, asked.slice) === null ? [started, planned] : [started];
};

/**
 * `dalbo slice start <slice> --plan-from <file>`: checked, recorded, then the plan written into
 * the working copy and git's commands printed. The plan follows the facts (devalbo, 2026-12-06:
 * "shouldn't the file/plan being written depend on the facts being written?"). Its facts are one
 * write (slice-003a1, Design 3), so SQLite refusing them leaves nothing behind; Evolu refusing what
 * SQLite took, the pair's one store written alone, it says copying completes them, and gives the
 * plan's text, kept (`held`) for it (cl-rp1's finding 3 on slice-002a). Should the plan's write fail after them, it's refused as
 * `PLAN_WRITE_FAILED`, the plan's text printed first, as it's kept nowhere else (cl-albo1: "a
 * --title start's plan can't be had back except by hand"), saying the slice is started and what to do, not with Node's stack (cl-albo1,
 * at 002a1's validation step 14); `slices` then says the plan isn't in the working copy (R9).
 */
export const startSlice = async (
  ctx: Context,
  from: FilePath,
  args: WriteArgs,
  asked: StartAsked,
): Promise<CommandResult<Started>> => {
  const held: { made: { readonly plan: PlanPath; readonly text: PlanText } | null } = {
    made: null,
  };
  const written = await signAndWriteWith(ctx, from, args, async (signing) => {
    const facts = await factsIn(signing.store, signing.repo);
    const prepared = await prepare(ctx, signing.root, from, facts, asked, signing.asMe);
    if (!prepared.success) {
      return prepared;
    }
    held.made = prepared.data;
    return succeeded({
      facts: await factsFor(ctx, signing, facts, asked, prepared.data),
      extra: {
        prepared: prepared.data,
        root: signing.root,
        warning: parentEnded(facts, asked.slice, signing.asMe),
      },
    });
  });
  if (!written.success) {
    return written.error.partly === true && held.made !== null
      ? partStarted(asked.slice, held.made, written.error)
      : written;
  }
  const { prepared, root, warning } = written.data.extra;
  const plan = await writePlan(ctx, root, asked.slice, prepared);
  if (!plan.success) {
    return plan;
  }
  await ctx.code.startSlice(root, {
    slice: asked.slice,
    branch: prepared.branch,
    onto: prepared.ontoCommit,
    planPath: prepared.plan,
    made: false,
  });
  return succeeded({
    signed: written.data.signed,
    branch: prepared.branch,
    onto: prepared.onto,
    plan: prepared.plan,
    warning,
  });
};
