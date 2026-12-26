import type { BranchName, Commit } from "dalbo-facts";
import type { AddedFile, Context } from "#src/adapters/ports.ts";
import type { PlanText } from "#src/commands/planFile.ts";
import { type CommandResult, succeeded } from "#src/commands/result.ts";
import { purposeOnto, purposeBranch, type PurposeStartAsked } from "#src/commands/slicePurpose.ts";
import { ontoFor, plannedStart, type StartAsked } from "#src/commands/sliceStart.ts";
import { sameStart, type StartGiven } from "#src/commands/sliceStartChecks.ts";
import { ontoCommitOf, type StartRecorded } from "#src/commands/sliceStarting.ts";
import type { Preparing } from "./startIn.ts";

/** What a start by `--in` works out before anything is made (slice-044): by the same code as a start by hand, told from the new folder. */

/** What to start, and what its rows are to say: `plan` with its text, none for a purpose subslice. */
export interface InPrepared extends Pick<StartRecorded, "branch" | "onto" | "source" | "again"> {
  readonly ontoCommit: Commit;
  readonly plan: (AddedFile & { readonly text: PlanText }) | null;
}

/** The held start this run has to be the same as, where there's one. */
const againFor = (
  [facts, { me, folder }, held]: Parameters<Preparing>,
  given: StartGiven,
): CommandResult<StartRecorded["again"]> =>
  held === null ? succeeded(null) : sameStart(folder, { facts, held, me }, given);

/** A start with a plan, from its file or a title. */
export const planPreparing =
  (ctx: Context, from: Parameters<typeof ontoCommitOf>[1], asked: StartAsked): Preparing =>
  async (...looked) => {
    const [facts, { root, folder }] = looked;
    const onto = ontoFor(facts, asked);
    if (!onto.success) return onto;
    const at = await ontoCommitOf(ctx, root, onto.data);
    if (!at.success) return at;
    const place = { root, from, folder, at: at.data };
    const planned = await plannedStart(ctx, place, onto.data, asked);
    if (!planned.success) return planned;
    const { text, plan: path, planBlob: blob, branch, from: source } = planned.data;
    const again = againFor(looked, planned.data);
    if (!again.success) return again;
    return succeeded({
      branch,
      onto: onto.data,
      ontoCommit: at.data,
      plan: { path, blob, text },
      source,
      again: again.data,
    });
  };

/** A purpose subslice's start: its branch alone, from its parent's. */
export const purposePreparing =
  (ctx: Context, asked: PurposeStartAsked): Preparing =>
  async (...looked) => {
    const [facts, { root, asMe }] = looked;
    const onto = purposeOnto(facts, asked, asMe);
    if (!onto.success) return onto;
    const branch: BranchName = purposeBranch(asked.slice);
    const none = { plan: null, source: null };
    const given = { branch, onto: onto.data, plan: null, planBlob: null, from: null };
    const again = againFor(looked, given);
    if (!again.success) return again;
    const at = await ontoCommitOf(ctx, root, onto.data);
    if (!at.success) return at;
    return succeeded({ ...none, branch, onto: onto.data, ontoCommit: at.data, again: again.data });
  };
