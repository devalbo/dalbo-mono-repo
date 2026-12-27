import { commandLine, lineBreak, message, value } from "@optique/core/message";
import type { Context } from "../adapters/ports.ts";
import {
  type FilePath,
  agentNameSchema,
  noteFreeTextSchema,
  type Agent,
  type Note,
  type PlanPath,
  type Purpose,
  type SliceId,
  type SliceName,
  sliceNameSchema,
  nextChildId,
  nextTopId,
  parentOf,
  purposeChild,
  type DalboFacts,
  type FactOf,
} from "dalbo-facts";
import { newestFirst, ofRepo } from "./factRows.ts";
import { type CommandResult, failed, succeeded } from "./result.ts";
import { type CheckedWrite, checkAndWrite } from "#src/commands/signed/signedCommand.ts";
import type { Signed } from "./signing.ts";
import { SLICE_KINDS, sliceFactsIn, type SliceFacts, type SliceKind } from "./sliceView.ts";
import type { WriteArgs } from "./storeAccess.ts";
import { NAME_ASKED, optionNamed, suggested } from "../catalog/said.ts";

/** Every slice id this repo's slice rows name: added, set or started. */
export const knownIds = (facts: SliceFacts): ReadonlySet<SliceId> =>
  new Set(
    [
      ...facts.sliceAdded,
      ...facts.sliceStateSet,
      ...facts.sliceOwnerSet,
      ...facts.sliceStartedOnBranch,
    ].map((each) => each.sliceId),
  );

/** The slices that were added (`dalbo slice add`): only these can be a parent, assigned, or set. */
export const addedIds = (facts: Pick<SliceFacts, "sliceAdded">): ReadonlySet<SliceId> =>
  new Set(facts.sliceAdded.map((each) => each.sliceId));

/** What `dalbo slice add` was given. */
export interface SliceAsked {
  /** `--parent`: the slice it's part of; null for a slice at the top. */
  readonly parent: SliceId | null;
  /** `--purpose`: the parent's subslice for it (slice-003a2a, Design 6); null for any other. */
  readonly purpose: Purpose | null;
  /** `--name`; none only with `--purpose`, named from its parent. */
  readonly name: SliceName | null;
  /** `--plan`, taken out (slice-003a2a): given, it's refused, saying what to do. */
  readonly plan: PlanPath | null;
  /** `--owner`: assigned in the same write (slice-012c, item 160); null for none. */
  readonly owner: Agent | null;
}

/** Where a new slice goes, and what it's called. */
interface Placed {
  readonly id: SliceId;
  readonly name: SliceName;
}

/**
 * A purpose subslice's name when none is given (devalbo, 2026-12-13: "Optional, filled in"):
 * `<purpose>: <its parent's name>`, or `<purpose> of <its parent>` should that be over the maximum.
 */
const purposeNameOf = (facts: SliceFacts, parent: SliceId, purpose: Purpose): SliceName => {
  const named = facts.sliceAdded
    .filter((each) => each.sliceId === parent)
    .toSorted(newestFirst)
    .map((each) => sliceNameSchema.safeParse(`${purpose}: ${each.sliceName}`))
    .find((each) => each.success)?.data;
  return named ?? sliceNameSchema.parse(`${purpose} of ${parent}`);
};

/**
 * A purpose subslice's place (slice-003a2a, Design 6): its parent's id, then the purpose after a
 * dot. One of each under a slice (devalbo: "yes, until it becomes a real world issue"), and never
 * under a purpose subslice, whose parts are that purpose's already.
 */
const purposePlaced = (
  facts: SliceFacts,
  purpose: Purpose,
  { parent, name }: SliceAsked,
): CommandResult<Placed> => {
  if (parent === null) {
    return failed(
      "VALUE_INVALID",
      message`${optionNamed("purpose")} takes ${optionNamed("parent")}: a purpose subslice is one part of a slice's work${lineBreak()}give ${optionNamed("parent")} with the slice it's for`,
    );
  }
  if (!addedIds(facts).has(parent)) {
    return failed(
      "SLICE_NOT_FOUND",
      message`no slice ${value(parent)} to be the parent${lineBreak()}add it first, then its ${value(purpose)} subslice`,
    );
  }
  const child = purposeChild(parent, purpose);
  if (child === null) {
    return failed(
      "SLICE_INVALID",
      message`${value(parent)} is under a purpose already, and its parts are that purpose's too${lineBreak()}leave out ${optionNamed("purpose")}: ${commandLine(suggested("slice add", [NAME_ASKED, ["parent", parent]]))}`,
    );
  }
  return knownIds(facts).has(child)
    ? failed(
        "SLICE_INVALID",
        message`${value(parent)} has its ${value(purpose)} subslice already, ${value(child)}${lineBreak()}split its work into parts under it: ${commandLine(suggested("slice add", [NAME_ASKED, ["parent", child]]))}`,
      )
    : succeeded({ id: child, name: name ?? purposeNameOf(facts, parent, purpose) });
};

/**
 * Where a new slice goes, by the scheme and never given (devalbo, 2026-12-05: "don't accept ID
 * when adding... subslice ID should be generated based on rule scheme"): the next number, or the
 * parent's next child, or with a purpose its subslice for it. The parent must have been added; a
 * slice without a purpose must be named.
 */
const placedFor = (facts: SliceFacts, asked: SliceAsked): CommandResult<Placed> => {
  const { parent, purpose, name } = asked;
  if (purpose !== null) {
    return purposePlaced(facts, purpose, asked);
  }
  if (name === null) {
    return failed(
      "VALUE_INVALID",
      message`no name for the slice${lineBreak()}give ${optionNamed("name")}; only a purpose subslice, added with ${optionNamed("purpose")}, is named from its parent`,
    );
  }
  const known = knownIds(facts);
  if (parent === null) {
    return succeeded({ id: nextTopId(known), name });
  }
  if (!addedIds(facts).has(parent)) {
    return failed(
      "SLICE_NOT_FOUND",
      message`no slice ${value(parent)} to be the parent${lineBreak()}add it first, or leave out ${optionNamed("parent")} for a slice at the top`,
    );
  }
  const child = nextChildId(parent, known);
  return child === null
    ? failed(
        "SLICE_INVALID",
        message`${value(parent)} has all its children already${lineBreak()}add it at the top, or under another slice with ${optionNamed("parent")}`,
      )
    : succeeded({ id: child, name });
};

/**
 * `slice add --plan`, refused (slice-003a2a, implementation 1): a slice's plan is recorded by its
 * start, and `sliceAdded` has none. The option is still read, so it's refused saying what to do.
 */
const planTakenOut = (plan: PlanPath): CommandResult<never> =>
  failed(
    "VALUE_INVALID",
    message`${optionNamed("plan")} is taken out: a slice's plan, ${value(plan)}, is recorded by its start${lineBreak()}add it without ${optionNamed("plan")}, then start it: ${commandLine(suggested("slice start", ["<slice>", ["plan-from", plan]]))}`,
  );

/** What `dalbo slice add` wrote: the fact, the slice's new id, and its owner's fact with `--owner`. */
export interface Added extends Signed {
  readonly slice: SliceId;
  readonly owned: Signed | null;
}

/** A new slice's row, and its owner's: its id is the next there is once it's written, and never one read before. */
const adding = (asked: SliceAsked): CheckedWrite<SliceKind, null, Placed, SliceId> => ({
  kinds: SLICE_KINDS,
  first: () => Promise.resolve(null),
  check: ({ rows, who: { repoId } }) =>
    Promise.resolve(placedFor(sliceFactsIn(rows, repoId), asked)),
  make: ({ id, name }, { at, repoId }) => {
    const of = { repoId, atTime: at, sliceId: id };
    const added: FactOf<DalboFacts> = {
      type: "sliceAdded",
      ...of,
      sliceName: name,
      parentSliceId: parentOf(id),
    };
    if (asked.owner === null) return Promise.resolve({ facts: [added], extra: id });
    const sliceOwner = agentNameSchema.parse(asked.owner);
    const owned: FactOf<DalboFacts> = { type: "sliceOwnerSet", ...of, sliceOwner, note: null };
    return Promise.resolve({ facts: [added, owned], extra: id });
  },
});

/**
 * `dalbo slice add`: a new slice and its name (`sliceAdded`; a plan comes with its start, and
 * `--plan` is refused: slice-003a2a). It takes the next id: the next number, or with `--parent`
 * the parent's next child (a letter under a number, a number under a letter), or with `--purpose`
 * too its subslice for that purpose. No id is taken from the command line, so one can't be added
 * twice. With `--owner`, its `sliceOwnerSet` in the same write, both kept or neither (item 160).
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
  const signed = await checkAndWrite(ctx, { from, args }, adding(asked));
  if (!signed.success) return signed;
  const [added, owned = null] = signed.data.signed;
  return succeeded({ ...added, slice: signed.data.extra, owned });
};

/** What `dalbo slice assign` was given. */
export interface AssignAsked {
  readonly slice: SliceId;
  readonly agent: Agent;
  readonly note: Note | null;
}

/** `dalbo slice assign <slice> <agent>`: who builds it; the slice must have been added. */
export const assignSlice = async (
  ctx: Context,
  from: FilePath,
  args: WriteArgs,
  asked: AssignAsked,
): Promise<CommandResult<Signed>> => {
  const signed = await checkAndWrite(ctx, { from, args }, assigning(asked));
  return signed.success ? succeeded(signed.data.signed[0]) : signed;
};

/** Its one row, once the slice is found to have been added. */
const assigning = (asked: AssignAsked): CheckedWrite<"sliceAdded", null, null, null> => ({
  kinds: ["sliceAdded"],
  first: () => Promise.resolve(null),
  check: ({ rows, who: { repoId, asMe } }) =>
    Promise.resolve(
      addedIds({ sliceAdded: ofRepo(rows.list("sliceAdded"), repoId) }).has(asked.slice)
        ? succeeded(null)
        : failed(
            "SLICE_NOT_FOUND",
            message`no slice ${value(asked.slice)}${lineBreak()}add it before assigning it: ${commandLine(suggested("slice add", [NAME_ASKED], asMe))}`,
          ),
    ),
  make: (_, { at, repoId }) => {
    const set: FactOf<DalboFacts> = {
      type: "sliceOwnerSet",
      repoId,
      atTime: at,
      sliceId: asked.slice,
      sliceOwner: agentNameSchema.parse(asked.agent),
      note: asked.note === null ? null : noteFreeTextSchema.parse(asked.note),
    };
    return Promise.resolve({ facts: [set], extra: null });
  },
});
