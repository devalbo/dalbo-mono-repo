import type { Context } from "../adapters/ports.ts";
import type { LINK_KINDS } from "../facts/coordSchema.ts";
import type { FactStore } from "../facts/store.ts";
import { ofRepo, type Signed, signAndWrite } from "./coord.ts";
import type { StoreArgs } from "./facts.ts";
import { type CommandResult, failed, succeeded } from "./result.ts";
import { areaDrawn } from "./areas.ts";
import { cycleOf } from "./sliceGraph.ts";
import { nextChildId, nextTopId, parentOf } from "./sliceIds.ts";
import { sliceFactsOf, viewSlices } from "./slices.ts";

type LinkKind = (typeof LINK_KINDS)[number];

/**
 * The slice writes that check the board first: adding a slice (its id taken or checked), linking
 * one to what it waits on (no loops), and assigning one.
 */

/** Every slice id this repo's slice facts name: added, updated, linked, placed or waited on. */
const knownIds = async (store: FactStore, repo: string): Promise<Set<string>> => {
  const facts = await sliceFactsOf(store, repo);
  return new Set([
    ...facts.slice.map((each) => each.slice),
    ...facts.sliceUpdate.map((each) => each.slice),
    ...facts.sliceLink.flatMap((each) =>
      each.kind === "waits-on" ? [each.slice, each.target] : [each.slice],
    ),
    ...facts.roadmapPlaced.map((each) => each.slice),
  ]);
};

/** The slices that were added (`dalbo slice add`): only these can be waited on, or be a parent. */
const addedIds = async (store: FactStore, repo: string): Promise<Set<string>> =>
  new Set(ofRepo(await store.list("slice"), repo).map((each) => each.slice));

/** The id a new slice takes, or the one given, checked against its parent. */
const idFor = async (
  store: FactStore,
  repo: string,
  asked: { readonly slice?: string; readonly parent?: string },
): Promise<CommandResult<string>> => {
  const added = await addedIds(store, repo);
  const parent = asked.slice === undefined ? (asked.parent ?? null) : parentOf(asked.slice);
  if (asked.slice !== undefined && asked.parent !== undefined && asked.parent !== parent) {
    return failed(
      "SLICE_INVALID",
      `${asked.slice}'s parent is ${parent ?? "none"}, by its id; leave --parent out`,
    );
  }
  if (parent !== null && !added.has(parent)) {
    return failed("SLICE_NOT_FOUND", `no slice ${parent} to be the parent: add it first`);
  }
  if (asked.slice !== undefined) {
    return succeeded(asked.slice);
  }
  const known = await knownIds(store, repo);
  const id = parent === null ? nextTopId(known) : nextChildId(parent, known);
  return id === null
    ? failed("SLICE_INVALID", `${String(parent)} has 26 children already: a-z are all taken`)
    : succeeded(id);
};

/** What `dalbo slice add` wrote: the fact, and the slice's id, new or given. */
export interface Added extends Signed {
  readonly slice: string;
}

/**
 * `dalbo slice add`: a slice and its name (and plan). Without an id it takes the next one: the next
 * number, or with `--parent` the parent's next child (a letter under a number, a number under a
 * letter). Given an id, it's that slice, defined again
 * to change its name or plan; its parent, read from its id, must have been added.
 */
export const defineSlice = async (
  ctx: Context,
  from: string,
  args: StoreArgs,
  slice: {
    readonly slice?: string;
    readonly name?: string;
    readonly parent?: string;
    readonly plan?: string;
  },
): Promise<CommandResult<Added>> => {
  let id = "";
  const signed = await signAndWrite(ctx, from, args, async ({ at, repo, store }) => {
    const chosen = await idFor(store, repo, slice);
    if (!chosen.success) {
      return chosen;
    }
    id = chosen.data;
    return succeeded({
      type: "slice",
      repo,
      slice: id,
      name: slice.name,
      parent: parentOf(id),
      plan: slice.plan ?? null,
      at,
    });
  });
  return signed.success ? succeeded({ ...signed.data, slice: id }) : signed;
};

/** Why a slice can't wait on `target`: it isn't an added slice, or the wait would close a loop. */
const waitRefused = async (
  store: FactStore,
  repo: string,
  slice: string,
  target: string,
): Promise<CommandResult<null>> => {
  const added = await addedIds(store, repo);
  const missing = [slice, target].find((id) => !added.has(id));
  if (missing !== undefined) {
    return failed("SLICE_NOT_FOUND", `no slice ${missing}: add it before linking it`);
  }
  const views = viewSlices(await sliceFactsOf(store, repo));
  const waits = new Map(views.map((view) => [view.slice, view.waitsOn]));
  const loop = cycleOf(waits, added, slice, target);
  return loop === null
    ? succeeded(null)
    : failed(
        "SLICE_CYCLE",
        `${slice} can't wait on ${target}: that closes a loop, ${loop.join(" → ")} (a parent waits on its children)`,
      );
};

/** Why a link can't be made: a wait on what isn't a slice or closes a loop, or an area not drawn. */
const linkRefused = (
  store: FactStore,
  repo: string,
  link: {
    readonly slice?: string;
    readonly kind: LinkKind;
    readonly target?: string;
    readonly remove: boolean;
  },
): Promise<CommandResult<null>> => {
  if (link.remove || link.slice === undefined || link.target === undefined) {
    return Promise.resolve(succeeded(null));
  }
  return link.kind === "waits-on"
    ? waitRefused(store, repo, link.slice, link.target)
    : areaDrawn(store, repo, link.target);
};

/**
 * `dalbo slice link`: what a slice waits on (another slice, added, with no loop), or the package it
 * affects; or, with `--remove`, no longer.
 */
export const linkSlice = (
  ctx: Context,
  from: string,
  args: StoreArgs,
  link: {
    readonly slice?: string;
    readonly kind: LinkKind;
    readonly target?: string;
    readonly remove: boolean;
  },
): Promise<CommandResult<Signed>> =>
  signAndWrite(ctx, from, args, async ({ at, repo, store }) => {
    const checked = await linkRefused(store, repo, link);
    return checked.success
      ? succeeded({
          type: "sliceLink",
          repo,
          slice: link.slice,
          kind: link.kind,
          target: link.target,
          action: link.remove ? "remove" : "add",
          at,
        })
      : checked;
  });

/** `dalbo slice assign <slice> <agent>`: who builds it; the slice must have been added. */
export const assignSlice = (
  ctx: Context,
  from: string,
  args: StoreArgs,
  given: { readonly slice?: string; readonly agent?: string; readonly note?: string },
): Promise<CommandResult<Signed>> =>
  signAndWrite(ctx, from, args, async ({ at, repo, store }) =>
    given.slice !== undefined && !(await addedIds(store, repo)).has(given.slice)
      ? failed("SLICE_NOT_FOUND", `no slice ${given.slice}: add it before assigning it`)
      : succeeded({
          type: "sliceUpdate",
          repo,
          slice: given.slice,
          state: null,
          owner: given.agent,
          note: given.note ?? null,
          at,
        }),
  );
