import { AT, REPO, COMMIT, ID, type RawRows } from "./rawFields.ts";

/** The rows about what's run and said: candidates, runs, messages, commands, and names. */
export const RAW_OF_RUNS: RawRows<
  | "candidateProposed"
  | "candidateIncluded"
  | "candidateReadyToLand"
  | "candidateAbandoned"
  | "candidateLandingTried"
  | "runStarted"
  | "runStageReached"
  | "runEnded"
  | "slikWritten"
  | "slikRelatesTo"
  | "slikAddressedTo"
  | "slikSeen"
  | "slikHighlighted"
  | "commandRan"
  | "workSpent"
  | "measured"
  | "repoNamed"
  | "agentAdded"
> = {
  candidateProposed: {
    repoId: REPO,
    atTime: AT,
    targetBranchName: "main",
    targetBaseCommit: COMMIT,
    candidateBranchName: "candidate-1",
    mergeMessage: "slice-003a2a the 36 kinds",
    retriesCandidateId: null,
  },
  candidateIncluded: { atTime: AT, candidateId: ID, mergeRequestId: ID },
  candidateReadyToLand: {
    atTime: AT,
    candidateId: ID,
    runId: ID,
    mergeCommit: COMMIT,
    recordsCommit: null,
  },
  candidateAbandoned: { atTime: AT, candidateId: ID, abandonedBecause: "its run failed twice" },
  candidateLandingTried: {
    atTime: AT,
    candidateId: ID,
    landingOutcome: "target-fast-forwarded-to-candidate",
    errorMessage: null,
    targetNowAtCommit: COMMIT,
  },
  runStarted: {
    repoId: REPO,
    atTime: AT,
    runKind: "candidate-build",
    aboutKind: "candidateProposed",
    aboutId: ID,
    atCommit: COMMIT,
    stagesLocation: null,
    stagesBlob: null,
    targetsTyped: null,
    cacheIgnored: false,
    machineName: "devalbo's laptop",
    worktreeName: "dalbo-mono-repo-vk7",
  },
  runStageReached: { atTime: AT, runId: ID, stageName: "line-1", stageProgress: "stage-passed" },
  runEnded: {
    atTime: AT,
    runId: ID,
    runOutcome: "failed-at-a-stage",
    failedAtStage: "line-2",
    errorMessage: "exit 1",
    durationMs: 98_505,
    savedByCacheMs: null,
    reportLocation: null,
    reportBlob: null,
  },
  slikWritten: {
    repoId: REPO,
    atTime: AT,
    writtenByAgent: "cl-vk7",
    slikNumber: 63,
    slikText: "the parent merged in",
  },
  slikRelatesTo: { atTime: AT, slikId: ID, toSlikId: ID, relation: "re" },
  slikAddressedTo: { atTime: AT, slikId: ID, toAgent: "cl-albo1" },
  slikSeen: { atTime: AT, slikId: ID, seenByAgent: "cl-albo1" },
  slikHighlighted: {
    atTime: AT,
    slikId: ID,
    highlightedText: null,
    aboutKind: null,
    aboutId: null,
  },
  commandRan: {
    repoId: REPO,
    atTime: AT,
    commandName: "slice add",
    commandTyped: "pnpm dalbo slice add --name x",
    resolvedToCommand: null,
    catalogBlob: null,
    inRunId: null,
    askedByAgent: null,
    handledBy: "dalbo",
    commandOutcome: "done",
    refusalCode: null,
    durationMs: 812,
    startedAt: AT,
    promptedBySlikId: null,
    invokedBecause: null,
    dalboVersion: COMMIT,
    modelName: null,
    machineName: "devalbo's laptop",
    tokensIn: null,
    tokensCacheWritten: null,
    tokensCacheRead: null,
    tokensOut: null,
    outputLocation: null,
    outputBlob: null,
  },
  workSpent: {
    repoId: REPO,
    atTime: AT,
    answeringSlikId: null,
    answeringSlikNamed: "msg 63",
    turnKind: "working",
    startedAt: AT,
    durationMs: 60_000,
    modelName: "claude-opus-5-5",
    tokensIn: 4,
    tokensCacheWritten: 1716,
    tokensCacheRead: 349_408,
    tokensOut: 386,
  },
  measured: {
    repoId: REPO,
    atTime: AT,
    aboutKind: null,
    aboutId: null,
    measureName: "check-time",
    measuredValue: 98_505,
    measureUnit: "ms",
    measuredBy: "by-hand",
    fromSlikId: null,
    fromSlikNamed: null,
  },
  repoNamed: { repoId: REPO, atTime: AT, repoName: "dalbo-mono-repo" },
  agentAdded: { repoId: REPO, atTime: AT, agentName: "cl-vk7", agentKind: "clanker" },
};
