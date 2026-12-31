import { shownWords } from "dalbo-brands";
import {
  type Agent,
  agentSchema,
  type DalboFacts,
  type FactStore,
  type StoreFolder,
  type Written,
} from "dalbo-facts";
import { idOf, NO_RELAY, readOnly, sliceAddedFact } from "dalbo-facts/shared-test";
import { failingCommitsIn } from "dalbo-store-sqlite/shared-test";
import { describe, expect, it, vi } from "vitest";
import { factsGiven, SAID_NOTHING, UNHELD } from "#shared-test/opening.ts";
import { factsOver } from "#src/adapters/facts.ts";
import { parityOver } from "#src/adapters/opening/parity.ts";
import { copiedOver, freshStores, putAnew, sqliteAs } from "#tests/helpers/sets/parityStores.ts";
import { judgedAt } from "#tests/helpers/storeFiles.ts";

/** SQLite and Evolu on disk, SQLite's write held open: one refusing it, and `facts copy` after (slice-003a1, V10). */

const AGENT_A = agentSchema.parse("agent-a");
const FACT = sliceAddedFact({});
type Store = FactStore<DalboFacts>;

const facts = () => parityOver(factsOver(factsGiven({})));

/** Opened as a command does, by `author`. */
const openAs = async (folder: StoreFolder, author: Agent): Promise<Store> => {
  const judged = await judgedAt(folder);
  return facts().open(judged, { kind: "parity", author, relay: NO_RELAY, ...UNHELD });
};

/** Both made, each with nothing in it. */
const made = async () => {
  const stores = await freshStores();
  const first = await openAs(stores.folder, AGENT_A);
  await first[Symbol.asyncDispose]();
  return stores;
};

describe(
  "SQLite and Evolu on disk: the write held open",
  { tags: ["joins:its-stores+parity"] },
  () => {
    it("keeps none in SQLite when Evolu refuses under the hold", async () => {
      // Arrange
      const { folder, evoluFolder, sqliteFile } = await made();
      const writable = await readOnly(evoluFolder);
      const parity = await openAs(folder, AGENT_A);

      // Act
      const writing = parity.write([FACT]);

      // Assert
      await expect(writing).rejects.toMatchObject({ store: "evolu", heldBy: [] });
      await parity[Symbol.asyncDispose]();
      await writable();
      await using sqlite = sqliteAs(sqliteFile, AGENT_A);
      await expect(sqlite.list("sliceAdded")).resolves.toStrictEqual([]);
    });
  },
);

/** A way a command writes. */
interface Way {
  readonly how: ReturnType<typeof shownWords>;
  readonly put: (store: Store) => Promise<Written>;
}
const WAYS: readonly Way[] = [
  {
    how: shownWords("outside exclusive, its own COMMIT"),
    put: (store) => store.write([FACT]),
  },
  {
    how: shownWords("through exclusive, as every command writes"),
    put: (store) => store.exclusive(() => store.write([FACT])),
  },
];

/** A write whose COMMIT SQLite failed, the fault then taken away. */
const commitFailed = async (put: Way["put"]) => {
  const stores = await made();
  const lift = failingCommitsIn(stores.sqliteFile, "sliceAdded");
  const parity = await openAs(stores.folder, AGENT_A);
  const [refused] = await Promise.allSettled([put(parity)]);
  await parity[Symbol.asyncDispose]();
  lift();
  return { folder: stores.folder, sqliteFile: stores.sqliteFile, refused };
};

describe.each(WAYS)(
  "SQLite's COMMIT failing on disk, $how",
  { tags: ["joins:its-stores+parity"] },
  ({ put }) => {
    it("is said, and that Evolu holds it, and the next list gives it", async () => {
      // Act
      const { folder, refused } = await commitFailed(put);

      // Assert
      expect(refused).toMatchObject({
        status: "rejected",
        reason: { name: "StoreWriteError", store: "sqlite", heldBy: ["evolu"] },
      });
      await using next = await openAs(folder, AGENT_A);
      await expect(next.list("sliceAdded")).resolves.toMatchObject([{ id: idOf(FACT, AGENT_A) }]);
    });

    it("is finished in SQLite by the next write", async () => {
      // Arrange
      const { folder, sqliteFile } = await commitFailed(put);
      await using next = await openAs(folder, AGENT_A);

      // Act
      await next.write([sliceAddedFact({ sliceName: "after it" })]);

      // Assert
      await using alone = sqliteAs(sqliteFile, AGENT_A);
      await expect(alone.list("sliceAdded")).resolves.toHaveLength(2);
    });

    it("is completed by facts copy", async () => {
      // Arrange
      const { folder } = await commitFailed(put);

      // Act
      const copied = await copiedOver(folder, facts());

      // Assert
      expect(copied.success).toBe(true);
      await using whole = await openAs(folder, AGENT_A);
      await expect(whole.list("sliceAdded")).resolves.toMatchObject([{ id: idOf(FACT, AGENT_A) }]);
    });
  },
);

/** Opened, and then moved on while its write waits: whoever has the folder's lock puts a new file in SQLite's place, as a rebuild does. */
const movedWhileWaiting = async (put: Way["put"]) => {
  const { folder, sqliteFile } = await made();
  const judged = await judgedAt(folder);
  const stillCurrent = vi.fn<() => Promise<void>>().mockResolvedValue();
  const parity = await facts().open(judged, {
    kind: "parity",
    author: AGENT_A,
    relay: NO_RELAY,
    held: null,
    stillCurrent,
    met: SAID_NOTHING,
  });
  const movedOn = new Error("moved on");
  const { ended } = await facts().holdingLock(folder, async () => {
    const waiting = Promise.allSettled([put(parity)]);
    await putAnew(sqliteFile);
    stillCurrent.mockRejectedValue(movedOn);
    return { ended: waiting };
  });
  const [refused] = await ended;
  await parity[Symbol.asyncDispose]();
  return { folder, refused, movedOn };
};

describe.each(WAYS)(
  "SQLite moved aside while a write waited for the lock, $how",
  { tags: ["joins:its-stores+parity"] },
  ({ put }) => {
    it("is refused, and no store has it (cl-rp1/1009#1)", async () => {
      // Act
      const { folder, refused, movedOn } = await movedWhileWaiting(put);

      // Assert
      expect(refused).toStrictEqual({ status: "rejected", reason: movedOn });
      await using next = await openAs(folder, AGENT_A);
      await expect(next.list("sliceAdded")).resolves.toStrictEqual([]);
    });
  },
);
