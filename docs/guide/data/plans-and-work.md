# Plans, and work done

What was agreed, and who said the work is good.

Part of [the data](README.md), which has the rules, the fixed lists and the types.

- **`planPartWritten`:** A plan, or a new text of it.
- **`planApproved`:** That exact text, approved.
- **`workDone`:** The signer says their own part is good.
- **`workAccepted`:** The verifier accepts the whole.

```mermaid
erDiagram
  sliceAdded ||--o{ planPartWritten : "planned by"
  planPartWritten ||--o{ planApproved : "approved, that text"
  sliceAdded ||--o{ workDone : "a part done"
  sliceAdded ||--o{ workAccepted : "accepted"
  runStarted |o--o{ workDone : "rests on"
  runStarted |o--o{ workAccepted : "rests on"
  planPartWritten {
    SliceId sliceId
    PlanPartName planPartName "from a list"
    DocLocation docLocation
    Blob docBlob
    AgentName planAuthor "who wrote the plan"
  }
  planApproved {
    SliceId sliceId
    PlanPartName planPartName
    Blob docBlob
    Commit atCommit "where it was read"
  }
  workDone {
    SliceId sliceId
    WorkPart workPart "build or checks"
    BranchName sliceBranchName
    Commit atCommit
    RunId checkRunId "or none"
    NoCheckRunReason noCheckRunReason "or none, set when there is no run"
    StillOpenFreeText stillOpen "or none"
    SlikId saidInSlikId "or none"
  }
  workAccepted {
    SliceId sliceId
    BranchName sliceBranchName
    Commit atCommit
    RunId checkRunId "or none"
    NoCheckRunReason noCheckRunReason "or none, set when there is no run"
    StillOpenFreeText stillOpen "or none"
    SlikId saidInSlikId "or none"
  }
```
