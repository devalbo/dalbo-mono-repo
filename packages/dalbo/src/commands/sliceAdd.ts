import { shownWords } from "dalbo-brands";
import type { Context, FilePath } from "../adapters/ports.ts";
import type { Agent, Note, PlanPath, Repo, SliceId, SliceName } from "../facts/sliceSchema.ts";
import { type CommandResult, failed, succeeded } from "./result.ts";
import { type Signed, signAndWrite } from "./signing.ts";
import { nextChildId, nextTopId, parentOf } from "./sliceIds.ts";
import { type SliceFacts, sliceFactsOf } from "./sliceView.ts";
import { listEither, type WriteArgs, type WriteStores } from "./storeAccess.ts";

/** This repo's slice facts in either store: so the next id is past the highest in both. */
export const factsInEither = (stores: WriteStores, repo: Repo): Promise<SliceFacts> =>
  sliceFactsOf((type) => listEither(stores, type), repo);

/** Every slice id this repo's slice facts name: added or updated. */
const knownIds = (facts: SliceFacts): ReadonlySet<SliceId> =>
  new Set([
    ...facts.slice.map((each) => each.slice),
    ...facts.sliceUpdate.map((each) => each.slice),
  ]);

/** The slices that were added (`dalbo slice add`): only these can be a parent, assigned, or set. */
export const addedIds = (facts: SliceFacts): ReadonlySet<SliceId> =>
  new Set(facts.slice.map((each) => each.slice));

/** What `slice add` was asked for: an id or none (the next), and a parent or none. */
interface IdAsked {
  readonly slice: SliceId | null;
  readonly parent: SliceId | null;
}

/** The id a new slice takes, or the one given, checked against its parent. */
const idFor = (facts: SliceFacts, asked: IdAsked): CommandResult<SliceId> => {
  const parent = asked.slice === null ? asked.parent : parentOf(asked.slice);
  if (asked.slice !== null && asked.parent !== null && asked.parent !== parent) {
    return failed(
      "SLICE_INVALID",
      shownWords(`${asked.slice}'s parent is ${parent ?? "none"}, by its id; leave --parent out`),
    );
  }
  if (parent !== null && !addedIds(facts).has(parent)) {
    return failed(
      "SLICE_NOT_FOUND",
      shownWords(`no slice ${parent} to be the parent: add it first`),
    );
  }
  if (asked.slice !== null) {
    return succeeded(asked.slice);
  }
  const known = knownIds(facts);
  if (parent === null) {
    return succeeded(nextTopId(known));
  }
  const child = nextChildId(parent, known);
  return child === null
    ? failed("SLICE_INVALID", shownWords(`${parent} has all its children already`))
    : succeeded(child);
};

/** What `dalbo slice add` was given. */
export interface SliceAsked extends IdAsked {
  readonly name: SliceName;
  readonly plan: PlanPath | null;
}

/** What `dalbo slice add` wrote: the fact, and the slice's id, new or given. */
export interface Added extends Signed {
  readonly slice: SliceId;
}

/**
 * `dalbo slice add`: a slice and its name (and plan). Without an id it takes the next one: the next
 * number, or with `--parent` the parent's next child (a letter under a number, a number under a
 * letter). Given an id, it's that slice, defined again to change its name or plan; its parent,
 * read from its id, must have been added.
 */
export const defineSlice = async (
  ctx: Context,
  from: FilePath,
  args: WriteArgs,
  asked: SliceAsked,
): Promise<CommandResult<Added>> => {
  const signed = await signAndWrite(ctx, from, args, async ({ at, repo, stores }) => {
    const chosen = idFor(await factsInEither(stores, repo), asked);
    return chosen.success
      ? succeeded({
          type: "slice",
          repo,
          slice: chosen.data,
          name: asked.name,
          parent: parentOf(chosen.data),
          plan: asked.plan,
          at,
        })
      : chosen;
  });
  return signed.success ? succeeded({ ...signed.data, slice: signed.data.fact.slice }) : signed;
};

/** What `dalbo slice assign` was given. */
export interface AssignAsked {
  readonly slice: SliceId;
  readonly agent: Agent;
  readonly note: Note | null;
}

/** `dalbo slice assign <slice> <agent>`: who builds it; the slice must have been added. */
export const assignSlice = (
  ctx: Context,
  from: FilePath,
  args: WriteArgs,
  asked: AssignAsked,
): Promise<CommandResult<Signed>> =>
  signAndWrite(ctx, from, args, async ({ at, repo, stores }) =>
    addedIds(await factsInEither(stores, repo)).has(asked.slice)
      ? succeeded({
          type: "sliceUpdate",
          repo,
          slice: asked.slice,
          state: null,
          owner: asked.agent,
          note: asked.note,
          at,
        })
      : failed(
          "SLICE_NOT_FOUND",
          shownWords(`no slice ${asked.slice}: add it before assigning it`),
        ),
  );
