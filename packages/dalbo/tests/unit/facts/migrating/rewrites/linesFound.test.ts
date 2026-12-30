import { heldStoreSchema, type OldRow, storeFolderSchema } from "dalbo-facts";
import { JSON_ROOT, keepingOver, memoryFileOps } from "dalbo-store-json/shared-test";
import { describe, expect, it } from "vitest";
import { storesToMigrate } from "#src/adapters/node/migrating/storesToMigrate.ts";
import { DALBOS } from "#tests/helpers/jsonStores.ts";
import { OLD_MESSAGES, storeOf } from "#tests/helpers/older/oldInLogs.ts";
import { oldIdOf, VK7 } from "#tests/helpers/older/oldMessages.ts";
import { MAKING } from "#tests/helpers/sqlite/kept.ts";

/** A store kept in logs, read as `facts migrate` goes over it (slice-062h, Design 3). */

const { "jsonl-fs": LOGS } = heldStoreSchema.enum;
/** A row whole in itself, of a kind that no dalbo had. */
const ODD: OldRow = {
  type: "slikAsked",
  id: oldIdOf("O"),
  author: VK7,
  fields: { atTime: "2026-12-14T10:03:00.000Z" },
};

/** What's found in the logs of a store with `rows`. */
const foundIn = (rows: readonly OldRow[]) => {
  const memory = memoryFileOps(new Map(storeOf(rows)), new Set());
  const holds = {
    folder: storeFolderSchema.parse("/store"),
    holds: [LOGS],
    recordsFolder: JSON_ROOT,
  };
  const stores = storesToMigrate(holds, {
    ...MAKING,
    jsonAt: () => keepingOver(memory, DALBOS, {}),
  });
  return Promise.all(stores.map((store) => store.rowsFound()));
};

describe("the rows found in a store's logs", () => {
  it("are as an older dalbo wrote them, with nothing of where", async () => {
    // Act, Assert
    await expect(foundIn(OLD_MESSAGES)).resolves.toStrictEqual([OLD_MESSAGES]);
  });

  it("are refused for one of a kind there never was, by its line, not only its id", async () => {
    // Act, Assert
    await expect(foundIn([...OLD_MESSAGES, ODD])).rejects.toMatchObject({
      name: "LineUnreadableError",
      log: "store/days/2026-12-14.log.jsonl",
      line: 1,
      root: JSON_ROOT,
    });
  });
});
