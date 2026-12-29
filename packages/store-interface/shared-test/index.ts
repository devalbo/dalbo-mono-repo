/** What dalbo's stores guarantee, for tests alone: a store's own tests, and the commands' (slice-062d); and stores in memory that keep the interface (slice-062f). */
export { STORE_GUARANTEES } from "./storeGuarantees.ts";
export {
  holdsOpen,
  lockedInMemory,
  ownRowsOnly,
  type RowsInMemory,
  saidInMemory,
  type TakesBack,
  TAKES_BACK_FOLDER,
  takesBack,
} from "./storesInMemory.ts";
