/**
 * What every store's tests share, for tests alone (slice-031b): the one set of cases a store passes (`factStoreContract`,
 * `kindsContract`), the store in memory, and the rows, locks and clocks they're set up from.
 */
export { readOnly, scratchFolder, snapshot } from "./folders.ts";
export { commitFailing, heldOver } from "./heldInMemory.ts";
export { type Helper, startedIn } from "./helperProcess.ts";
export { kindsContract } from "./kinds/kindsContract.ts";
export {
  type MemoryLock,
  memoryLock,
  memoryLockOf,
  steppedClock,
  waitOf,
} from "./locks/memoryLock.ts";
export { takenLocks } from "./locks/takenLocks.ts";
export {
  lockedBySomebody,
  NODE_TIMING,
  timedBy,
  toldBy,
  UNNAMED,
  UNTOLD,
  waitUnseen,
} from "./locks/timed.ts";
export { memoryStore, type MemoryStore, type Row } from "./memoryStore.ts";
export { READING_CASES } from "./readingCases.ts";
export { idOf, v1IdOf } from "./rows/idOf.ts";
export { factOf } from "./rows/kindFacts.ts";
export { fieldsOf, type JsonField, KIND_NAMES } from "./rows/kindFields.ts";
export { rawRowOf, rowOf } from "./rows/kindRows.ts";
export { emptyRawOf, fullRawOf } from "./rows/kindRowsFilled.ts";
export { joined, NO_RELAY, RELAY_WITH_LOGIN, wsAt, wssAt } from "./rows/parts.ts";
export {
  ownerSetFact,
  REPO_ID,
  ROOT_COMMIT,
  sliceAddedFact,
  sliceStartedOnBranchFact,
  stateSetFact,
} from "./rows/sliceFacts.ts";
export { factStoreContract } from "./shared-store/contract/factStoreContract.ts";
export { memoryStorage } from "./shared-store/memoryStorage.ts";
export { otherHere } from "./shared-store/otherHere.ts";
export { forked, otherRunning } from "./shared-store/otherProcess.ts";
export { servingOther } from "./shared-store/servingOther.ts";
export {
  type FreshStorage,
  HOLDS,
  type RealStore,
  type SharedStorage,
  sharedStoreSchema,
} from "./shared-store/sharedStore.contract.ts";
