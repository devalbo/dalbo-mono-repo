import { commandLine, lineBreak, message, value } from "@optique/core/message";
import type { ShownWords } from "dalbo-brands";
import type { Context } from "#src/adapters/ports.ts";
import {
  type FilePath,
  type BranchName,
  branchNameSchema,
  type Commit,
  type Purpose,
  type SliceId,
  sliceIdSchema,
  parentOf,
} from "dalbo-facts";
import type { PlanTitle, ShortName } from "#src/commands/planning/planLines.ts";
import { type CommandResult, failed, succeeded } from "./result.ts";
import { runWritten, type SignedCommand, type Signer } from "#src/commands/signed/signedCommand.ts";
import type { Made } from "#src/commands/signing.ts";
import { startsStill } from "#src/commands/starting/startsStill.ts";
import type { Started } from "./sliceStart.ts";
import { type Again, againOf, type HeldStart, parentEnded } from "./sliceStartChecks.ts";
import {
  ontoCommitOf,
  startable,
  startOf,
  startRows,
} from "#src/commands/starting/sliceStarting.ts";
import { SLICE_KINDS, sliceFactsIn, type SliceFacts, type SliceKind } from "./sliceView.ts";
import type { WriteArgs } from "./storeAccess.ts";
import type { OptionId } from "#src/catalog/ids.ts";
import { optionNamed, suggested } from "#src/catalog/said.ts";
import { startedFrom } from "#src/commands/starting/startedFrom.ts";

/**
 * `dalbo slice start` on a purpose subslice (slice-003a2a, Design 6; devalbo, 2026-12-13: "why
 * can't it be started? it starts when planning starts, doesn't it?", then "yes"). It writes one
 * part of its parent's plan, so its start writes no plan: it records `sliceStartedOnBranch` with its
 * id for its branch, its parent's branch to start on, and no plan (and `planned`, for a slice with
 * no state yet, as every start does), then asks `Code` for the branch alone, with no commit.
 */

/** What a start on a purpose subslice was given: the plan's options, each refused with it. */
export interface PurposeStartAsked {
  readonly slice: SliceId;
  readonly purpose: Purpose;
  /** `--onto`: has to be its parent's branch, which is where it starts. */
  readonly onto: BranchName | null;
  readonly planFrom: FilePath | null;
  readonly title: PlanTitle | null;
  readonly short: ShortName | null;
}

/** The first of the plan's options given, which a purpose subslice's start refuses; or null. */
const planOptionOf = ({ planFrom, title, short }: PurposeStartAsked): OptionId | null =>
  (
    [
      ["plan-from", planFrom],
      ["title", title],
      ["short", short],
    ] as const
  ).find(([, given]) => given !== null)?.[0] ?? null;

/** Refused, given any of the plan's options, saying why: it's the first thing either way of starting looks at. */
export const noPlanGiven = (asked: PurposeStartAsked): CommandResult<null> => {
  const option = planOptionOf(asked);
  return option === null
    ? succeeded(null)
    : failed(
        "VALUE_INVALID",
        message`${value(asked.slice)} is a ${value(asked.purpose)} subslice: it writes one part of its parent's plan, so its start takes no plan${lineBreak()}leave out ${optionNamed(option)}`,
      );
};

/**
 * Its branch to start on: its parent's, which has to be started, as there's no other branch to
 * start from (cl-albo1's reconciliation, clarifying Design 6). `--onto` given has to agree.
 */
export const purposeOnto = (
  facts: SliceFacts,
  { slice, onto }: PurposeStartAsked,
  asMe: ShownWords,
): CommandResult<BranchName> => {
  // A purpose subslice is always under a slice: its id says which.
  const parent = sliceIdSchema.parse(parentOf(slice));
  const recorded = startOf(facts, parent)?.sliceBranchName ?? null;
  if (recorded === null) {
    return failed(
      "ONTO_INVALID",
      message`${value(parent)}, which ${value(slice)} is part of, isn't started: there's no branch to start from${lineBreak()}start it first: ${commandLine(suggested("slice start", [parent, ["plan-from", "<plan>"]], asMe))}`,
    );
  }
  return onto === null || onto === recorded
    ? succeeded(recorded)
    : failed(
        "ONTO_INVALID",
        message`${value(slice)} starts on ${value(recorded)}, not ${value(onto)}${lineBreak()}leave out ${optionNamed("onto")}`,
      );
};

/** A purpose subslice's branch: its id. */
export const purposeBranch = (slice: SliceId): BranchName => branchNameSchema.parse(slice);

/** What a purpose subslice's start works out before it writes. */
interface PurposePrepared {
  readonly branch: BranchName;
  readonly onto: BranchName;
  readonly ontoCommit: Commit;
  readonly again: Again | null;
  /** Its branch is there already, made by hand or by a run before: git's command switches to it. */
  readonly made: boolean;
}

/** What was found with no lock, and the held start it finishes, or none. */
interface PurposeFound {
  readonly prepared: PurposePrepared;
  readonly had: HeldStart | null;
}
/** What it's told of once it's written. */
interface PurposeSaid extends PurposePrepared, Pick<Started, "warning"> {
  readonly root: FilePath;
}
/** A purpose subslice's start has none. */
const NO_PLAN = { plan: null, planBlob: null };

/**
 * Every check a purpose subslice's start makes, and what it starts from. Its branch is its id: one
 * there already is its own, switched to rather than refused, as a purpose subslice has no
 * `--short` to name another (cl-vk7's choice, the plan's "What went differently").
 */
const preparePurpose = async (
  ctx: Context,
  { root, me, asMe }: Signer,
  facts: SliceFacts,
  asked: PurposeStartAsked,
): Promise<CommandResult<PurposePrepared>> => {
  const can = startable(facts, asked.slice, asMe);
  if (!can.success) {
    return can;
  }
  const onto = purposeOnto(facts, asked, asMe);
  if (!onto.success) {
    return onto;
  }
  const branch = purposeBranch(asked.slice);
  const given = { branch, onto: onto.data, plan: null, planBlob: null, from: null };
  const again =
    can.data === null
      ? succeeded(null)
      : await againOf(ctx, root, { facts, held: can.data, me }, given);
  if (!again.success) {
    return again;
  }
  const ontoCommit = await ontoCommitOf(ctx, root, onto.data);
  if (!ontoCommit.success) {
    return ontoCommit;
  }
  const head = await ctx.history.headOf(root, branch);
  const made = head !== null;
  return succeeded({
    branch,
    onto: onto.data,
    ontoCommit: ontoCommit.data,
    again: again.data,
    made,
  });
};

/** A purpose subslice's start as a signed command: every check with no lock, and what another's start could have changed again under it. */
const startingPurpose = (
  ctx: Context,
  asked: PurposeStartAsked,
): SignedCommand<SliceKind, null, PurposeFound, Made<PurposeSaid>> => ({
  begins: "now",
  kinds: SLICE_KINDS,
  first: () => Promise.resolve(null),
  before: async ({ who, rows }) => {
    const facts = sliceFactsIn(rows, who.repoId);
    const had = startOf(facts, asked.slice);
    const prepared = await preparePurpose(ctx, who, facts, asked);
    return prepared.success
      ? succeeded({ is: "hold", found: { prepared: prepared.data, had } })
      : prepared;
  },
  decide: ({ who, rows, at, found: { prepared, had } }) => {
    const facts = sliceFactsIn(rows, who.repoId);
    const { slice } = asked;
    const given = { ...prepared, ...NO_PLAN, from: null };
    const onto = purposeOnto(facts, asked, who.asMe);
    const again = startsStill(facts, { ...who, slice, had, given, onto });
    if (!again.success) return Promise.resolve(again);
    const warning = parentEnded(facts, slice, who.asMe);
    const recorded = { ...given, source: null, again: again.data };
    return Promise.resolve(
      succeeded({
        facts: startRows({ ...who, at }, facts, slice, recorded),
        extra: { ...prepared, root: who.root, warning },
      }),
    );
  },
});

/**
 * `dalbo slice start <slice>` for a purpose subslice: refused with a plan's option, saying why;
 * else checked, recorded, and git's command for its branch printed. Its rows are one write, as
 * every start's are; run again, the same start finishes what's missing (`againOf`).
 */
export const startPurpose = async (
  ctx: Context,
  from: FilePath,
  args: WriteArgs,
  asked: PurposeStartAsked,
): Promise<CommandResult<Started>> => {
  const none = noPlanGiven(asked);
  if (!none.success) return none;
  const written = await runWritten(ctx, { from, args }, startingPurpose(ctx, asked));
  if (!written.success) {
    return written;
  }
  const { branch, onto, ontoCommit, made, root, warning } = written.data.extra;
  await ctx.branches.startSlice(root, {
    slice: asked.slice,
    branch,
    onto: ontoCommit,
    plan: null,
    made,
    into: null,
  });
  const at = await startedFrom(ctx, root, { branch, onto, ontoCommit });
  const { signed } = written.data;
  return succeeded({ signed, branch, onto, from: at, folder: root, plan: null, warning });
};
