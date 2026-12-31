/**
 * What every store's tests share, for tests alone (slice-031b): the one set of cases a store passes (`factStoreContract`,
 * `kindsContract`), the store in memory, and the rows, locks and clocks they're set up from.
 */
export { readOnly, scratchFolder, snapshot } from "./folders.ts";
export { commitFailing, type HeldInMemory, heldOver } from "./heldInMemory.ts";
export { type Helper, startedIn } from "./helperProcess.ts";
export { kindsContract } from "#shared-test/kinds/kindsContract.ts";
export {
  type MemoryLock,
  memoryLock,
  memoryLockOf,
  steppedClock,
  waitOf,
} from "#shared-test/locks/memoryLock.ts";
export { takenLocks } from "#shared-test/locks/takenLocks.ts";
export {
  lockedBySomebody,
  NODE_TIMING,
  timedBy,
  toldBy,
  UNNAMED,
  unparted,
  UNTOLD,
  waitUnseen,
} from "#shared-test/locks/timed.ts";
export { memoryStore, type MemoryStore, type Row } from "./memoryStore.ts";
export { READING_CASES } from "./readingCases.ts";
export { brokenBy } from "#shared-test/rows/broken.ts";
export { idOf, v1IdOf, versionOneIdOf } from "#shared-test/rows/idOf.ts";
export { factOf } from "#shared-test/rows/kindFacts.ts";
export { fieldsOf, type JsonField, KIND_NAMES } from "#shared-test/rows/kindFields.ts";
export { rawRowOf, rowOf } from "#shared-test/rows/kindRows.ts";
export { emptyRawOf, fullRawOf } from "#shared-test/rows/kindRowsFilled.ts";
export { joined, NO_RELAY, RELAY_WITH_LOGIN, wsAt, wssAt } from "#shared-test/rows/parts.ts";
export {
  ownerSetFact,
  REPO_ID,
  ROOT_COMMIT,
  sliceAddedFact,
  sliceStartedOnBranchFact,
  stateSetFact,
} from "#shared-test/rows/sliceFacts.ts";
export { factStoreContract } from "#shared-test/shared-store/contract/factStoreContract.ts";
export { memoryStorage } from "#shared-test/shared-store/memoryStorage.ts";
export { otherHere } from "#shared-test/shared-store/otherHere.ts";
export { forked, otherRunning } from "#shared-test/shared-store/otherProcess.ts";
export { servingOther } from "#shared-test/shared-store/servingOther.ts";
export {
  type FreshStorage,
  HOLDS,
  type RealStore,
  type SharedStorage,
  type SharedStore,
  sharedStoreSchema,
} from "#shared-test/shared-store/sharedStore.contract.ts";
