# Candidates

The proposed next commit of `main`, or of a parent's branch.

Part of [the data](README.md), which has the rules, the fixed lists and the types.

- **`candidateProposed`:** a merge to try.
- **`candidateIncluded`:** one merge request in it.
- **`candidateReadyToLand`:** built, every check passed, and this is the commit.
- **`candidateAbandoned`:** given up on, with why.
- **`candidateLandingTried`:** the target was moved to it, or wasn't.

Building and checking one is [a run](runs.md), of kind `candidate-build`, so its stages and its failure are there. One that failed has a `runEnded` that says so, and no
`candidateReadyToLand`; it's retried as a new candidate, or abandoned.

```mermaid
erDiagram
  candidateProposed ||--|{ candidateIncluded : "made of"
  mergeRequested ||--o{ candidateIncluded : "taken in"
  candidateProposed |o--o{ candidateProposed : "retried as"
  candidateProposed ||--o{ runStarted : "built and checked by"
  candidateProposed ||--o| candidateReadyToLand : "ready"
  candidateProposed ||--o| candidateAbandoned : "given up"
  candidateProposed ||--o{ candidateLandingTried : "landing"
  candidateProposed {
    BranchName targetBranchName
    Commit targetBaseCommit "the target then"
    BranchName candidateBranchName
    MergeMessageFreeText mergeMessage
    CandidateId retriesCandidateId "or none"
  }
  candidateIncluded {
    CandidateId candidateId
    MergeRequestId mergeRequestId
  }
  candidateReadyToLand {
    CandidateId candidateId
    RunId runId "the run that built and checked it"
    Commit mergeCommit "the commit to land"
    Commit recordsCommit "or none, the records archived"
  }
  candidateAbandoned {
    CandidateId candidateId
    BecauseFreeText abandonedBecause
  }
  candidateLandingTried {
    CandidateId candidateId
    LandingOutcome landingOutcome
    ErrorFreeText errorMessage "or none"
    Commit targetNowAtCommit
  }
```

## The flow

```mermaid
flowchart LR
  proposed["candidateProposed<br/>candidateIncluded"] --> run["runStarted<br/>runStageReached, each stage"]
  run --> ended{"runEnded<br/>passed?"}
  ended -->|"yes"| ready["candidateReadyToLand"]
  ended -->|"no, tried again"| proposed
  ended -->|"no, given up"| abandoned["candidateAbandoned"]
  ready --> tried["candidateLandingTried"]
  tried -->|"refused, the target had moved"| proposed
  tried -->|"moved"| landed(["landed"])
```
