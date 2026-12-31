import { z } from "zod";

/**
 * Slices as their facts make them, pure, with no port reached (slice-003a3, part 8): what `slices`
 * shows and the JSON store's pages render. `dalbo slices` itself is `slicesListed.ts`.
 */
import type { Inferred } from "dalbo-brands";
import type { AddedFile } from "#src/adapters/ports.ts";
import {
  type NoteFreeText,
  type Timestamp,
  type DalboFacts,
  type FactType,
  type RowsRead,
  type StoredOf,
  type Agent,
  agentSchema,
  type Blob,
  blobSchema,
  type BranchName,
  type Commit,
  type PlanPath,
  planPathSchema,
  SLICE_STATES,
  type SliceId,
  type SliceName,
  type SliceState,
  type RepoId,
} from "dalbo-facts";
import { newestFirst, ofRepo } from "./factRows.ts";

/** How a slice started (`slice start`): its branch, the one it starts on, its plan, and when. */
export interface SliceStart {
  readonly branch: BranchName;
  readonly onto: BranchName;
  /** Its plan, at its path with its blob; null for a start with no plan (a purpose's, part 6). */
  readonly plan: { readonly path: PlanPath; readonly blob: Blob } | null;
  readonly at: Timestamp;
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
  /** The started plan once there is one (slice-002's plan, Design §1); none before. */
  readonly plan: PlanPath | null;
  /** How it started; null before `slice start`. */
  readonly started: SliceStart | null;
  /** What its branch holds, for a started slice still open; null otherwise, or not looked at. */
  readonly branch: BranchSeen | null;
  readonly state: SliceState | null;
  readonly owner: Agent | null;
  readonly note: NoteFreeText | null;
  /** When any of its rows was last written. */
  readonly at: Timestamp;
  /** When it was first added; null for a slice only updated. */
  readonly added: Timestamp | null;
}

/** The rows slices are made from (slice-003a2a): each kind of a slice's own. */
export interface SliceFacts {
  readonly sliceAdded: readonly StoredOf<DalboFacts, "sliceAdded">[];
  readonly sliceStateSet: readonly StoredOf<DalboFacts, "sliceStateSet">[];
  readonly sliceOwnerSet: readonly StoredOf<DalboFacts, "sliceOwnerSet">[];
  readonly sliceStartedOnBranch: readonly StoredOf<DalboFacts, "sliceStartedOnBranch">[];
}

/** Lists a fact type: the store's `list`. */
export type Lister = <T extends FactType<DalboFacts>>(
  type: T,
) => Promise<readonly StoredOf<DalboFacts, T>[]>;

const sliceKindSchema = z.enum([
  "sliceAdded",
  "sliceStateSet",
  "sliceOwnerSet",
  "sliceStartedOnBranch",
]);
export type SliceKind = Inferred<typeof sliceKindSchema>;
/** The kinds a slice is made from. */
export const SLICE_KINDS: readonly SliceKind[] = sliceKindSchema.options;

/** This repo's slice rows, of those a command has read. */
export const sliceFactsIn = (
  rows: RowsRead<DalboFacts, SliceKind>,
  repoId: RepoId,
): SliceFacts => ({
  sliceAdded: ofRepo(rows.list("sliceAdded"), repoId),
  sliceStateSet: ofRepo(rows.list("sliceStateSet"), repoId),
  sliceOwnerSet: ofRepo(rows.list("sliceOwnerSet"), repoId),
  sliceStartedOnBranch: ofRepo(rows.list("sliceStartedOnBranch"), repoId),
});

/** This repo's slice rows, listed. */
export const sliceFactsOf = async (list: Lister, repoId: RepoId): Promise<SliceFacts> => {
  const added = await list("sliceAdded");
  const states = await list("sliceStateSet");
  const owners = await list("sliceOwnerSet");
  const started = await list("sliceStartedOnBranch");
  return {
    sliceAdded: ofRepo(added, repoId),
    sliceStateSet: ofRepo(states, repoId),
    sliceOwnerSet: ofRepo(owners, repoId),
    sliceStartedOnBranch: ofRepo(started, repoId),
  };
};

/**
 * A state as the moves know it: one of version 1's six, which every repo's list holds until its
 * own (slice-003a); a word off them is none the moves know.
 */
const movesState = (word: StoredOf<DalboFacts, "sliceStateSet">["sliceState"]): SliceState | null =>
  SLICE_STATES.find((state) => state === word) ?? null;

/** A slice's newest state set; null before any was. */
const newestState = (sets: readonly StoredOf<DalboFacts, "sliceStateSet">[]): SliceState | null => {
  const [newest] = sets.toSorted(newestFirst);
  return newest === undefined ? null : movesState(newest.sliceState);
};

/** The state a slice is in now: its newest state set; null before any was. */
export const stateOf = (facts: SliceFacts, id: SliceId): SliceState | null =>
  newestState(facts.sliceStateSet.filter((each) => each.sliceId === id));

/** One slice's rows, and when the newest was written. */
interface SliceGroup {
  readonly added: StoredOf<DalboFacts, "sliceAdded">[];
  readonly states: StoredOf<DalboFacts, "sliceStateSet">[];
  readonly owners: StoredOf<DalboFacts, "sliceOwnerSet">[];
  readonly starts: StoredOf<DalboFacts, "sliceStartedOnBranch">[];
  at: Timestamp;
}

/** A slice's group, made the first time one of its rows is seen; every group has a row. */
const groupsOf = (facts: SliceFacts): ReadonlyMap<SliceId, SliceGroup> => {
  const groups = new Map<SliceId, SliceGroup>();
  const groupFor = (id: SliceId, atTime: Timestamp): SliceGroup => {
    const group = groups.get(id) ?? { added: [], states: [], owners: [], starts: [], at: atTime };
    groups.set(id, group);
    if (group.at.localeCompare(atTime) < 0) {
      group.at = atTime;
    }
    return group;
  };
  for (const row of facts.sliceAdded) groupFor(row.sliceId, row.atTime).added.push(row);
  for (const row of facts.sliceStateSet) groupFor(row.sliceId, row.atTime).states.push(row);
  for (const row of facts.sliceOwnerSet) groupFor(row.sliceId, row.atTime).owners.push(row);
  for (const row of facts.sliceStartedOnBranch) groupFor(row.sliceId, row.atTime).starts.push(row);
  return groups;
};

/**
 * A slice's first start, from its starts: one rule for `slice start`'s check and `slices`' view
 * (slice-002a1's plan, Design 9; devalbo: "consolidate it!"). A slice starts once and `slice start`
 * refuses another; should two be written anyway (two stores, two machines), the first holds.
 */
export const firstStartOf = (
  starts: readonly StoredOf<DalboFacts, "sliceStartedOnBranch">[],
  slice: SliceId,
): StoredOf<DalboFacts, "sliceStartedOnBranch"> | null =>
  starts
    .filter((each) => each.sliceId === slice)
    .toSorted(newestFirst)
    .at(-1) ?? null;

/** A start's plan: its place and blob, both there or neither, as the kind holds them. */
const startedPlanSchema = z.object({ docLocation: planPathSchema, docBlob: blobSchema });

/** A start's plan, read as `slices` shows it; null for a start with none. */
const planOf = (start: StoredOf<DalboFacts, "sliceStartedOnBranch">): SliceStart["plan"] => {
  const plan = startedPlanSchema.safeParse(start);
  return plan.success ? { path: plan.data.docLocation, blob: plan.data.docBlob } : null;
};

/** How a slice started, from its first start. */
const startOf = (first: StoredOf<DalboFacts, "sliceStartedOnBranch"> | null): SliceStart | null =>
  first === null
    ? null
    : {
        branch: first.sliceBranchName,
        onto: first.startsFromBranchName,
        plan: planOf(first),
        at: first.atTime,
      };

/** The newest note on a slice's state or owner set; null when none has one. */
const noteOf = (group: SliceGroup): NoteFreeText | null =>
  [...group.states, ...group.owners].toSorted(newestFirst).find((row) => row.note !== null)?.note ??
  null;

/**
 * One slice, from its group: its newest added row, its newest state and owner, its newest note, and
 * its start, whose plan is the slice's once it has started.
 */
const viewOf = (id: SliceId, group: SliceGroup): SliceView => {
  const adds = group.added.toSorted(newestFirst);
  const [added] = adds;
  const [owner] = group.owners.toSorted(newestFirst);
  const started = startOf(firstStartOf(group.starts, id));
  return {
    slice: id,
    name: added?.sliceName ?? null,
    parent: added?.parentSliceId ?? null,
    plan: started?.plan?.path ?? null,
    started,
    branch: null,
    state: newestState(group.states),
    owner: owner === undefined ? null : agentSchema.parse(owner.sliceOwner),
    note: noteOf(group),
    at: group.at,
    added: adds.at(-1)?.atTime ?? null,
  };
};

/** Every slice its facts name, as they make it now, by id (slice-2 before slice-10). */
export const viewSlices = (facts: SliceFacts): readonly SliceView[] =>
  [...groupsOf(facts)]
    .toSorted(([a], [b]) => a.localeCompare(b, "en", { numeric: true }))
    .map(([id, group]) => viewOf(id, group));

/** The states a slice ends in: its branch may be gone, and isn't looked at. */
export const ENDED: readonly SliceState[] = ["landed-on-parent", "landed-on-main", "dropped"];

/** The slices that were added (`dalbo slice add`): only these can be a parent, assigned, or set. */
export const addedIds = (facts: Pick<SliceFacts, "sliceAdded">): ReadonlySet<SliceId> =>
  new Set(facts.sliceAdded.map((each) => each.sliceId));
