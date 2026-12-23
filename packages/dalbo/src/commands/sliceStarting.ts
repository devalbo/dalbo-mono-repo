import { commandLine, lineBreak, message, value } from "@optique/core/message";
import type { ShownWords } from "dalbo-brands";
import type { Context } from "../adapters/ports.ts";
import type { FilePath } from "../facts/basics/paths.ts";
import { docLocationSchema, sliceStateSchema as kindStateSchema } from "../facts/kinds/brands.ts";
import type {
  Blob,
  BranchName,
  Commit,
  PlanPath,
  PlanSource,
  SliceId,
  SliceState,
} from "../facts/sliceSchema.ts";
import { type CommandResult, failed, succeeded } from "./result.ts";
import type { Signing, SomeFacts } from "./signing.ts";
import { addedIds } from "./sliceAdd.ts";
import type { Again, HeldStart } from "./sliceStartChecks.ts";
import { firstStartOf, type SliceFacts, stateOf } from "./sliceView.ts";
import { NAME_ASKED, suggested } from "../catalog/said.ts";

/**
 * What every start shares, a plan's (`sliceStart.ts`) and a purpose subslice's, with none
 * (`slicePurpose.ts`; slice-003a2a, Design 6): whether the slice can start, the commit its branch
 * starts on, and the rows it writes.
 */

/** The states a slice can be started in: none yet, or planned (Interview 2). */
const STARTABLE: readonly (SliceState | null)[] = [null, "planned"];

/** A slice's first start, by the one rule `slices` reads it by too (Design 9). */
export const startOf = (facts: SliceFacts, slice: SliceId) =>
  firstStartOf(facts.sliceStartedOnBranch, slice);

/**
 * The slice can be started: added, with no state or `planned`; or started already, its held start
 * given, for `againOf` to match once the plan's worked out (slice-003a1, Design 5).
 */
export const startable = (
  facts: SliceFacts,
  slice: SliceId,
  asMe: ShownWords,
): CommandResult<HeldStart | null> => {
  if (!addedIds(facts).has(slice)) {
    return failed(
      "SLICE_NOT_FOUND",
      message`no slice ${value(slice)}${lineBreak()}add it before starting it: ${commandLine(suggested("slice add", [NAME_ASKED], asMe))}`,
    );
  }
  const started = startOf(facts, slice);
  if (started !== null) {
    return succeeded(started);
  }
  const state = stateOf(facts, slice);
  return STARTABLE.includes(state)
    ? succeeded(null)
    : failed(
        "SLICE_MOVE_INVALID",
        message`${value(slice)} is ${value(String(state))}${lineBreak()}slice start takes a slice with no state yet, or planned`,
      );
};

/** The commit the branch it starts on is at; refused when there's no such branch. */
export const ontoCommitOf = async (
  ctx: Context,
  root: FilePath,
  onto: BranchName,
): Promise<CommandResult<Commit>> => {
  const commit = await ctx.code.whereWorkStarts(root, onto);
  return commit === null
    ? failed(
        "BRANCH_NOT_FOUND",
        message`no branch ${value(onto)} to start on${lineBreak()}make or fetch it, then start again`,
      )
    : succeeded(commit);
};

/** What a start records, its plan's three none for a purpose subslice's (slice-003a2a, Design 6). */
export interface StartRecorded {
  readonly branch: BranchName;
  readonly onto: BranchName;
  readonly plan: PlanPath | null;
  readonly planBlob: Blob | null;
  readonly source: PlanSource | null;
  readonly again: Again | null;
}

/**
 * The start, and `planned` for a slice with no state yet: the rows `slice start` writes
 * (`sliceStartedOnBranch`, `sliceStateSet`). A start run again remakes the held ones, at their
 * time and by their author, so they're the same rows.
 */
export const startRows = (
  { repoId, ...signing }: Signing,
  facts: SliceFacts,
  slice: SliceId,
  { branch, onto, plan, planBlob, source, again }: StartRecorded,
): SomeFacts => {
  const of = { repoId, atTime: again?.at ?? signing.at, sliceId: slice };
  const started = {
    type: "sliceStartedOnBranch",
    ...of,
    sliceBranchName: branch,
    startsFromBranchName: onto,
    docLocation: plan === null ? null : docLocationSchema.parse(plan),
    docBlob: planBlob,
    planDraftedIn: source,
  } as const;
  const planned = {
    type: "sliceStateSet",
    ...of,
    sliceState: kindStateSchema.parse("planned"),
    stateReason: null,
    atCommit: null,
    note: null,
  } as const;
  return (again?.withPlanned ?? stateOf(facts, slice) === null) ? [started, planned] : [started];
};
