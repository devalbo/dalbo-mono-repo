import { shownWords } from "dalbo-brands";
import type { Context } from "../../adapters/ports.ts";
import type { FilePath } from "../../facts/basics/paths.ts";
import { refuse, PASSED } from "../../cli/args.ts";
import { ofRepo } from "../../commands/factRows.ts";
import { succeeded } from "../../commands/result.ts";
import { sliceFactsOf } from "../../commands/sliceView.ts";
import { type ReadArgs, withStore } from "../../commands/storeAccess.ts";
import type { DalboFacts } from "../../facts/schema.ts";
import type { FactStore } from "../../facts/store.ts";
import type { RepoId } from "../../facts/storeWhere.ts";
import { timeSaid } from "../../pages/templates/sliks.ts";
import { agentAsked, selfNotYou, type Who } from "../agentAsked.ts";
import { type Changed, changed, type SliceRows } from "../queries/changed.ts";
import { type LookedFor, sinceOf } from "../queries/since.ts";
import { runsIn } from "./looks.ts";

/**
 * `dalbo slices --changed <agent>|--self` (slice-012d, Design 5; the contract's answers 2 and 26):
 * each fact of the agent's slices since its last look, a line each, oldest first.
 */

/** A change as answer 2 words it. */
const changeSaid = ({ change }: Changed[number]): string => {
  if (change.kind === "state") return `state set to ${change.state}`;
  if (change.kind === "owner") return `owner set to ${change.owner}`;
  if (change.kind === "note") return `note: ${change.note}`;
  if (change.kind === "started") return `started on ${change.branch}`;
  return change.factKind;
};

/** What `--changed` shows: a line a change, or `no change to your slices`. */
export const changedShown = (lines: Changed): string =>
  lines.length === 0
    ? "no change to your slices"
    : lines
        .map(
          (line) =>
            `  ${line.slice}: ${changeSaid(line)} by ${line.by ?? "no one signed"} at ${timeSaid(line.at)} UTC`,
        )
        .join("\n");

/** Every row of the repo's slices: the view's four, and the two it doesn't read. */
export const sliceRowsIn = async (
  store: FactStore<DalboFacts>,
  repoId: RepoId,
): Promise<SliceRows> => ({
  ...(await sliceFactsOf(store.list, repoId)),
  sliceWorkflowSet: ofRepo(await store.list("sliceWorkflowSet"), repoId),
  branchMergedIntoSlice: ofRepo(await store.list("branchMergedIntoSlice"), repoId),
});

/** `slices --changed`, run: `--self` said back first, then the changes since the agent's last look. */
export const showChanged = async (
  ctx: Context,
  cwd: FilePath,
  args: ReadArgs,
  who: Who,
  looks: LookedFor,
): Promise<number> => {
  const asked = agentAsked(ctx, "slices", who);
  if (!asked.success) return refuse(ctx, asked.error);
  const { agent, said } = asked.data;
  if (said !== null) ctx.print(shownWords(said));
  const read = await withStore(ctx, cwd, args, async (store, { me, repoId }) => {
    const mismatch = selfNotYou("slices", asked.data, me);
    if (mismatch !== null) return mismatch;
    const since = sinceOf(await runsIn(ctx, store, repoId), agent, looks);
    return succeeded(changed(await sliceRowsIn(store, repoId), agent, since));
  });
  if (!read.success) return refuse(ctx, read.error);
  ctx.print(shownWords(`${said === null ? "" : "\n"}${changedShown(read.data)}`));
  return PASSED;
};
