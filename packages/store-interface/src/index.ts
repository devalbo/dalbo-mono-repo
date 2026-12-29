/**
 * dalbo-store-interface: what's asked of a store, by whoever isn't one (slice-062a). It names no store: a store's own package gives it, and
 * `packages/dalbo/src/adapters` alone puts the two together.
 */
export {
  type CopiesItself,
  type EveryRow,
  type GoneRow,
  goneRowSchema,
  type KeepingIn,
  type KeepsItsList,
  type KindsAsWritten,
  lineAtSchema,
  type LineUnreadable,
  type ListFound,
  listFoundSchema,
  type Migration,
  migrationHashSchema,
  type MigrationName,
  migrationNameSchema,
  migrationSchema,
  type Rewriting,
  type RowAsWritten,
  type StoreKeeping,
  type StoreNeverStill,
  type StoreSaid,
  storeSaidSchema,
  syncsAtSchema,
  type RelaySyncSlow,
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
export { listHeldTo, StoreListDiffersError } from "./listHeldTo.ts";
export {
  type ListDiffers,
  listDiffersSchema,
  type ListHeldStore,
  type ListHeldTo,
  type StoreListDiffers,
} from "./storeList.contract.ts";
export { LineUnreadableError } from "#src/errors/lineUnreadable.ts";
export { StoreUndoFailedError } from "#src/errors/storeUndoFailed.ts";
export {
  type FileIs,
  fileIsSchema,
  type KeepsPages,
  pageFoundSchema,
  type PagesCameTo,
  pagesCameToSchema,
  type PagesFound,
  pagesFoundSchema,
  type PagesStaged,
  pathFromRootSchema,
  type StillCurrent,
  type StoreUndoFailed,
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
export {
  type StoreFailed,
  StoreUnreadableError,
  type Unreadable,
} from "#src/errors/storeUnreadable.ts";
export { RelaySyncSlowError } from "#src/errors/relaySyncSlow.ts";
export { StoreNeverStillError } from "#src/errors/neverStill.ts";
