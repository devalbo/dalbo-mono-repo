/**
 * dalbo-store-interface: what's asked of a store, by whoever isn't one (slice-062a). It names no store: a store's own package gives it, and
 * `packages/dalbo/src/adapters` alone puts the two together.
 */
export {
  type CopiesItself,
  type EveryRow,
  type GoneRow,
  goneRowSchema,
  type KeepsItsList,
  type KindsAsWritten,
  lineAtSchema,
  type ListFound,
  listFoundSchema,
  type Migration,
  type MigrationName,
  migrationNameSchema,
  migrationSchema,
  type Rewriting,
  type RowAsWritten,
  type StoreKeeping,
  type StoreSaid,
  storeSaidSchema,
  syncsAtSchema,
  type WriteHoldingStore,
} from "./storeKeeping.contract.ts";
export {
  isForEveryCommand,
  StoreUnwritableError,
  type UnwritableCode,
  unwritableErrorSchema,
  unwritablePathSchema,
} from "./unwritable.ts";
export { sqliteNumberSchema, type StoreProblem, storeProblemSchema } from "./storeProblem.ts";
export { nameOfError, problemIn, sqliteNumberIn } from "./problemIn.ts";
export { listHeldTo, StoreListDiffersError } from "#src/listing/listHeldTo.ts";
export {
  type ListDiffers,
  listDiffersSchema,
  type ListHeldStore,
} from "#src/listing/storeList.contract.ts";
export { thrownApart } from "#src/errors/thrownApart.ts";
export { LineUnreadableError } from "#src/errors/lineUnreadable.ts";
export { StoreUndoFailedError } from "#src/errors/storeUndoFailed.ts";
export {
  fileIsSchema,
  type KeepsPages,
  pageFoundSchema,
  type PagesCameTo,
  pagesCameToSchema,
  type PagesFound,
  pagesFoundSchema,
  type PagesStaged,
  pathFromRootSchema,
  type RowToTake,
  type SaysWhatItNeverTakes,
  type StillCurrent,
  type UndoableWrite,
  type WriteUndoingStore,
} from "./someStores.contract.ts";
export {
  type HeldRow,
  type PageFlags,
  type PageMade,
  type PagePath,
  pagePathSchema,
  type PageRow,
  type PagesOfRows,
  type PagesRead,
} from "./pagesOfRows.contract.ts";
export { type ParityGap, StoreParityError } from "#src/errors/storeParity.ts";
export {
  type StoreFailed,
  StoreUnreadableError,
  type Unreadable,
} from "#src/errors/storeUnreadable.ts";
export { RelaySyncSlowError } from "#src/errors/relaySyncSlow.ts";
export { StoreNeverStillError } from "#src/errors/neverStill.ts";
export { causesOf } from "#src/saying/causes.ts";
export { namedInBoth, storeNamed } from "#src/saying/named.ts";
export { noneHasIt, saysOfOne } from "#src/saying/oneStore.ts";
export { evoluWhere, fileWhere, ONE_DATABASE } from "#src/saying/where.ts";
export {
  type AfterFailure,
  type FailedWhere,
  inStoreSchema,
  keptInSchema,
  type OwnWrites,
  type SaysOfItself,
  type StoreNamed,
  type Where,
  whereSchema,
  type WriteFailed,
  writeFailedSchema,
  type WritesTo,
  writesToSchema,
} from "./storeSays.contract.ts";
export {
  backupHoldsSchema,
  cantTakeWhySchema,
  copiedSchema,
  keptAtSchema,
  type KeptWhole,
  leftSchema,
  type MadeWhole,
  madeWholeSchema,
  type RowOfA,
  rowOfASchema,
  type SaysWhatItCantTake,
  type StoreOfFolder,
} from "#src/whole/wholeStore.contract.ts";
export type { CopiedWhole, Filled, HeldRowOf, SeveralKeptWhole } from "#src/whole/filled.ts";
export { CopyStoppedError, type SoFar } from "#src/errors/copyStopped.ts";
export { takesAnything, wholeAlone } from "#src/whole/wholeAlone.ts";
export { problemSaid } from "#src/saying/problemSaid.ts";
export { storesSaid } from "#src/saying/storesSaid.ts";
export { writesToOf } from "#src/saying/writesTo.ts";
export {
  type EndedNote,
  type EndedNotes,
  type FinishedNote,
  type GoingNote,
  type Met,
  metSchema,
  type Note,
  type NotedRow,
  type NoteFound,
  type NoteName,
  noteNameSchema,
  noteSchema,
  type NotesUnderTheLock,
  type SameThing,
} from "#src/saying/stoppedWrite.contract.ts";
