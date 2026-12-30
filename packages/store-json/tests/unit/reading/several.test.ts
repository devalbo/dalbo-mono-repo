import {
  agentSchema,
  type DalboFacts,
  type FactType,
  shortHoldsOver,
  timestampSchema,
} from "dalbo-facts";
import { factOf, sliceAddedFact, stateSetFact } from "dalbo-facts/shared-test";
import { describe, expect, it, vi } from "vitest";
import { jsonStorage } from "#tests/helpers/madeUp.ts";

/** A command that names several kinds, all asked for at the same time under its one hold (slice-033c, Design 4; cl-rp1/744#1). */

const [ME, OTHER] = [agentSchema.parse("cl-vk7"), agentSchema.parse("cl-rv1")];
const KINDS: readonly FactType<DalboFacts>[] = ["sliceStateSet", "repoNamed", "agentAdded"];
/** Rows of three logs, one a kind. */
const WRITE = [stateSetFact({}), factOf("repoNamed", {}), factOf("agentAdded", {})];
const STOPS = Array.from({ length: 16 }, (_, at) => at);

/** A store of mine, opened, with another's row in it; and how often it's asked whether it's current. */
const opened = async () => {
  const storage = jsonStorage();
  const others = await storage.open(OTHER);
  await others.write([sliceAddedFact({})]);
  const stillCurrent = vi.fn<() => Promise<void>>(() => Promise.resolve());
  const store = await storage.open(ME, { stillCurrent });
  return { storage, store, stillCurrent };
};

/** The command: every kind read, `between` done before its lock, and nothing written. */
const namingThree = (
  store: Awaited<ReturnType<typeof opened>>["store"],
  between: () => Promise<void>,
) =>
  shortHoldsOver(store, () => timestampSchema.parse("2026-12-27T20:00:00.000Z")).readThenWrite({
    begins: "now",
    first: () => Promise.resolve(null),
    kinds: KINDS,
    before: async () => {
      await between();
      return { is: "hold", found: null };
    },
    decide: (rows) =>
      Promise.resolve({ facts: null, answer: KINDS.map((kind) => rows.list(kind).length) }),
  });

/** How many lines each of the three rows' logs has. */
const linesOf = ({ files }: Pick<ReturnType<typeof jsonStorage>, "files">) =>
  [...files]
    .filter(([path]) => path.endsWith(".jsonl") && !path.endsWith("journal.jsonl"))
    .flatMap(([, text]) => text.split("\n"))
    .filter((line) => KINDS.some((kind) => line.includes(`"type":"${kind}"`)));

describe("another's write stopped between a command's reading and its lock", () => {
  it.each(STOPS)(
    "after %i of its steps has each of its rows in the logs once, or none",
    async (at) => {
      // Arrange
      const { storage, store } = await opened();
      const stopped = async () => {
        const writer = await storage.open(OTHER, { stopAfter: at });
        await writer.write(WRITE);
      };

      // Act
      const { answer } = await namingThree(store, () => stopped().catch(() => {}));

      // Assert
      const [first = 0] = answer;
      const lines = linesOf(storage);
      expect(answer).toStrictEqual([first, first, first]);
      expect(lines).toHaveLength(first * 3);
      expect(new Set(lines).size).toBe(lines.length);
    },
  );
});

describe("a hold asked for several kinds at once", () => {
  it("reads the logs once, and asks once whether the store's still current", async () => {
    // Arrange
    const { storage, store, stillCurrent } = await opened();
    const reads = vi.spyOn(storage.last().ops, "read");
    const inHold = () => Promise.all(KINDS.map((kind) => store.addedSince(kind, new Set())));
    stillCurrent.mockClear();

    // Act
    await store.exclusive(inHold);

    // Assert
    const logs = reads.mock.calls.filter(([path]) => path.endsWith("slice.log.jsonl"));
    expect(logs).toHaveLength(1);
    expect(stillCurrent).toHaveBeenCalledTimes(1);
  });

  it("reads them again after a reading that failed", async () => {
    // Arrange
    const { storage, store } = await opened();
    const reads = vi.spyOn(storage.last().ops, "read");
    reads.mockRejectedValueOnce(new Error("the disk is slow"));

    // Act
    const { failed, added } = await store.exclusive(async () => {
      const first = store.addedSince("sliceAdded", new Set());
      const why = await first.catch(String);
      const since = await store.addedSince("sliceAdded", new Set());
      return { failed: why, added: since };
    });

    // Assert
    expect(failed).toContain("the disk is slow");
    expect(added.rows).toHaveLength(1);
  });
});
