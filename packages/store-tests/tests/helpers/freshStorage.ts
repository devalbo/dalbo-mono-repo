import {
  memoryStorage,
  readOnly,
  HOLDS,
  type RealStore,
  type FreshStorage,
  type SharedStorage,
} from "dalbo-facts/shared-test";
import { join } from "node:path";
import { tempFolder } from "dalbo-vitest-preset";
import { evoluFolderSchema } from "dalbo-store-evolu";
import { agentSchema, JSONL_FS, STORE_FILES, type FilePath, filePathSchema } from "dalbo-facts";
import { refusingIn, sqliteIn } from "dalbo-store-sqlite/shared-test";
import { otherDalboIn } from "./otherDalbo.ts";
import { jsonRootIn, madeIn, openIn, storeFolderIn } from "./realStores.ts";

/** Fresh storage for each kind of store the shared test runs on (slice-031a's contract). */

/** Who a store is made by: the first author of every case. */
const MAKER = agentSchema.parse("agent-a");

/**
 * How a real store is made to refuse. SQLite alone: its trigger. With another beside it, and those
 * alone: their folders read only, so it can be put on while SQLite's own lock is held; SQLite's part
 * of the write is then its to undo.
 */
const refusingFor = (top: FilePath, store: RealStore): SharedStorage["refusing"] => {
  const folder = storeFolderIn(top);
  if (store === "sqlite") {
    return (type) => {
      const lift = refusingIn(sqliteIn(folder), type, "ABORT");
      return Promise.resolve(() => {
        lift();
        return Promise.resolve();
      });
    };
  }
  const folders = [
    ...(HOLDS[store].includes("evolu")
      ? [evoluFolderSchema.parse(join(folder, STORE_FILES.evolu))]
      : []),
    ...(HOLDS[store].includes(JSONL_FS) ? [jsonRootIn(top)] : []),
  ];
  return async () => {
    const lifts = await Promise.all(folders.map((each) => readOnly(each)));
    return async () => {
      await Promise.all(lifts.map((lift) => lift()));
    };
  };
};

/** Storage made in `top`, a folder of the test's own. */
export const storageIn = async (top: FilePath, store: RealStore): Promise<SharedStorage> => {
  await madeIn(top, store, MAKER);
  const other = otherDalboIn(top, store);
  return {
    open: openIn(top, store),
    other,
    otherApart: other,
    refusing: refusingFor(top, store),
  };
};

export const freshStorage: FreshStorage = (store) =>
  store === "memory"
    ? Promise.resolve(memoryStorage())
    : storageIn(filePathSchema.parse(tempFolder("dalbo-shared-")), store);
