/**
 * dalbo-facts: what a fact is and what a store of facts is, whichever store it's in (slice-031b). No `node:*`: it's to run
 * in browsers. For its tests, and every store's, `dalbo-facts/shared-test`.
 */
export { type AlarmClock, type Clock, type Moment, realClock } from "#src/basics/clock.ts";
export type { EnumLiteral, FieldValue } from "#src/basics/fieldValue.ts";
export {
  type HeldLock,
  heldLockSchema,
  type HoldPart,
  type LockTimes,
  type LockTiming,
  type StoreLockedOf,
  type TimesPart,
} from "#src/basics/lockTiming.ts";
export {
  type OldRow,
  type Rewrite,
  type RewrittenRow,
  tableRowSchema,
} from "#src/basics/oldRows.ts";
export { type FilePath, filePathSchema, type FileText, fileTextSchema } from "#src/basics/paths.ts";
export {
  type ExitCode,
  exitCodeSchema,
  type Pid,
  pidSchema,
  type Running,
} from "#src/basics/processes.ts";
export {
  depthOf,
  LETTERS,
  nextChildId,
  nextTopId,
  parentOf,
  purposeChild,
  purposeOf,
  purposeSubsliceOf,
  sliceFolderOf,
} from "#src/basics/sliceIds.ts";
export { canonicalJson, factId, type IdOf, withIds } from "./factId.ts";
export { type FieldKind, fieldKindOf, fieldKindsOf, valueAs } from "./fieldKinds.ts";
export { KINDS, type Kinds } from "#src/kinds/all.ts";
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
  type MachineName,
  machineNameSchema,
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
  slikIdSchema,
  type SlikNumber,
  slikNumberSchema,
  targetsFreeTextSchema,
  type Timestamp,
  timestampSchema,
  worktreeNameSchema,
} from "#src/kinds/brands.ts";
export {
  type Label,
  labelSchema,
  measureNameSchema,
  sliceStateWordSchema,
  stageNameSchema,
} from "#src/repoLists/listWords.ts";
export { CANDIDATE_KINDS } from "#src/kinds/candidates.ts";
export { COMMANDS_RUN_KINDS } from "#src/kinds/commandsRun.ts";
export { defaultLabelsBlob, kindJsonSchema, labelsJson } from "#src/kinds/files.ts";
export {
  commandOutcomeSchema,
  measureUnitSchema,
  ROW_KINDS,
  type RowKind,
} from "#src/kinds/lists.ts";
export { DEFAULT_LISTS, isKnown, type RepoLists, ValueUnknown } from "#src/repoLists/repoLists.ts";
export { RUN_KINDS } from "#src/kinds/runs.ts";
export { SLIK_RELATIONS } from "#src/kinds/sliks.ts";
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
export { CommitFailed } from "#src/stores/commitFailed.ts";
export {
  type Holder,
  type HolderNaming,
  type HolderNotes,
  holderSchema,
  LOOKS_EVERY_MS,
  type NoteFound,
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
} from "#src/stores/lockHeld.ts";
export {
  type LockWait,
  type LockWaitMs,
  lockWaitMsSchema,
  msSince,
  NEVER,
  TEN_SECONDS,
} from "#src/stores/lockWait.ts";
export {
  DALBO_RELAY,
  type RelayAddress,
  relayAddressSchema,
  type RelayFolder,
  type RelayPort,
  relayFolderSchema,
  relayPortSchema,
  type RunningRelay,
} from "#src/stores/relayAddress.ts";
export {
  checkFacts,
  checkKept,
  type DisposableStore,
  type FactStore,
  type KeptOf,
  type WritesOnly,
  type Written,
  writtenOf,
} from "#src/stores/store.ts";
export {
  type AddedSince,
  addedSinceIn,
  type AskedById,
  type Look,
  type Readings,
  type ReadTogether,
  readTogetherOver,
  type RowsOf,
  type RowsRead,
  rowsReadBy,
  rowsReadFrom,
  type Since,
} from "#src/stores/readings.ts";
export {
  type Before,
  type HoldAndWrite,
  marksOf,
  type ReadingBegins,
  type ShortHolds,
  shortHoldsOver,
} from "#src/stores/shortHolds.ts";
export { heldBy, whoseCommand } from "#src/stores/holding/heldBy.ts";
export { namedOnce, noted, watching } from "#src/stores/holding/watching.ts";
export { lockFileOf, notHad, StoreLocked } from "#src/stores/storeLocked.ts";
export {
  type DatabaseStore,
  databaseStoreSchema,
  type HeldStore,
  heldStoreSchema,
  isNamed,
  JSON_STORE_FILES,
  jsonLogsAt,
  type JsonRoot,
  jsonRootSchema,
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
} from "#src/stores/storeWhere.ts";
export { type RowAt, rowAt, RowRefusedError, rowRefusedIn } from "#src/basics/rowRefused.ts";
export { StoreWriteError, thrownSchema, whyOf } from "#src/stores/storeWriteError.ts";
export { mostOf } from "#src/basics/textMost.ts";
