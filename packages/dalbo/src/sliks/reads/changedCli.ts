import { type ShownWords, shownWords } from "dalbo-brands";
import type { Context } from "#src/adapters/ports.ts";
import type { FilePath, DalboFacts, RepoId, RowsRead } from "dalbo-facts";
import { refuse, PASSED } from "#src/cli/args.ts";
import { ofRepo } from "#src/commands/factRows.ts";
import { succeeded } from "#src/commands/result.ts";
import { type ReadArgs, withStore } from "#src/commands/storeAccess.ts";
import { timeSaid } from "#src/pages/templates/sliks.ts";
import { agentAsked, selfNotYou, type Who } from "#src/sliks/agentAsked.ts";
import { type Changed, changed, type SliceRows } from "#src/sliks/queries/changed.ts";
import type { LookedFor } from "#src/sliks/queries/since.ts";
import { runsOf, runsWaiting, toldTo } from "./looks.ts";

/**
 * `dalbo slices --changed <agent>|--self` (slice-012d, Design 5; the contract's answers 2 and 26):
 * each fact of the agent's slices since its last look, a line each, oldest first.
 */

/** A change as answer 2 words it. */
const changeSaid = (change: Changed[number]["change"]) => {
  if (change.kind === "state") return `state set to ${change.state}`;
  if (change.kind === "owner") return `owner set to ${change.owner}`;
  if (change.kind === "note") return `note: ${change.note}`;
  if (change.kind === "started") return `started on ${change.branch}`;
  return change.factKind;
};

/** What `--changed` shows: a line a change, or `no change to your slices`. */
export const changedShown = (lines: Changed): ShownWords =>
  shownWords(
    lines.length === 0
      ? "no change to your slices"
      : lines
          .map(
            (line) =>
              `  ${line.slice}: ${changeSaid(line.change)} by ${line.by ?? "no one signed"} at ${timeSaid(line.at, true)} UTC`,
          )
          .join("\n"),
  );

/** The kinds a slice's rows are. */
type SliceKind = keyof SliceRows;
export const SLICE_KINDS: readonly SliceKind[] = [
  "sliceAdded",
  "sliceStateSet",
  "sliceOwnerSet",
  "sliceStartedOnBranch",
  "sliceWorkflowSet",
  "branchMergedIntoSlice",
];

/** Every row of the repo's slices: the view's four, and the two it doesn't read. */
export const sliceRowsOf = (rows: RowsRead<DalboFacts, SliceKind>, repoId: RepoId): SliceRows => ({
  sliceAdded: ofRepo(rows.list("sliceAdded"), repoId),
  sliceStateSet: ofRepo(rows.list("sliceStateSet"), repoId),
  sliceOwnerSet: ofRepo(rows.list("sliceOwnerSet"), repoId),
  sliceStartedOnBranch: ofRepo(rows.list("sliceStartedOnBranch"), repoId),
  sliceWorkflowSet: ofRepo(rows.list("sliceWorkflowSet"), repoId),
  branchMergedIntoSlice: ofRepo(rows.list("branchMergedIntoSlice"), repoId),
});

/** `slices --changed`, run: `--self` said back first, then the changes since the agent's last look. */
export const showChanged = async (
  ctx: Context,
  cwd: FilePath,
  args: ReadArgs,
  who: Who,
  looks: LookedFor,
): Promise<ReturnType<typeof refuse>> => {
  const asked = agentAsked(ctx, "slices", who);
  if (!asked.success) return refuse(ctx, asked.error);
  const { agent, said } = asked.data;
  if (said !== null) ctx.print(shownWords(said));
  const read = await withStore(ctx, cwd, args, async (store, { me, repoId }) => {
    const mismatch = selfNotYou("slices", asked.data, me);
    if (mismatch !== null) return mismatch;
    const { rows, first } = await store.readOnly({
      begins: "after-the-write-under-way",
      first: () => runsWaiting(ctx, repoId),
      kinds: [...SLICE_KINDS, "commandRan"],
    });
    const told = toldTo(ctx, runsOf(rows, first, repoId))(agent, looks);
    return succeeded(changed(sliceRowsOf(rows, repoId), agent, told));
  });
  if (!read.success) return refuse(ctx, read.error);
  ctx.print(shownWords(`${said === null ? "" : "\n"}${changedShown(read.data)}`));
  return PASSED;
};
