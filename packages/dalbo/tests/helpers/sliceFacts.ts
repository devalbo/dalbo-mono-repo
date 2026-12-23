import { FACTS, type DalboFacts, type FactOf } from "../../src/facts/schema.ts";
import { repoIdSchema } from "../../src/facts/storeWhere.ts";
import { type Commit, commitSchema } from "../../src/facts/sliceSchema.ts";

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

/** A slice as `slice add` writes it. */
export const sliceAddedFact = (
  fields: Partial<Record<keyof FactOf<DalboFacts, "sliceAdded">, unknown>> = {},
) => ({
  type: "sliceAdded" as const,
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
  fields: Partial<Record<keyof FactOf<DalboFacts, "sliceStateSet">, unknown>> = {},
) => ({
  type: "sliceStateSet" as const,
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
  fields: Partial<Record<keyof FactOf<DalboFacts, "sliceOwnerSet">, unknown>> = {},
) => ({
  type: "sliceOwnerSet" as const,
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
  fields: Partial<Record<keyof FactOf<DalboFacts, "sliceStartedOnBranch">, unknown>> = {},
) => ({
  type: "sliceStartedOnBranch" as const,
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
