# Merges

A branch offered for merging, and what its reviewers answer.

Part of [the data](README.md), which has the rules, the fixed lists and the types.

- **`mergeRequested`:** This branch, at this commit, is ready.
- **`mergeReviewAsked`:** This reviewer is asked to look.
- **`mergeReviewed`:** A reviewer answers.

```mermaid
erDiagram
  sliceAdded ||--o{ mergeRequested : "offered"
  mergeRequested ||--o{ mergeReviewAsked : "who is asked"
  mergeRequested ||--o{ mergeReviewed : "answered"
  mergeRequested {
    SliceId sliceId
    BranchName sliceBranchName
    Commit atCommit
    MergeRisk mergeRisk "low, medium or high"
    RunId checkRunId "or none"
    NoCheckRunReason noCheckRunReason "or none, set when there is no run"
    BecauseFreeText behindBecause "or none, why it is behind its target"
    NoteFreeText note "or none"
  }
  mergeReviewAsked {
    MergeRequestId mergeRequestId
    AgentName reviewerAsked
    BecauseFreeText askedBecause "or none"
  }
  mergeReviewed {
    MergeRequestId mergeRequestId
    Commit readFromCommit
    Commit atCommit "read up to here"
    ReviewVerdict reviewVerdict
    DocLocation docLocation "or none, the full review"
    Blob docBlob "or none, with docLocation"
    NoteFreeText note "or none"
  }
```
