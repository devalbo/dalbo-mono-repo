import { commandLine, lineBreak, message, optionName, value } from "@optique/core/message";
import type { Context, FilePath } from "../adapters/ports.ts";
import type { Agent, Note, PlanPath, Repo, SliceId, SliceName } from "../facts/sliceSchema.ts";
import { type CommandResult, failed, succeeded } from "./result.ts";
import { type Signed, signAndWrite } from "./signing.ts";
import { nextChildId, nextTopId, parentOf } from "./sliceIds.ts";
import { type SliceFacts, sliceFactsOf } from "./sliceView.ts";
import type { FactStore } from "../facts/store.ts";
import type { DalboFacts } from "../facts/schema.ts";
import type { WriteArgs } from "./storeAccess.ts";

/** This repo's slice facts in the store: both stores, agreeing, under `DevParityStore`. */
export const factsIn = (store: FactStore<DalboFacts>, repo: Repo): Promise<SliceFacts> =>
  sliceFactsOf(store.list, repo);

/** Every slice id this repo's slice facts name: added or updated. */
const knownIds = (facts: SliceFacts): ReadonlySet<SliceId> =>
  new Set([
    ...facts.slice.map((each) => each.slice),
    ...facts.sliceUpdate.map((each) => each.slice),
  ]);

/** The slices that were added (`dalbo slice add`): only these can be a parent, assigned, or set. */
export const addedIds = (facts: SliceFacts): ReadonlySet<SliceId> =>
  new Set(facts.slice.map((each) => each.slice));

/** Where `slice add` puts the new slice: at the top, or under a parent. */
interface IdAsked {
  readonly parent: SliceId | null;
}

/**
 * The id a new slice takes, by the scheme and never given (devalbo, 2026-12-05: "don't accept ID
 * when adding... subslice ID should be generated based on rule scheme"): the next number, or the
 * parent's next child. The parent must have been added.
 */
const idFor = (facts: SliceFacts, { parent }: IdAsked): CommandResult<SliceId> => {
  const known = knownIds(facts);
  if (parent === null) {
    return succeeded(nextTopId(known));
  }
  if (!addedIds(facts).has(parent)) {
    return failed(
      "SLICE_NOT_FOUND",
      message`no slice ${value(parent)} to be the parent${lineBreak()}add it first, or leave out ${optionName("--parent")} for a slice at the top`,
    );
  }
  const child = nextChildId(parent, known);
  return child === null
    ? failed(
        "SLICE_INVALID",
        message`${value(parent)} has all its children already${lineBreak()}add it at the top, or under another slice with ${optionName("--parent")}`,
      )
    : succeeded(child);
};

/** What `dalbo slice add` was given. */
export interface SliceAsked extends IdAsked {
  readonly name: SliceName;
  readonly plan: PlanPath | null;
}

/** What `dalbo slice add` wrote: the fact, and the slice's new id. */
export interface Added extends Signed {
  readonly slice: SliceId;
}

/**
 * `dalbo slice add`: a new slice and its name (and plan). It takes the next id: the next number,
 * or with `--parent` the parent's next child (a letter under a number, a number under a letter).
 * No id is taken from the command line, so one can't be added twice.
 */
export const defineSlice = async (
  ctx: Context,
  from: FilePath,
  args: WriteArgs,
  asked: SliceAsked,
): Promise<CommandResult<Added>> => {
  const signed = await signAndWrite(ctx, from, args, async ({ at, repo, store }) => {
    const chosen = idFor(await factsIn(store, repo), asked);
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
  signAndWrite(ctx, from, args, async ({ at, asMe, repo, store }) =>
    addedIds(await factsIn(store, repo)).has(asked.slice)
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
          message`no slice ${value(asked.slice)}${lineBreak()}add it before assigning it: ${commandLine(`pnpm dalbo slice add --name "<name>"${asMe}`)}`,
        ),
  );
