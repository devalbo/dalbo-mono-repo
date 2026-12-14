import { commandLine, lineBreak, message, optionName, value } from "@optique/core/message";
import type { Context, FilePath } from "../adapters/ports.ts";
import { agentNameSchema, noteFreeTextSchema } from "../facts/kinds/brands.ts";
import type { Agent, Note, PlanPath, SliceId, SliceName } from "../facts/sliceSchema.ts";
import type { RepoId } from "../facts/storeWhere.ts";
import { type CommandResult, failed, succeeded } from "./result.ts";
import { type Signed, signAndWrite, signAndWriteWith } from "./signing.ts";
import { nextChildId, nextTopId, parentOf } from "./sliceIds.ts";
import { type SliceFacts, sliceFactsOf } from "./sliceView.ts";
import type { FactStore } from "../facts/store.ts";
import type { DalboFacts } from "../facts/schema.ts";
import type { WriteArgs } from "./storeAccess.ts";

/** This repo's slice rows in the store: both stores, agreeing, under `DevParityStore`. */
export const factsIn = (store: FactStore<DalboFacts>, repoId: RepoId): Promise<SliceFacts> =>
  sliceFactsOf(store.list, repoId);

/** Every slice id this repo's slice rows name: added, set or started. */
const knownIds = (facts: SliceFacts): ReadonlySet<SliceId> =>
  new Set(
    [
      ...facts.sliceAdded,
      ...facts.sliceStateSet,
      ...facts.sliceOwnerSet,
      ...facts.sliceStartedOnBranch,
    ].map((each) => each.sliceId),
  );

/** The slices that were added (`dalbo slice add`): only these can be a parent, assigned, or set. */
export const addedIds = (facts: SliceFacts): ReadonlySet<SliceId> =>
  new Set(facts.sliceAdded.map((each) => each.sliceId));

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
  /** `--plan`, taken out (slice-003a2a): given, it's refused, saying what to do. */
  readonly plan: PlanPath | null;
}

/**
 * `slice add --plan`, refused (slice-003a2a, implementation 1): a slice's plan is recorded by its
 * start, and `sliceAdded` has none. The option is still read, so it's refused saying what to do.
 */
const planTakenOut = (plan: PlanPath): CommandResult<never> =>
  failed(
    "VALUE_INVALID",
    message`${optionName("--plan")} is taken out: a slice's plan, ${value(plan)}, is recorded by its start${lineBreak()}add it without ${optionName("--plan")}, then start it: ${commandLine(`pnpm dalbo slice start <slice> --plan-from ${plan}`)}`,
  );

/** What `dalbo slice add` wrote: the fact, and the slice's new id. */
export interface Added extends Signed {
  readonly slice: SliceId;
}

/**
 * `dalbo slice add`: a new slice and its name (`sliceAdded`; a plan comes with its start, and
 * `--plan` is refused: slice-003a2a). It takes the next id: the next number,
 * or with `--parent` the parent's next child (a letter under a number, a number under a letter).
 * No id is taken from the command line, so one can't be added twice.
 */
export const defineSlice = async (
  ctx: Context,
  from: FilePath,
  args: WriteArgs,
  asked: SliceAsked,
): Promise<CommandResult<Added>> => {
  if (asked.plan !== null) {
    return planTakenOut(asked.plan);
  }
  const signed = await signAndWriteWith(ctx, from, args, async ({ at, repoId, store }) => {
    const id = idFor(await factsIn(store, repoId), asked);
    return id.success
      ? succeeded({
          facts: [
            {
              type: "sliceAdded",
              repoId,
              atTime: at,
              sliceId: id.data,
              sliceName: asked.name,
              parentSliceId: parentOf(id.data),
            },
          ] as const,
          extra: id.data,
        })
      : id;
  });
  return signed.success
    ? succeeded({ ...signed.data.signed[0], slice: signed.data.extra })
    : signed;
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
  signAndWrite(ctx, from, args, async ({ at, asMe, repoId, store }) =>
    addedIds(await factsIn(store, repoId)).has(asked.slice)
      ? succeeded({
          type: "sliceOwnerSet",
          repoId,
          atTime: at,
          sliceId: asked.slice,
          sliceOwner: agentNameSchema.parse(asked.agent),
          note: asked.note === null ? null : noteFreeTextSchema.parse(asked.note),
        })
      : failed(
          "SLICE_NOT_FOUND",
          message`no slice ${value(asked.slice)}${lineBreak()}add it before assigning it: ${commandLine(`pnpm dalbo slice add --name "<name>"${asMe}`)}`,
        ),
  );
