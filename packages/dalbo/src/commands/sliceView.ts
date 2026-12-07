import type { AddedFile, Context, FilePath } from "../adapters/ports.ts";
import type { DalboFacts, FactType, StoredOf } from "../facts/schema.ts";
import type {
  Agent,
  Blob,
  BranchName,
  Commit,
  FactTime,
  Note,
  PlanPath,
  Repo,
  SliceId,
  SliceName,
  SliceState,
} from "../facts/sliceSchema.ts";
import { newestFirst, ofRepo } from "./factRows.ts";
import { type CommandResult, succeeded } from "./result.ts";
import { type ReadArgs, withReadStore } from "./storeAccess.ts";

/** How a slice started (`slice start`): its branch, the one it starts on, its plan, and when. */
export interface SliceStart {
  readonly branch: BranchName;
  readonly onto: BranchName;
  readonly plan: PlanPath;
  readonly planBlob: Blob;
  readonly at: FactTime;
}

/**
 * What a started slice's branch holds, as `Code` finds it (Design §3): its first commit adding a
 * file at the plan's path (`made`; `changed` when that file's hash isn't the start's, which is
 * normal: slice-002a1's plan, Design 8); not there (`not-made`); there with no commit of its own
 * (`no-commit`), or none because it's merged into the branch it started on, which holds the plan
 * (`merged`, Design 12); its first commit not adding the plan's path (`other-plan`); or the branch
 * it started on gone, so there's nothing to tell its first commit by (`onto-missing`). Not running
 * the git commands is the maintainer's bug, and dalbo says so (devalbo, 2026-12-06: "if i didn't
 * run the git command to get to the next place, that's a bug that happens to be my fault").
 */
export type BranchSeen =
  | { readonly kind: "made"; readonly changed: boolean }
  | { readonly kind: "not-made" }
  | { readonly kind: "no-commit" }
  | { readonly kind: "merged" }
  | { readonly kind: "onto-missing" }
  | { readonly kind: "other-plan"; readonly commit: Commit; readonly added: readonly AddedFile[] };

/**
 * A slice as its facts make it now: the working copy's view (commands/slices.ts), cut to the slice
 * facts. Its links, children, what blocks it and its place on the roadmap come back with the facts
 * they're made from.
 */
export interface SliceView {
  readonly slice: SliceId;
  /** Null for a slice only updated, never added. */
  readonly name: SliceName | null;
  readonly parent: SliceId | null;
  /** The started plan once there is one (slice-002's plan, Design §1); before, `slice add`'s. */
  readonly plan: PlanPath | null;
  /** How it started; null before `slice start`. */
  readonly started: SliceStart | null;
  /** What its branch holds, for a started slice still open; null otherwise, or not looked at. */
  readonly branch: BranchSeen | null;
  readonly state: SliceState | null;
  readonly owner: Agent | null;
  readonly note: Note | null;
  /** When any of its facts was last written. */
  readonly at: FactTime;
  /** Who wrote it last: the author `slices` puts in a write it suggests, given none of its own. */
  readonly writer: Agent | null;
}

/** The facts slices are made from. */
export interface SliceFacts {
  readonly slice: readonly StoredOf<DalboFacts, "slice">[];
  readonly sliceUpdate: readonly StoredOf<DalboFacts, "sliceUpdate">[];
  readonly sliceStarted: readonly StoredOf<DalboFacts, "sliceStarted">[];
}

/** Lists a fact type: one store's `list`, or both stores' (`listEither`). */
export type Lister = <T extends FactType<DalboFacts>>(
  type: T,
) => Promise<readonly StoredOf<DalboFacts, T>[]>;

/** This repo's slice facts. */
export const sliceFactsOf = async (list: Lister, repo: Repo): Promise<SliceFacts> => ({
  slice: ofRepo(await list("slice"), repo),
  sliceUpdate: ofRepo(await list("sliceUpdate"), repo),
  sliceStarted: ofRepo(await list("sliceStarted"), repo),
});

/** The newest non-null value of one field among a slice's updates, newest first. */
const latestOf = <K extends "state" | "owner" | "note">(
  updates: readonly StoredOf<DalboFacts, "sliceUpdate">[],
  key: K,
): StoredOf<DalboFacts, "sliceUpdate">[K] =>
  updates.find((update) => update[key] !== null)?.[key] ?? null;

/** The state a slice is in now: its newest update that set one; null before any did. */
export const stateOf = (facts: SliceFacts, id: SliceId): SliceState | null =>
  latestOf(facts.sliceUpdate.filter((each) => each.slice === id).toSorted(newestFirst), "state");

/** One slice's facts, newest first, and when the newest was written. */
interface SliceGroup {
  readonly definitions: StoredOf<DalboFacts, "slice">[];
  readonly updates: StoredOf<DalboFacts, "sliceUpdate">[];
  readonly starts: StoredOf<DalboFacts, "sliceStarted">[];
  at: FactTime;
  writer: Agent | null;
}

/** A slice's group, made the first time one of its facts is seen; every group has a fact. */
const groupsOf = (facts: SliceFacts): ReadonlyMap<SliceId, SliceGroup> => {
  const groups = new Map<SliceId, SliceGroup>();
  const groupFor = (
    id: SliceId,
    { at, author }: { readonly at: FactTime; readonly author: Agent | null },
  ): SliceGroup => {
    const group = groups.get(id) ?? {
      definitions: [],
      updates: [],
      starts: [],
      at,
      writer: author,
    };
    groups.set(id, group);
    if (group.at.localeCompare(at) < 0) {
      group.at = at;
      group.writer = author;
    }
    return group;
  };
  for (const definition of facts.slice) {
    groupFor(definition.slice, definition).definitions.push(definition);
  }
  for (const update of facts.sliceUpdate) {
    groupFor(update.slice, update).updates.push(update);
  }
  for (const start of facts.sliceStarted) {
    groupFor(start.slice, start).starts.push(start);
  }
  return groups;
};

/**
 * A slice's first start, from its starts: one rule for `slice start`'s check and `slices`' view
 * (slice-002a1's plan, Design 9; devalbo: "consolidate it!"). A slice starts once and `slice start`
 * refuses another; should two be written anyway (two stores, two machines), the first holds.
 */
export const firstStartOf = (
  starts: readonly StoredOf<DalboFacts, "sliceStarted">[],
  slice: SliceId,
): StoredOf<DalboFacts, "sliceStarted"> | null =>
  starts
    .filter((each) => each.slice === slice)
    .toSorted(newestFirst)
    .at(-1) ?? null;

/** How a slice started, from its first start. */
const startOf = (first: StoredOf<DalboFacts, "sliceStarted"> | null): SliceStart | null =>
  first === null
    ? null
    : {
        branch: first.branch,
        onto: first.onto,
        plan: first.plan,
        planBlob: first.planBlob,
        at: first.at,
      };

/**
 * One slice, from its group: its newest definition, each field's newest update, and its start,
 * whose plan is the slice's once it has started.
 */
const viewOf = (id: SliceId, group: SliceGroup): SliceView => {
  const [definition] = group.definitions.toSorted(newestFirst);
  const updates = group.updates.toSorted(newestFirst);
  const started = startOf(firstStartOf(group.starts, id));
  return {
    slice: id,
    name: definition?.name ?? null,
    parent: definition?.parent ?? null,
    plan: started?.plan ?? definition?.plan ?? null,
    started,
    branch: null,
    state: latestOf(updates, "state"),
    owner: latestOf(updates, "owner"),
    note: latestOf(updates, "note"),
    at: group.at,
    writer: group.writer,
  };
};

/** Every slice its facts name, as they make it now, by id (slice-2 before slice-10). */
export const viewSlices = (facts: SliceFacts): readonly SliceView[] =>
  [...groupsOf(facts)]
    .toSorted(([a], [b]) => a.localeCompare(b, "en", { numeric: true }))
    .map(([id, group]) => viewOf(id, group));

/** Which slices `dalbo slices` shows: in a state, with an owner, both, or all (null: any). */
export interface SliceFilter {
  readonly state: SliceState | null;
  readonly owner: Agent | null;
}

/** The states a slice ends in: its branch may be gone, and isn't looked at. */
export const ENDED: readonly SliceState[] = ["landed-on-parent", "landed-on-main", "dropped"];

/** What a started slice's branch holds, from what `Code` finds on it. */
const branchSeenOf = async (
  ctx: Context,
  root: FilePath,
  start: SliceStart,
): Promise<BranchSeen> => {
  const found = await ctx.code.sliceStart(root, start.branch, start.onto);
  if (found.kind === "missing") {
    return { kind: "not-made" };
  }
  if (found.kind === "empty") {
    return (await ctx.code.holds(root, start.onto, start.plan))
      ? { kind: "merged" }
      : { kind: "no-commit" };
  }
  if (found.kind === "onto-missing") {
    return found;
  }
  const plan = found.added.find((file) => file.path === start.plan);
  return plan === undefined
    ? { kind: "other-plan", commit: found.commit, added: found.added }
    : { kind: "made", changed: plan.blob !== start.planBlob };
};

/** A view with what its branch holds, when it's started and still open. */
const withBranch = async (ctx: Context, root: FilePath, view: SliceView): Promise<SliceView> =>
  view.started === null || (view.state !== null && ENDED.includes(view.state))
    ? view
    : { ...view, branch: await branchSeenOf(ctx, root, view.started) };

/** `dalbo slices`: every slice as it is now, or those in a state or with an owner. */
export const listSlices = async (
  ctx: Context,
  from: FilePath,
  args: ReadArgs,
  filter: SliceFilter,
): Promise<CommandResult<readonly SliceView[]>> => {
  const read = await withReadStore(ctx, from, args, async (store, { repo, root }) => ({
    facts: await sliceFactsOf(store.list, repo),
    root,
  }));
  if (!read.success) {
    return read;
  }
  const shown = viewSlices(read.data.facts).filter(
    (view) =>
      (filter.state === null || view.state === filter.state) &&
      (filter.owner === null || view.owner === filter.owner),
  );
  return succeeded(await Promise.all(shown.map((view) => withBranch(ctx, read.data.root, view))));
};
