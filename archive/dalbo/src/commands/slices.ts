import type { Context } from "../adapters/ports.ts";
import type { LINK_KINDS, SLICE_STATES } from "../facts/coordSchema.ts";
import type { Stored } from "../facts/schema.ts";
import type { FactStore } from "../facts/store.ts";
import { newestFirst, ofRepo, plainly, type Signed, signAndWrite } from "./coord.ts";
import { type StoreArgs, withStore } from "./facts.ts";
import { type CommandResult, failed, succeeded } from "./result.ts";

type SliceState = (typeof SLICE_STATES)[number];
type LinkKind = (typeof LINK_KINDS)[number];

/** `dalbo slice set`: a slice's state, owner or note; what isn't given stays as it was. */
export const updateSlice = (
  ctx: Context,
  from: string,
  args: StoreArgs,
  update: {
    readonly slice?: string;
    readonly state?: string;
    readonly owner?: string;
    readonly note?: string;
  },
): Promise<CommandResult<Signed>> =>
  update.state === undefined && update.owner === undefined && update.note === undefined
    ? Promise.resolve(failed("NOTHING_TO_SET", "slice set: give --state, --owner or --note"))
    : signAndWrite(
        ctx,
        from,
        args,
        plainly(({ at, repo }) => ({
          type: "sliceUpdate",
          repo,
          slice: update.slice,
          state: update.state ?? null,
          owner: update.owner ?? null,
          note: update.note ?? null,
          at,
        })),
      );

/** `dalbo slice place`: a slice's place in the backlog, before another or last. */
export const placeSlice = (
  ctx: Context,
  from: string,
  args: StoreArgs,
  place: { readonly slice?: string; readonly before?: string },
): Promise<CommandResult<Signed>> =>
  signAndWrite(
    ctx,
    from,
    args,
    plainly(({ at, repo }) => ({
      type: "roadmapPlaced",
      repo,
      slice: place.slice,
      before: place.before ?? null,
      at,
    })),
  );

/** A slice as its facts make it now. */
export interface SliceView {
  readonly slice: string;
  /** Null for a slice only updated or linked, never added. */
  readonly name: string | null;
  readonly parent: string | null;
  readonly plan: string | null;
  readonly state: SliceState | null;
  readonly owner: string | null;
  readonly note: string | null;
  /** The slices it waits on, done or not. */
  readonly waitsOn: readonly string[];
  /**
   * What it waits for now: its waits not completed, then its children not completed or dropped
   * (a split slice is done when its parts are). While any is left, it's blocked.
   */
  readonly blockedBy: readonly string[];
  /** The slices that wait on it. */
  readonly blocks: readonly string[];
  /** Its children, by id: the slices one letter below it. */
  readonly children: readonly string[];
  /** Open (not completed or dropped) and waiting on nothing unfinished: it can be built now. */
  readonly ready: boolean;
  readonly affects: readonly string[];
  /** Its place on the roadmap, from 1; null when it was never placed. */
  readonly place: number | null;
  /** When any of its facts was last written. */
  readonly at: string;
}

/** The facts slices are made from. */
export interface SliceFacts {
  readonly slice: readonly Stored<"slice">[];
  readonly sliceUpdate: readonly Stored<"sliceUpdate">[];
  readonly sliceLink: readonly Stored<"sliceLink">[];
  readonly roadmapPlaced: readonly Stored<"roadmapPlaced">[];
}

/** This repo's slice facts, from the store. */
export const sliceFactsOf = async (store: FactStore, repo: string): Promise<SliceFacts> => ({
  slice: ofRepo(await store.list("slice"), repo),
  sliceUpdate: ofRepo(await store.list("sliceUpdate"), repo),
  sliceLink: ofRepo(await store.list("sliceLink"), repo),
  roadmapPlaced: ofRepo(await store.list("roadmapPlaced"), repo),
});

/** The roadmap's order: each placing, oldest first, takes the slice out and puts it before another (or last). */
export const roadmapOrder = (placings: readonly Stored<"roadmapPlaced">[]): readonly string[] =>
  placings
    .toSorted((a, b) => newestFirst(b, a))
    .reduce<readonly string[]>((order, { slice, before }) => {
      const without = order.filter((each) => each !== slice);
      const at = before === null ? -1 : without.indexOf(before);
      return at === -1 ? [...without, slice] : without.toSpliced(at, 0, slice);
    }, []);

/** A slice's links of one kind, now: each target's latest add or remove, kept if it's an add. */
const linked = (links: readonly Stored<"sliceLink">[], kind: LinkKind): readonly string[] => {
  const latest = new Map<string, Stored<"sliceLink">>();
  for (const link of links
    .filter((each) => each.kind === kind)
    .toSorted((a, b) => newestFirst(b, a))) {
    latest.set(link.target, link);
  }
  return [...latest.values()]
    .filter((link) => link.action === "add")
    .map((link) => link.target)
    .toSorted();
};

/** The newest non-null value of one field among a slice's updates. */
const latestOf = <K extends "state" | "owner" | "note">(
  updates: readonly Stored<"sliceUpdate">[],
  key: K,
): Stored<"sliceUpdate">[K] => updates.find((update) => update[key] !== null)?.[key] ?? null;

/** Each slice with what it blocks, its children, what it's blocked by, and whether it's ready. */
const withDependencies = (views: readonly SliceView[]): SliceView[] => {
  const states = new Map(views.map((view) => [view.slice, view.state]));
  return views.map((view): SliceView => {
    const children = views
      .filter((other) => other.parent === view.slice)
      .map((other) => other.slice)
      .toSorted();
    // A wait holds until its slice is completed; a child until it's completed or dropped.
    const blockedBy = [
      ...view.waitsOn.filter((id) => states.get(id) !== "completed"),
      ...children.filter((id) => states.get(id) !== "completed" && states.get(id) !== "dropped"),
    ];
    return {
      ...view,
      blockedBy,
      blocks: views.filter((other) => other.waitsOn.includes(view.slice)).map((o) => o.slice),
      children,
      ready: view.state !== "completed" && view.state !== "dropped" && blockedBy.length === 0,
    };
  });
};

/** Every slice its facts name, as they make it now, the roadmap first in its order, then by id. */
export const viewSlices = (facts: SliceFacts): readonly SliceView[] => {
  const order = roadmapOrder(facts.roadmapPlaced);
  const ids = new Set([
    ...facts.slice.map((each) => each.slice),
    ...facts.sliceUpdate.map((each) => each.slice),
    ...facts.sliceLink.map((each) => each.slice),
    ...order,
  ]);
  const views = [...ids].map((id): SliceView => {
    const definition = facts.slice.filter((each) => each.slice === id).toSorted(newestFirst)[0];
    const updates = facts.sliceUpdate.filter((each) => each.slice === id).toSorted(newestFirst);
    const links = facts.sliceLink.filter((each) => each.slice === id);
    const place = order.indexOf(id);
    const times = [definition, ...updates, ...links].flatMap((each) =>
      each === undefined ? [] : [each.at],
    );
    return {
      slice: id,
      name: definition?.name ?? null,
      parent: definition?.parent ?? null,
      plan: definition?.plan ?? null,
      state: latestOf(updates, "state"),
      owner: latestOf(updates, "owner"),
      note: latestOf(updates, "note"),
      waitsOn: linked(links, "waits-on"),
      blockedBy: [],
      blocks: [],
      children: [],
      ready: false,
      affects: linked(links, "affects"),
      place: place === -1 ? null : place + 1,
      at: times.toSorted().at(-1) ?? "",
    };
  });
  const linkedUp = withDependencies(views);
  return linkedUp.toSorted(
    (a, b) =>
      (a.place ?? Infinity) - (b.place ?? Infinity) ||
      a.slice.localeCompare(b.slice, "en", { numeric: true }),
  );
};

/** Which slices `dalbo slices` shows: by state, by owner, or all. */
export interface SliceFilter {
  readonly state?: string;
  readonly owner?: string;
}

/** `dalbo slices`: every slice as it is now, or those in a state or with an owner. */
export const listSlices = async (
  ctx: Context,
  from: string,
  args: StoreArgs,
  filter: SliceFilter,
): Promise<CommandResult<readonly SliceView[]>> => {
  const facts = await withStore(ctx, from, args, (store, repo) => sliceFactsOf(store, repo));
  return facts.success
    ? succeeded(
        viewSlices(facts.data).filter(
          (view) =>
            (filter.state === undefined || view.state === filter.state) &&
            (filter.owner === undefined || view.owner === filter.owner),
        ),
      )
    : facts;
};
