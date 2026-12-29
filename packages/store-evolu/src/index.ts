/**
 * dalbo-store-evolu: dalbo's facts in Evolu, each author's in a database of its own, synced by a relay (slice-031b).
 * Only here is Evolu imported. For its tests and dalbo's, `dalbo-store-evolu/shared-test`.
 */
export { everyEvoluStore, openEvoluReader, together } from "./evoluReader.ts";
export { evoluUnreadable } from "#src/faults/evoluUnreadable.ts";
export { type EvoluDatabase } from "./evoluLook.ts";
export { DALBO_EVOLU, type EvoluSchema, openEvoluStore } from "./evoluStore.ts";
export { EVOLU_TABLES, evoluTableOf, type EvoluTables } from "./evoluTables.ts";
export { rewriterOver, writerOver } from "./evoluWriter.ts";
export { folderLocked } from "./folderLocked.ts";
export {
  type EvoluCopiedBy,
  type EvoluKeeping,
  type EvoluLookedAfter,
  type EvoluUnsynced,
  type OtherAuthors,
} from "./given.ts";
export { appIn } from "#src/node/app.ts";
export { startRelay } from "#src/node/evoluRelay.ts";
export {
  evoluAuthorsIn,
  evoluFileOf,
  evoluFileSchema,
  type EvoluFolder,
  evoluFolderSchema,
} from "#src/node/files.ts";
export { evoluKeeping } from "#src/node/keeping/evoluKeeping.ts";
export { evoluUnsynced } from "#src/node/keeping/evoluUnsynced.ts";
export { madeWhole } from "#src/node/madeWhole.ts";
export { otherAuthorsIn } from "./otherAuthors.ts";
