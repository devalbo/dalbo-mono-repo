import { join } from "node:path";
import { tempFolder } from "dalbo-vitest-preset";
import { evoluFolderSchema } from "../../../src/facts/evoluStore.ts";
import { type DalboFacts, FACTS, type FactId } from "../../../src/facts/schema.ts";
import { agentSchema } from "../../../src/facts/sliceSchema.ts";
import { JSONL_FS, STORE_FILES } from "../../../src/facts/storeWhere.ts";
import { memoryStore, type Row } from "../memoryStore.ts";
import { refusingIn } from "../sqlite/sqliteFaults.ts";
import { readOnly } from "../folders.ts";
import { sqliteIn } from "../sqlite/sqliteFiles.ts";
import { otherDalboIn } from "./otherDalbo.ts";
import { HOLDS, jsonRootIn, madeIn, openIn, type RealStore, storeFolderIn } from "./realStores.ts";
import type { FreshStorage, SharedStorage } from "./sharedStore.contract.ts";

/** Fresh storage for each kind of store the shared test runs on (slice-031a's contract). */

/** Who a store is made by: the first author of every case. */
const MAKER = agentSchema.parse("agent-a");

const inMemory = (): SharedStorage => {
  const rows = new Map<FactId, Row<DalboFacts>>();
  const refusing = new Set<string>();
  return {
    open: (author) => Promise.resolve(memoryStore(FACTS, rows, author, { refusing })),
    other: null,
    refusing: (type) => {
      refusing.add(type);
      return Promise.resolve(() => {
        refusing.delete(type);
        return Promise.resolve();
      });
    },
  };
};

/**
 * How a real store is made to refuse. SQLite alone: its trigger. With another beside it, and those
 * alone: their folders read only, so it can be put on while SQLite's own lock is held; SQLite's part
 * of the write is then its to undo.
 */
const refusingFor = (top: string, store: RealStore): SharedStorage["refusing"] => {
  const folder = storeFolderIn(top);
  if (store === "sqlite") {
    return (type) => {
      const lift = refusingIn(sqliteIn(folder), type);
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

export const freshStorage: FreshStorage = async (store) => {
  if (store === "memory") return inMemory();
  const top = tempFolder("dalbo-shared-");
  await madeIn(top, store, MAKER);
  return {
    open: openIn(top, store),
    other: otherDalboIn(top, store),
    refusing: refusingFor(top, store),
  };
};
