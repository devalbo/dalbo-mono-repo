import { lineBreak, type Message, message, value } from "@optique/core/message";
import { type Context } from "../adapters/ports.ts";
import { type FilePath, fileTextSchema } from "../facts/basics/paths.ts";
import {
  type BranchName,
  branchNameSchema,
  type Blob,
  type Commit,
  type PlanPath,
  type PlanSource,
  planPathSchema,
  type SliceId,
} from "../facts/sliceSchema.ts";
import { fillPlan, type PlanText, type PlanTitle, type ShortName } from "./planFile.ts";
import { type CommandResult, failed, succeeded } from "./result.ts";
import { type Signing, type SomeSigned, signAndWriteWith } from "./signing.ts";
import { factsIn } from "./sliceAdd.ts";
import { ontoCommitOf, startable, startOf, startRows } from "./sliceStarting.ts";
import { parentOf } from "../facts/basics/sliceIds.ts";
import { finishStart, PLANS, partStarted, planFor } from "./slicePlan.ts";
import { type Again, againOf, firstStart, parentEnded } from "./sliceStartChecks.ts";
import type { SliceFacts } from "./sliceView.ts";
import type { WriteArgs } from "./storeAccess.ts";
import { optionNamed } from "../catalog/said.ts";

/**
 * `dalbo slice start` (slice-002's plan, Design §1 and §3): run once, by the maintainer. It checks
 * everything before it writes; fills the plan's id and short name in and hashes it; writes it into
 * the working copy at its path (slice-002a1's plan, Design 5); records `sliceStartedOnBranch`
 * (and a `sliceStateSet` of `planned`, for a slice with no state yet); and asks `Code` for the
 * branch and its one commit, which for now prints the maintainer's git commands. What git then
 * holds is inferred when it's asked for (`slices`), never recorded.
 */

/** The branch a slice at the top starts on. */
export const MAIN = branchNameSchema.parse("main");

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
  /** The plan written; none for a purpose subslice's start (slice-003a2a, Design 6). */
  readonly plan: PlanPath | null;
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
  readonly planBlob: Blob;
  readonly source: PlanSource;
  /** A held start this run matched, to finish (slice-003a1, Design 5); null for a first start. */
  readonly again: Again | null;
}

/**
 * The branch it starts on (Design §1, amended): `main` at the top; under a parent, the parent's
 * recorded branch, or `--onto` when the parent has none (as slice-002, started by hand). `--onto`
 * given has to agree with what's recorded.
 */
const ontoFor = (facts: SliceFacts, asked: StartAsked): CommandResult<BranchName> => {
  const parent = parentOf(asked.slice);
  const recorded = parent === null ? MAIN : (startOf(facts, parent)?.sliceBranchName ?? null);
  if (recorded === null) {
    return asked.onto === null
      ? failed(
          "ONTO_INVALID",
          message`${value(String(parent))} has no start recorded${lineBreak()}give ${optionNamed("onto")} with the branch it's on`,
        )
      : succeeded(asked.onto);
  }
  return asked.onto === null || asked.onto === recorded
    ? succeeded(recorded)
    : failed(
        "ONTO_INVALID",
        message`${value(asked.slice)} starts on ${value(recorded)}, not ${value(asked.onto)}${lineBreak()}leave out ${optionNamed("onto")}`,
      );
};

/**
 * Every check of Design §3 step 1, and the plan filled in and hashed: or the first that fails. A
 * slice started already is matched against its held start (`againOf`), whose branch and plan file
 * may be its own.
 */
const prepare = async (
  ctx: Context,
  { root, me, asMe }: Signing,
  from: FilePath,
  facts: SliceFacts,
  asked: StartAsked,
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
  const planPath = planPathSchema.parse(`${PLANS}/${branch}.md`);
  const text = fillPlan(plan.data.text, asked.slice, branch);
  const planBlob = await ctx.code.hashOf(root, fileTextSchema.parse(text));
  const given = { branch, onto: onto.data, plan: planPath, planBlob, from: plan.data.source };
  const again =
    can.data === null
      ? await firstStart(ctx, root, branch, planPath)
      : await againOf(ctx, root, { facts, held: can.data, me }, given);
  if (!again.success) {
    return again;
  }
  const ontoCommit = await ontoCommitOf(ctx, root, onto.data);
  return ontoCommit.success
    ? succeeded({
        ...given,
        ontoCommit: ontoCommit.data,
        text,
        source: given.from,
        again: again.data,
      })
    : ontoCommit;
};

/**
 * `dalbo slice start <slice> --plan-from <file>`: checked, recorded, then the plan written into
 * the working copy and git's commands printed. The plan follows the facts (devalbo, 2026-12-06:
 * "shouldn't the file/plan being written depend on the facts being written?"). Its facts are one
 * write (slice-003a1, Design 3), so either store refusing them leaves nothing behind; SQLite's
 * COMMIT failing after Evolu stored, the pair's one gap, it says copying completes them, and gives
 * the plan's text, kept (`held`) for it (cl-rp1's finding 3 on slice-002a). Run again, the same
 * start finishes what's missing (`againOf`, Design 5). Should the plan's write fail after them, it's refused as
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
    const facts = await factsIn(signing.store, signing.repoId);
    const prepared = await prepare(ctx, signing, from, facts, asked);
    if (!prepared.success) {
      return prepared;
    }
    held.made = prepared.data;
    return succeeded({
      facts: startRows(signing, facts, asked.slice, prepared.data),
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
  const done = await finishStart(ctx, root, asked.slice, prepared);
  return done.success
    ? succeeded({
        signed: written.data.signed,
        branch: prepared.branch,
        onto: prepared.onto,
        plan: prepared.plan,
        warning,
      })
    : done;
};
