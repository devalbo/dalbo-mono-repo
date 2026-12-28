/**
 * dalbo-store-interface: what's asked of a store, by whoever isn't one (slice-062a). It names no store: a store's own package gives it, and
 * `packages/dalbo/src/adapters` alone puts the two together.
 */
export {
  type KeepingIn,
  type KindsAsWritten,
  type ListFound,
  listFoundSchema,
  type Migration,
  migrationHashSchema,
  type MigrationName,
  migrationNameSchema,
  migrationSchema,
  type StoreKeeping,
  type StoreSaid,
  storeSaidSchema,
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
export { KEPT_CHANGING, nameOfError, problemIn, sqliteNumberIn } from "./problemIn.ts";
export { listHeldTo, StoreListDiffersError } from "./listHeldTo.ts";
export {
  type ListDiffers,
  listDiffersSchema,
  type ListHeldStore,
  type ListHeldTo,
  type StoreListDiffers,
} from "./storeList.contract.ts";
