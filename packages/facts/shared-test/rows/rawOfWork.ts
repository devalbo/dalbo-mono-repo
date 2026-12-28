import { AT, REPO, COMMIT, BLOB, ID, SLICE, BRANCH, type RawRows } from "./rawFields.ts";

/** The rows about work: slices, plans, merges, and what's said about a row. */
export const RAW_OF_WORK: RawRows<
  | "sliceAdded"
  | "sliceStateSet"
  | "sliceOwnerSet"
  | "sliceStartedOnBranch"
  | "sliceWorkflowSet"
  | "branchMergedIntoSlice"
  | "planPartWritten"
  | "planApproved"
  | "workDone"
  | "workAccepted"
  | "mergeRequested"
  | "mergeReviewAsked"
  | "mergeReviewed"
  | "rowLabelled"
  | "rowBlocked"
  | "rowUnblocked"
  | "rowSettled"
  | "referenceAttached"
> = {
  sliceAdded: {
    repoId: REPO,
    atTime: AT,
    sliceId: SLICE,
    sliceName: "the 36 kinds of row",
    parentSliceId: "slice-003a2",
  },
  sliceStateSet: {
    repoId: REPO,
    atTime: AT,
    sliceId: SLICE,
    sliceState: "building",
    stateReason: "picked-up",
    atCommit: null,
    note: null,
  },
  sliceOwnerSet: {
    repoId: REPO,
    atTime: AT,
    sliceId: SLICE,
    sliceOwner: "cl-vk7",
    note: "the builder",
  },
  sliceStartedOnBranch: {
    repoId: REPO,
    atTime: AT,
    sliceId: SLICE,
    sliceBranchName: BRANCH,
    startsFromBranchName: "slice-003a2-format-release",
    docLocation: "docs/dalbo/plans/slice-003a2a-facts.md",
    docBlob: BLOB,
    planDraftedIn: null,
  },
  sliceWorkflowSet: {
    repoId: REPO,
    atTime: AT,
    sliceId: SLICE,
    workflowName: "standard",
    workflowsBlob: BLOB,
    guardsBlob: null,
    changedBecause: null,
  },
  branchMergedIntoSlice: {
    repoId: REPO,
    atTime: AT,
    sliceId: SLICE,
    mergedInBranchName: "slice-003a2-format-release",
  },
  planPartWritten: {
    repoId: REPO,
    atTime: AT,
    sliceId: SLICE,
    planPartName: "implementation",
    docLocation: "implementation.md",
    docBlob: BLOB,
    planAuthor: "cl-vk7",
  },
  planApproved: {
    repoId: REPO,
    atTime: AT,
    sliceId: SLICE,
    planPartName: "verification",
    docBlob: BLOB,
    atCommit: COMMIT,
  },
  workDone: {
    repoId: REPO,
    atTime: AT,
    sliceId: SLICE,
    workPart: "build",
    sliceBranchName: BRANCH,
    atCommit: COMMIT,
    checkRunId: null,
    noCheckRunReason: "runs-not-recorded-yet",
    stillOpen: null,
    saidInSlikId: null,
  },
  workAccepted: {
    repoId: REPO,
    atTime: AT,
    sliceId: SLICE,
    sliceBranchName: BRANCH,
    atCommit: COMMIT,
    checkRunId: ID,
    noCheckRunReason: null,
    stillOpen: "the timings",
    saidInSlikId: ID,
  },
  mergeRequested: {
    repoId: REPO,
    atTime: AT,
    sliceId: SLICE,
    sliceBranchName: BRANCH,
    atCommit: COMMIT,
    mergeRisk: "high",
    checkRunId: null,
    noCheckRunReason: "docs-only",
    behindBecause: null,
    note: null,
  },
  mergeReviewAsked: { atTime: AT, mergeRequestId: ID, reviewerAsked: "cl-rp1", askedBecause: null },
  mergeReviewed: {
    atTime: AT,
    mergeRequestId: ID,
    readFromCommit: COMMIT,
    atCommit: COMMIT,
    reviewVerdict: "approved-with-findings",
    docLocation: "reviews/by-cl-rp1.md",
    docBlob: BLOB,
    note: null,
  },
  rowLabelled: {
    atTime: AT,
    aboutKind: "slikHighlighted",
    aboutId: ID,
    label: "nit",
    labelsBlob: BLOB,
    labelledAtEntry: true,
    labelledBecause: null,
  },
  rowBlocked: {
    atTime: AT,
    blockedKind: "sliceAdded",
    blockedId: ID,
    blockedByKind: "sliceAdded",
    blockedById: ID,
    blockedBecause: null,
  },
  rowUnblocked: { atTime: AT, blockId: ID, unblockedBecause: "it landed" },
  rowSettled: {
    atTime: AT,
    aboutKind: "rowLabelled",
    aboutId: ID,
    settledHow: "fixed",
    fixedInCommit: COMMIT,
    movedToSliceId: null,
    duplicatesId: null,
    settledBecause: null,
  },
  referenceAttached: {
    atTime: AT,
    aboutKind: "sliceAdded",
    aboutId: ID,
    referenceLocation: "https://example.com/x",
    referenceBlob: null,
    referenceSaysWhat: "the design",
  },
};
