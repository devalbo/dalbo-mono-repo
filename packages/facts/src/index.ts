/**
 * dalbo-facts: what a fact is and what a store of facts is, whichever store it's in (slice-031b). No `node:*`: it's to run
 * in browsers. For its tests, and every store's, `dalbo-facts/shared-test`.
 */
export { type AlarmClock, type Clock, realClock } from "./basics/clock.ts";
export { type EnumLiteral } from "./basics/enumLiteral.ts";
export {
  type FolderLock,
  type HeldLock,
  heldLockSchema,
  type LockTimes,
  type LockTiming,
  type StoreLockedOf,
} from "./basics/lockTiming.ts";
export { type OldRow, type Rewrite, type RewrittenRow } from "./basics/oldRows.ts";
export { type FilePath, filePathSchema, type FileText, fileTextSchema } from "./basics/paths.ts";
export {
  type ExitCode,
  exitCodeSchema,
  type Pid,
  pidSchema,
  type Running,
} from "./basics/processes.ts";
export {
  depthOf,
  LETTERS,
  nextChildId,
  nextTopId,
  parentOf,
  purposeChild,
  purposeSubsliceOf,
} from "./basics/sliceIds.ts";
export { canonicalJson, factId, type IdOf, versionOneIdOf, withIds } from "./factId.ts";
export { type FieldKind, fieldKindOf, fieldKindsOf, valueAs } from "./fieldKinds.ts";
export { KINDS, type Kinds } from "./kinds/all.ts";
export {
  agentNameSchema,
  type BecauseFreeText,
  becauseFreeTextSchema,
  type Blob,
  blobSchema,
  type BranchName,
  branchNameSchema,
  cacheIgnoredSchema,
  type CommandFreeText,
  commandFreeTextSchema,
  type CommandName,
  commandNameSchema,
  type Commit,
  commitSchema,
  type DalboVersion,
  dalboVersionSchema,
  type DocLocation,
  docLocationSchema,
  type DurationMs,
  durationMsSchema,
  errorFreeTextSchema,
  type Label,
  labelSchema,
  type MachineName,
  machineNameSchema,
  measureNameSchema,
  type MeasureValue,
  measureValueSchema,
  type NoteFreeText,
  noteFreeTextSchema,
  type PlanSource,
  planSourceSchema,
  type Purpose,
  purposeSchema,
  type ReferenceFreeText,
  referenceFreeTextSchema,
  refusalCodeSchema,
  repoNameSchema,
  type RowId,
  rowIdSchema,
  type RunId,
  runIdSchema,
  type SliceId,
  sliceIdSchema,
  type SliceName,
  sliceNameSchema,
  sliceStateWordSchema,
  slikIdSchema,
  type SlikNumber,
  slikNumberSchema,
  stageNameSchema,
  targetsFreeTextSchema,
  type Timestamp,
  timestampSchema,
  worktreeNameSchema,
} from "./kinds/brands.ts";
export { CANDIDATE_KINDS } from "./kinds/candidates.ts";
export { COMMANDS_RUN_KINDS } from "./kinds/commandsRun.ts";
export { defaultLabelsBlob, kindJsonSchema, labelsJson } from "./kinds/files.ts";
export {
  commandOutcomeSchema,
  DEFAULT_LISTS,
  isKnown,
  measureUnitSchema,
  type RepoLists,
  ROW_KINDS,
  type RowKind,
  ValueUnknown,
} from "./kinds/lists.ts";
export { RUN_KINDS } from "./kinds/runs.ts";
export { SLIK_RELATIONS } from "./kinds/sliks.ts";
export {
  labelledWhy,
  type Labelling,
  labelRefusal,
  LabelRefused,
  RESPONSES,
  standingOf,
  writerRefusal,
} from "./labelRules.ts";
export {
  type DalboFacts,
  FACT_TYPES,
  type FactId,
  factIdSchema,
  type FactOf,
  factOfSchema,
  FACTS,
  type FactSchema,
  type FactSchemas,
  type FactType,
  type FactTypeName,
  factTypeNameSchema,
  type FieldName,
  fieldNameSchema,
  type FieldValue,
  parseStored,
  type StoredHead,
  storedHeadSchema,
  type StoredOf,
} from "./schema.ts";
export {
  type Agent,
  agentSchema,
  atSchema,
  canMove,
  holdsState,
  isSmelly,
  type Note,
  noteSchema,
  type PlanPath,
  planPathSchema,
  type Repo,
  repoSchema,
  SLICE_MOVES,
  SLICE_STATES,
  type SliceState,
  sliceStateSchema,
  SMELLY_MOVES,
} from "./sliceSchema.ts";
export { CommitFailed } from "./stores/commitFailed.ts";
export {
  type HeldBy,
  type Holder,
  type HolderNaming,
  type HolderNotes,
  holderSchema,
  LOOKS_EVERY_MS,
  type NoteFound,
  type SeenHolding,
  seenHoldingSchema,
  type WaitSeen,
  waitSeenSchema,
} from "#src/stores/holder.contract.ts";
export {
  holdLock,
  type Locked,
  lockedOver,
  type LockHold,
  type Locking,
  type LockPort,
  type HeldWrite,
} from "./stores/lockHeld.ts";
export {
  type LockWait,
  type LockWaitMs,
  lockWaitMsSchema,
  msSince,
  NEVER,
  TEN_SECONDS,
} from "./stores/lockWait.ts";
export {
  DALBO_RELAY,
  type RelayAddress,
  relayAddressSchema,
  type RelayFolder,
  type RelayPort,
  relayFolderSchema,
  relayPortSchema,
  type RunningRelay,
} from "./stores/relayAddress.ts";
export {
  checkFacts,
  checkKept,
  type DisposableStore,
  type FactStore,
  type KeptOf,
  type Written,
  writtenOf,
} from "./stores/store.ts";
export {
  type AddedSince,
  addedSinceIn,
  type AskedById,
  broughtUp,
  type Look,
  type LookedAt,
  type Readings,
  READINGS_BEFORE_THE_LOCK,
  type ReadTogether,
  readTogetherOver,
  type RowsOf,
  type RowsRead,
  rowsReadBy,
  rowsReadFrom,
  type Since,
  type WriteUnderWayEnds,
} from "#src/stores/readings.ts";
export {
  type Before,
  type Decided,
  type HasRead,
  type HoldAndWrite,
  marksOf,
  type Reading,
  type ReadingBegins,
  type ReadsOnly,
  type ReadsThenWrites,
  type ReadThenWrite,
  type ShortHolds,
  shortHoldsOver,
} from "#src/stores/shortHolds.ts";
export { heldBy } from "#src/stores/holding/heldBy.ts";
export { namedOnce, noted, type Watching, watching } from "#src/stores/holding/watching.ts";
export { lockFileOf, notHad, StoreLocked } from "./stores/storeLocked.ts";
export {
  type DatabaseStore,
  databaseStoreSchema,
  type HeldStore,
  heldStoreSchema,
  isNamed,
  JSON_STORE_FILES,
  JSONL_FS,
  type RepoId,
  repoIdSchema,
  sharedBaseOf,
  STORE_FILES,
  type StoreFile,
  STORE_TYPES,
  type StoreFolder,
  storeFolderSchema,
  type StoreType,
  storeTypeSchema,
  type StoreWhere,
  storeWhereSchema,
} from "./stores/storeWhere.ts";
export { StoreWriteError, whyOf } from "./stores/storeWriteError.ts";
export { mostOf } from "#src/basics/textMost.ts";
