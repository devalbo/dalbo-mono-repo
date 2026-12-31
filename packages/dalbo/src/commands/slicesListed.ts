import type { Context } from "#src/adapters/ports.ts";
import {
  type Agent,
  type Blob,
  type FilePath,
  filePathSchema,
  type PlanPath,
  type SliceState,
} from "dalbo-facts";
import { type CommandResult, succeeded } from "./result.ts";
import {
  type BranchSeen,
  ENDED,
  type SliceStart,
  type SliceView,
  sliceFactsOf,
  viewSlices,
} from "./sliceView.ts";
import { type ReadArgs, withStore } from "./storeAccess.ts";

/** Which slices `dalbo slices` shows: in a state, with an owner, both, or all (null: any). */
export interface SliceFilter {
  readonly state: SliceState | null;
  readonly owner: Agent | null;
}

/** What a started slice's branch holds, from what version control finds on it. */
const branchSeenOf = async (
  ctx: Context,
  root: FilePath,
  start: SliceStart,
  plan: { readonly path: PlanPath; readonly blob: Blob },
): Promise<BranchSeen> => {
  const found = await ctx.branches.sliceStart(root, start.branch, start.onto);
  if (found.kind === "missing") {
    return { kind: "not-made" };
  }
  if (found.kind === "empty") {
    const has = await ctx.history.has(root, start.onto, filePathSchema.parse(plan.path));
    return has ? { kind: "merged" } : { kind: "no-commit" };
  }
  if (found.kind === "onto-missing") {
    return found;
  }
  const added = found.added.find((file) => file.path === plan.path);
  return added === undefined
    ? { kind: "other-plan", commit: found.commit, added: found.added }
    : { kind: "made", changed: added.blob !== plan.blob };
};

/**
 * A view with what its branch holds, when it's started with a plan and still open; a start with no
 * plan has no first commit to tell (a purpose's, part 6).
 */
const withBranch = async (ctx: Context, root: FilePath, view: SliceView): Promise<SliceView> => {
  const { started, state } = view;
  if (started === null || started.plan === null) return view;
  if (state !== null && ENDED.includes(state)) return view;
  const branch = await branchSeenOf(ctx, root, started, started.plan);
  return { ...view, branch };
};

/** `dalbo slices`: every slice as it is now, or those in a state or with an owner. */
export const listSlices = async (
  ctx: Context,
  from: FilePath,
  args: ReadArgs,
  filter: SliceFilter,
): Promise<CommandResult<readonly SliceView[]>> => {
  const read = await withStore(ctx, from, args, async (store, { repoId, root }) => {
    const facts = await sliceFactsOf(store.list, repoId);
    return succeeded({ facts, root });
  });
  if (!read.success) {
    return read;
  }
  const shown = viewSlices(read.data.facts).filter(
    (view) =>
      (filter.state === null || view.state === filter.state) &&
      (filter.owner === null || view.owner === filter.owner),
  );
  const all = await Promise.all(shown.map((view) => withBranch(ctx, read.data.root, view)));
  return succeeded(all);
};
