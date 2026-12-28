import type { FieldValue } from "#src/basics/fieldValue.ts";
import { FACTS, type DalboFacts, type FactOf, type FactType } from "#src/schema.ts";
import { repoIdSchema } from "#src/stores/storeWhere.ts";
import { type Commit, commitSchema } from "#src/kinds/brands.ts";

/**
 * The slice rows as the commands write them (slice-003a2a), each parsed, so every field is
 * branded; `fields` override. Version 1's are in `v1Facts.ts`.
 */

/** The fake repo's first commit, and its moniker's fallback, the first 12 of it. */
export const ROOT_COMMIT: Commit = commitSchema.parse("0123456789abcdef0123456789abcdef01234567");

/** The fake repo's id: its first commit's start, as `storeWhereOf` makes it. */
export const REPO_ID = repoIdSchema.parse(ROOT_COMMIT.slice(0, 12));

/** What a row about slice-001 in the fake repo holds. */
const OF_SLICE_001 = { repoId: REPO_ID, sliceId: "slice-001" };

/** What a test gives in place of a kind's own fields, before the kind's schema reads it. */
type Changes<T extends FactType<DalboFacts>> = Partial<
  Readonly<Record<keyof FactOf<DalboFacts, T>, FieldValue | undefined>>
>;

/** A slice as `slice add` writes it. */
export const sliceAddedFact = (
  fields: Changes<"sliceAdded"> = {},
): FactOf<DalboFacts, "sliceAdded"> => ({
  type: "sliceAdded",
  ...FACTS.sliceAdded.parse({
    ...OF_SLICE_001,
    sliceName: "promote the minimum from the archive",
    parentSliceId: null,
    atTime: "2026-12-05T23:10:39.894Z",
    ...fields,
  }),
});

/** A slice's state as `slice set --state` writes it. */
export const stateSetFact = (
  fields: Changes<"sliceStateSet"> = {},
): FactOf<DalboFacts, "sliceStateSet"> => ({
  type: "sliceStateSet",
  ...FACTS.sliceStateSet.parse({
    ...OF_SLICE_001,
    sliceState: "building",
    stateReason: null,
    atCommit: null,
    note: null,
    atTime: "2026-12-05T23:12:20.614Z",
    ...fields,
  }),
});

/** A slice's owner as `slice assign` or `slice set --owner` writes it. */
export const ownerSetFact = (
  fields: Changes<"sliceOwnerSet"> = {},
): FactOf<DalboFacts, "sliceOwnerSet"> => ({
  type: "sliceOwnerSet",
  ...FACTS.sliceOwnerSet.parse({
    ...OF_SLICE_001,
    sliceOwner: "clanker-d-albo-1",
    note: null,
    atTime: "2026-12-05T23:12:20.614Z",
    ...fields,
  }),
});

/** A slice started as `slice start` writes it. */
export const sliceStartedOnBranchFact = (
  fields: Changes<"sliceStartedOnBranch"> = {},
): FactOf<DalboFacts, "sliceStartedOnBranch"> => ({
  type: "sliceStartedOnBranch",
  ...FACTS.sliceStartedOnBranch.parse({
    ...OF_SLICE_001,
    sliceBranchName: "slice-001-promote-the-minimum",
    startsFromBranchName: "main",
    docLocation: "docs/dalbo/plans/slice-001-promote-the-minimum.md",
    docBlob: "89abcdef0123456789abcdef0123456789abcdef",
    planDraftedIn: "/tmp/plans/promote.md",
    atTime: "2026-12-05T23:11:02.117Z",
    ...fields,
  }),
});
