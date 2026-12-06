import type { Context, FilePath } from "../adapters/ports.ts";
import type { DalboFacts, FactType, StoredOf } from "../facts/schema.ts";
import type {
  Agent,
  Blob,
  BranchName,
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

/** How a slice started (`slice start`): its branch and its plan, and when it was decided. */
export interface SliceStart {
  readonly branch: BranchName;
  readonly plan: PlanPath;
  readonly planBlob: Blob;
  readonly at: FactTime;
}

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
  readonly state: SliceState | null;
  readonly owner: Agent | null;
  readonly note: Note | null;
  /** When any of its facts was last written. */
  readonly at: FactTime;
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
}

/** A slice's group, made the first time one of its facts is seen; every group has a fact. */
const groupsOf = (facts: SliceFacts): ReadonlyMap<SliceId, SliceGroup> => {
  const groups = new Map<SliceId, SliceGroup>();
  const groupFor = (id: SliceId, at: FactTime): SliceGroup => {
    const group = groups.get(id) ?? { definitions: [], updates: [], starts: [], at };
    groups.set(id, group);
    group.at = group.at.localeCompare(at) < 0 ? at : group.at;
    return group;
  };
  for (const definition of facts.slice) {
    groupFor(definition.slice, definition.at).definitions.push(definition);
  }
  for (const update of facts.sliceUpdate) {
    groupFor(update.slice, update.at).updates.push(update);
  }
  for (const start of facts.sliceStarted) {
    groupFor(start.slice, start.at).starts.push(start);
  }
  return groups;
};

/**
 * How a slice started: its first start, as a slice starts once and `slice start` refuses another;
 * should two be written anyway (two stores, two machines), the first decision is the one that holds.
 */
const startOf = (starts: readonly StoredOf<DalboFacts, "sliceStarted">[]): SliceStart | null => {
  const first = starts.toSorted(newestFirst).at(-1);
  return first === undefined
    ? null
    : { branch: first.branch, plan: first.plan, planBlob: first.planBlob, at: first.at };
};

/**
 * One slice, from its group: its newest definition, each field's newest update, and its start,
 * whose plan is the slice's once it has started.
 */
const viewOf = (id: SliceId, group: SliceGroup): SliceView => {
  const [definition] = group.definitions.toSorted(newestFirst);
  const updates = group.updates.toSorted(newestFirst);
  const started = startOf(group.starts);
  return {
    slice: id,
    name: definition?.name ?? null,
    parent: definition?.parent ?? null,
    plan: started?.plan ?? definition?.plan ?? null,
    started,
    state: latestOf(updates, "state"),
    owner: latestOf(updates, "owner"),
    note: latestOf(updates, "note"),
    at: group.at,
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

/** `dalbo slices`: every slice as it is now, or those in a state or with an owner. */
export const listSlices = async (
  ctx: Context,
  from: FilePath,
  args: ReadArgs,
  filter: SliceFilter,
): Promise<CommandResult<readonly SliceView[]>> => {
  const facts = await withReadStore(ctx, from, args, (store, repo) =>
    sliceFactsOf(store.list, repo),
  );
  return facts.success
    ? succeeded(
        viewSlices(facts.data).filter(
          (view) =>
            (filter.state === null || view.state === filter.state) &&
            (filter.owner === null || view.owner === filter.owner),
        ),
      )
    : facts;
};
