# Slices

A piece of work: added, owned, started, and where it stands.

Part of [the data](README.md), which has the rules, the fixed lists and the types.

- **`sliceAdded`:** A new slice or subslice.
- **`sliceStateSet`:** It moved to this state. The latest stands.
- **`sliceOwnerSet`:** Who sees it through. The latest stands.
- **`sliceStartedOnBranch`:** Work on it began.
- **`sliceWorkflowSet`:** Which workflow it follows.
- **`branchMergedIntoSlice`:** A branch it needed, merged into its own.

```mermaid
erDiagram
  sliceAdded ||--o{ sliceAdded : "parent of"
  sliceAdded ||--o{ sliceStateSet : "stands at"
  sliceAdded ||--o{ sliceOwnerSet : "seen through by"
  sliceAdded ||--o| sliceStartedOnBranch : "started"
  sliceAdded ||--o{ sliceWorkflowSet : "follows"
  sliceAdded ||--o{ branchMergedIntoSlice : "takes in"
  sliceAdded ||--o{ rowBlocked : "waits on"
  sliceAdded {
    SliceId sliceId "slice-003a"
    SliceName sliceName
    SliceId parentSliceId "or none"
  }
  sliceStateSet {
    SliceId sliceId
    SliceState sliceState "one its workflow has"
    StateReason stateReason "or none, from a list"
    Commit atCommit "or none, where it landed"
    NoteFreeText note "or none"
  }
  sliceOwnerSet {
    SliceId sliceId
    AgentName sliceOwner
    NoteFreeText note "or none"
  }
  sliceStartedOnBranch {
    SliceId sliceId
    BranchName sliceBranchName
    BranchName startsFromBranchName
    DocLocation docLocation "or none, its plan"
    Blob docBlob "or none, with docLocation"
    PlanSource planDraftedIn "or none, the file it was given as, from the repo root, or its name alone outside it"
  }
  sliceWorkflowSet {
    SliceId sliceId
    WorkflowName workflowName
    Blob workflowsBlob "the workflows file, exactly"
    Blob guardsBlob "or none"
    BecauseFreeText changedBecause "or none"
  }
  branchMergedIntoSlice {
    SliceId sliceId
    BranchName mergedInBranchName
  }
```

## What waits on what

A slice waiting on another is a `rowBlocked`, as anything that waits is ([what's said about a row](said-about-rows.md)); devalbo, 2026-12-13: "add the dependencies between slices
now... these can also be based in observations or raised as nits". Where somebody's words are what showed it, the words are highlighted about that `rowBlocked`, so why it's there is
read in what was said. A slice is free when each it waits on has landed, which is worked out.
