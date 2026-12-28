/** What this store's tests and dalbo's both set up from, for tests alone (slice-031b): the store on files in memory. */
export {
  HOLDING_PAGES,
  JSON_ROOT,
  type JsonStorage,
  jsonStorageOf,
  LOCK_FOLDER,
  type OpenOptions,
  pagePortsOf,
  type PagesGiven,
} from "./jsonStores.ts";
export { type MemoryFileOps, memoryFileOps } from "./memoryFileOps.ts";
export { everyPageOf, logged, renderingOf } from "./rendering.ts";
