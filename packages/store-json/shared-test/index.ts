/** What this store's tests and dalbo's both set up from, for tests alone (slice-031b): the store on files in memory. */
export {
  HOLDING_PAGES,
  JSON_ROOT,
  type JsonStorage,
  jsonStorageOf,
  madeUpLeft,
  LOCK_FOLDER,
  type OpenedJson,
  pagePortsOf,
  type PagesGiven,
} from "./jsonStores.ts";
export { type MemoryFileOps, memoryFileOps, operationDoneSchema } from "./memoryFileOps.ts";
export { type KeepingOptions, keepingOver } from "./keepings.ts";
export { jsonFileIs } from "#src/keeping/fileIs.ts";
export { undoFailed } from "#src/writing/jsonWrite.ts";
export { staleNamesIn } from "./staleNamesIn.ts";
export { logged } from "./logged.ts";
export { everyPageOf, renderingOf } from "./rendering.ts";
