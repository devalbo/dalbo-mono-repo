import { lineBreak, type Message, message, value } from "@optique/core/message";
import { type Context } from "#src/adapters/ports.ts";
import {
  type FilePath,
  fileTextSchema,
  type BranchName,
  branchNameSchema,
  type Blob,
  type Commit,
  type PlanPath,
  type PlanSource,
  planPathSchema,
  type SliceId,
  parentOf,
} from "dalbo-facts";
import { fillPlan } from "#src/commands/planning/planFile.ts";
import { type PlanTitle, type ShortName } from "#src/commands/planning/planLines.ts";
import { type PlanText } from "#src/commands/planning/planText.ts";
import { type CommandResult, failed, succeeded } from "./result.ts";
import { runWritten, type SignedCommand, type Signer } from "#src/commands/signed/signedCommand.ts";
import { startsStill } from "#src/commands/starting/startsStill.ts";
import type { Made, SomeSigned } from "./signing.ts";
import {
  ontoCommitOf,
  startable,
  startOf,
  startRows,
} from "#src/commands/starting/sliceStarting.ts";
import { PLANS, type StartPlace } from "#src/commands/planning/planTemplate.ts";
import { finishStart, partStarted, planFor } from "./slicePlan.ts";
import {
  type Again,
  againOf,
  firstStart,
  type HeldStart,
  parentEnded,
  type StartGiven,
} from "./sliceStartChecks.ts";
import { SLICE_KINDS, sliceFactsIn, type SliceFacts, type SliceKind } from "./sliceView.ts";
import type { WriteArgs } from "./storeAccess.ts";
import { optionNamed } from "#src/catalog/said.ts";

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
  /** The commit of `onto` its branch is from. */
  readonly from: Commit;
  /** The folder it's started in. */
  readonly folder: FilePath;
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

/** What was found with no lock: all it needs, and the held start it finishes, or none. */
interface Found {
  readonly prepared: Prepared;
  readonly had: HeldStart | null;
}
/** What it's told of once it's written. */
interface Said extends Pick<Started, "warning"> {
  readonly root: FilePath;
}

/** What a start gives, its plan among it, and that plan's text. */
export interface PlannedStart extends StartGiven {
  readonly plan: PlanPath;
  readonly planBlob: Blob;
  readonly from: PlanSource;
  readonly text: PlanText;
}

/**
 * The branch it starts on (Design §1, amended): `main` at the top; under a parent, the parent's
 * recorded branch, or `--onto` when the parent has none (as slice-002, started by hand). `--onto`
 * given has to agree with what's recorded.
 */
export const ontoFor = (facts: SliceFacts, asked: StartAsked): CommandResult<BranchName> => {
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

/** A start's branch, and its plan filled in and hashed, whichever folder it's made in. */
export const plannedStart = async (
  ctx: Context,
  place: StartPlace,
  onto: BranchName,
  asked: StartAsked,
): Promise<CommandResult<PlannedStart>> => {
  const plan = await planFor(ctx, place, asked);
  if (!plan.success) return plan;
  const branch = branchNameSchema.parse(`${asked.slice}-${plan.data.short}`);
  const text = fillPlan(plan.data.text, asked.slice, branch);
  const planBlob = await ctx.depths.hashOf(place.root, fileTextSchema.parse(text));
  return succeeded({
    branch,
    onto,
    plan: planPathSchema.parse(`${PLANS}/${branch}.md`),
    planBlob,
    from: plan.data.source,
    text,
  });
};

/**
 * Every check of Design §3 step 1, and the plan filled in and hashed: or the first that fails. A
 * slice started already is matched against its held start (`againOf`), whose branch and plan file
 * may be its own.
 */
const prepare = async (
  ctx: Context,
  { root, me, asMe }: Signer,
  from: FilePath,
  facts: SliceFacts,
  asked: StartAsked,
): Promise<CommandResult<Prepared>> => {
  const can = startable(facts, asked.slice, asMe);
  if (!can.success) return can;
  const onto = ontoFor(facts, asked);
  if (!onto.success) return onto;
  const planned = await plannedStart(ctx, { root, from, folder: root, at: null }, onto.data, asked);
  if (!planned.success) return planned;
  const { text, ...given } = planned.data;
  const again = await (can.data === null
    ? firstStart(ctx, root, given.branch, given.plan)
    : againOf(ctx, root, { facts, held: can.data, me }, given));
  if (!again.success) return again;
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

/** The plan's text, kept as soon as it's worked out: it's said where its facts were written in part. */
interface HeldText {
  made: Pick<Prepared, "plan" | "text"> | null;
}

/** What a start is asked, and where its plan's text is kept. */
interface Starting {
  readonly asked: StartAsked;
  readonly held: HeldText;
}

/** A start as a signed command: every check with no lock, and what another's start could have changed again under it. */
const starting = (
  ctx: Context,
  from: FilePath,
  { asked, held }: Starting,
): SignedCommand<SliceKind, null, Found, Made<Omit<Found, "had"> & Said>> => ({
  begins: "now",
  kinds: SLICE_KINDS,
  first: () => Promise.resolve(null),
  before: async ({ who, rows }) => {
    const facts = sliceFactsIn(rows, who.repoId);
    const had = startOf(facts, asked.slice);
    const prepared = await prepare(ctx, who, from, facts, asked);
    if (!prepared.success) return prepared;
    held.made = prepared.data;
    return succeeded({ is: "hold", found: { prepared: prepared.data, had } });
  },
  decide: ({ who, rows, at, found: { prepared, had } }) => {
    const facts = sliceFactsIn(rows, who.repoId);
    const { slice } = asked;
    const given = { ...prepared, from: prepared.source };
    const onto = ontoFor(facts, asked);
    const again = startsStill(facts, { ...who, slice, had, given, onto });
    if (!again.success) return Promise.resolve(again);
    const extra = { prepared, root: who.root, warning: parentEnded(facts, slice, who.asMe) };
    const recorded = { ...prepared, again: again.data };
    return Promise.resolve(
      succeeded({ facts: startRows({ ...who, at }, facts, slice, recorded), extra }),
    );
  },
});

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
  const held: HeldText = { made: null };
  const written = await runWritten(ctx, { from, args }, starting(ctx, from, { asked, held }));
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
        from: done.data,
        folder: root,
        plan: prepared.plan,
        warning,
      })
    : done;
};
