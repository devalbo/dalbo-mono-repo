import { type DatabaseStore, JSONL_FS, type OldRow, type StoreFolder } from "dalbo-facts";
import { rawRowOf } from "dalbo-facts/shared-test";
import { JSON_ROOT, keepingOver, memoryFileOps } from "dalbo-store-json/shared-test";
import { jsonToMigrate, storesToMigrate } from "#src/adapters/node/migrating/storesToMigrate.ts";
import type { StoreToMigrate } from "#src/facts/layout/keeping.ts";
import { DALBOS } from "#tests/helpers/jsonStores.ts";
import { storeOf } from "#tests/helpers/older/oldInLogs.ts";
import { OLD_MESSAGES, oldIdOf, VK7 } from "#tests/helpers/older/oldMessages.ts";
import { MAKING } from "#tests/helpers/sqlite/kept.ts";

/** An older dalbo's store in a real database, and the JSON store beside it: its logs are the real store's, over files in memory (slice-062h, Design 3). */

/** A slice that the logs alone have. */
export const LOGGED: OldRow = {
  type: "sliceAdded",
  id: oldIdOf("G"),
  author: VK7,
  fields: rawRowOf("sliceAdded", {}),
};
/** The first two messages and that slice: neither store has every row. */
const IN_LOGS: readonly OldRow[] = [...OLD_MESSAGES.slice(0, 2), LOGGED];

/** The logs are given apart from the folder's. */
const jsonAt = (): never => {
  throw new Error("a store in a database is asked for");
};

/** The store in `folder`, and the logs beside it. */
export const bothIn = (folder: StoreFolder, store: DatabaseStore): readonly StoreToMigrate[] => {
  const memory = memoryFileOps(new Map(storeOf(IN_LOGS)), new Set());
  const logs = keepingOver(memory, DALBOS, {});
  return [
    ...storesToMigrate({ folder, holds: [store], recordsFolder: null }, { ...MAKING, jsonAt }),
    { ...jsonToMigrate(JSON_ROOT, () => logs), store: JSONL_FS },
  ];
};
