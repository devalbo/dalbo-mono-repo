import { join } from "node:path";
import {
  type FilePath,
  filePathSchema,
  realClock,
  relayAddressSchema,
  STORE_FILES,
  storeFolderSchema,
} from "dalbo-facts";
import {
  type FreshStorage,
  memoryLock,
  type MemoryLock,
  NODE_TIMING,
  otherHere,
  otherRunning,
  readOnly,
  type SharedStorage,
  wsAt,
} from "dalbo-facts/shared-test";
import { tempFolder } from "dalbo-vitest-preset";
import { everyEvoluStore } from "../../src/evoluReader.ts";
import { DALBO_EVOLU, openEvoluStore } from "../../src/evoluStore.ts";
import { folderLocked } from "../../src/folderLocked.ts";
import { evoluFolderSchema } from "../../src/node/files.ts";
import { otherAuthorsIn } from "../../src/otherAuthors.ts";

/** An Evolu store's storage for the shared test, opened by its own maker (slice-031b). */

/** Nothing listens there: each store works alone, as with no relay running. */
const NO_RELAY = relayAddressSchema.parse(wsAt("localhost:9/"));

/** The stores in `top`, opened with every author's database, their writes under `lock`. */
const openIn =
  (top: FilePath, lock: MemoryLock): SharedStorage["open"] =>
  async (author, lockWait) => {
    const folder = evoluFolderSchema.parse(join(top, STORE_FILES.evolu));
    const own = await openEvoluStore(DALBO_EVOLU, {
      folder,
      author,
      relay: NO_RELAY,
      clock: realClock,
      running: () => Promise.resolve(true),
      syncWaitMs: 200,
    });
    return folderLocked(everyEvoluStore(own, otherAuthorsIn(folder, author)), {
      folder: storeFolderSchema.parse(top),
      held: null,
      lock: lock.port,
      timing: NODE_TIMING,
      lockWait,
    });
  };

/** One lock for every store in this process; the one apart needs none of it, since the test's own only lists beside it. */
const freshStorage: FreshStorage = () => {
  const top = filePathSchema.parse(tempFolder("dalbo-evolu-"));
  const main = filePathSchema.parse(join(import.meta.dirname, "otherDalbo.ts"));
  const open = openIn(top, memoryLock());
  return Promise.resolve({
    open,
    other: otherHere(open),
    otherApart: otherRunning(main, top),
    refusing: () => readOnly(join(top, STORE_FILES.evolu)),
  });
};

export { openIn, freshStorage };
