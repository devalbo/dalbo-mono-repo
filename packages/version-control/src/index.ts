/**
 * dalbo-version-control: what's asked of version control, by whoever isn't it (slice-066). It names no system and starts nothing: a system's
 * own package answers it, and each of our packages has one file that puts the two together.
 */
export {
  type AddedFile,
  type BranchAsked,
  type BranchAt,
  branchAtSchema,
  type Branches,
  type BranchesAt,
  type BranchStart,
  type SliceStartAsked,
} from "./branches.contract.ts";
export { inByteOrder, inByteOrderBy } from "./byteOrder.ts";
export { EVERYWHERE } from "./everywhere.ts";
export {
  type ChangedFile,
  changedFileSchema,
  type CheckpointPath,
  checkpointPathSchema,
  type Checkpoints,
  type CheckpointState,
  type CheckpointSubject,
  checkpointSubjectSchema,
  type Committing,
  type MayStage,
  type StagedTree,
  stagedTreeSchema,
  type Staging,
  type SystemWords,
  systemWordsSchema,
  type Unstaging,
} from "./checkpoints.contract.ts";
export { VersionControlFailedError } from "./failedError.ts";
export { type AsksTree, readAtOf, type TreeAt } from "./readAt.ts";
export { CommitUnknownError } from "./unknownError.ts";
export type { BranchHas, StartLooks, Worktree } from "./startLooks.contract.ts";
export {
  type DoSteps,
  type GivenVariables,
  startInSchema,
  type StartInto,
  type StartStep,
  type StartSteps,
  startStepsSchema,
  stepProgramSchema,
  stepSaidFreeTextSchema,
  type StepsDone,
  stepVariableSchema,
  stepWordSchema,
} from "./startSteps.contract.ts";
export type { TriedMerges } from "./triedMerges.contract.ts";
export {
  type ChangedAsked,
  type ChangedSince,
  type CommitUnknown,
  type Conflicts,
  type Depths,
  type EverHeldAsked,
  type FileChanged,
  type History,
  type InConflict,
  lineNumberSchema,
  type MergedByLine,
  messageFreeTextSchema,
  type OnBranch,
  type OnOneSide,
  programExitSchema,
  programSaidSchema,
  programWordSchema,
  type ReadsVersions,
  type RepoIdentity,
  type Said,
  type StartsProgram,
  type Step,
  systemNameSchema,
  type VersionControlFailed,
  type WorkingFolder,
} from "./versionControl.contract.ts";
