import { JSONL_FS } from "dalbo-facts";
import { sliceAddedFact, stateSetFact } from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";
import { AGENT_A } from "#tests/helpers/readThenWrite/stage.ts";
import { JOURNAL, undoing, type Undoing } from "#tests/helpers/readThenWrite/undoing.ts";

/** A write that Evolu refuses once the JSON store has it, and the JSON store's undo stopped at each place (slice-003a3, chosen 1). */

/** Of two slices, so in two logs: an undo stopped between them would leave half. */
const WRITE = [sliceAddedFact({}), stateSetFact({ sliceId: "slice-002" })];
const FULL = new Error("disk full");
type Place = Parameters<Undoing["files"]["stopAfter"]>[0];

/** What the JSON store has of the write at its next open. */
const heldNext = async ({ open }: Pick<Undoing["storage"], "open">) => {
  await using next = await open(AGENT_A);
  const slices = await next.list("sliceAdded");
  const states = await next.list("sliceStateSet");
  return slices.length + states.length;
};

/** The write refused, its undo stopped after `place` file operations. */
const stoppedAt = async (place: Place) => {
  const all = await undoing();
  all.atEvolu.mockImplementation(() => {
    all.files.stopAfter(place);
    return Promise.reject(FULL);
  });
  const [refused] = await Promise.allSettled([all.parity.write(WRITE)]);
  const held = await heldNext(all.storage);
  return { refused, held };
};

/** Each place an undo can be stopped at: after none of its file operations, after one, and so to the last. */
const places = async (): Promise<readonly Place[]> => {
  const { parity, files, atEvolu } = await undoing();
  const before = Promise.withResolvers<Place>();
  atEvolu.mockImplementation(() => {
    before.resolve(files.done.length);
    return Promise.reject(FULL);
  });
  await expect(parity.write(WRITE)).rejects.toMatchObject({ store: "evolu", heldBy: [] });
  const from = await before.promise;
  return Array.from({ length: files.done.length - from + 1 }, (_, at) => at);
};

const refusedHeldBy = (heldBy: readonly (typeof JSONL_FS)[]) => ({
  status: "rejected",
  reason: { store: "evolu", heldBy },
});
const HELD_ALL = { refused: refusedHeldBy([JSONL_FS]), held: WRITE.length };
const HELD_NONE = { refused: refusedHeldBy([]), held: 0 };

describe("all three, the JSON store's undo stopped after each of its file operations", () => {
  it(
    "leaves all of the write or none, and says it may be held wherever it is",
    { tags: ["test-id:I-UNDOSTOPS-01", "guarantee:store/together-or-told"] },
    async () => {
      // Arrange
      const each = await places();

      // Act
      const stopped = await Promise.all(each.map((place) => stoppedAt(place)));

      // Assert
      const gone = stopped.findIndex(({ held }) => held === 0);
      const [there, after] = [stopped.slice(0, gone), stopped.slice(gone)];
      expect(there.length).toBeGreaterThan(1);
      expect(there).toMatchObject(there.map(() => HELD_ALL));
      expect(after).toMatchObject(after.map(() => ({ held: 0 })));
      expect(after.at(-1)).toMatchObject(HELD_NONE);
    },
  );
});

describe("all three, a write the JSON store has to undo", () => {
  it(
    "leaves none of it, nor its journal, where Evolu refused",
    { tags: ["test-id:I-UNDOSTOPS-02", "guarantee:store/together-or-told"] },
    async () => {
      // Arrange
      const all = await undoing();
      all.atEvolu.mockRejectedValue(FULL);

      // Act
      const writing = all.parity.write(WRITE);

      // Assert
      await expect(writing).rejects.toMatchObject({ store: "evolu", heldBy: [] });
      await expect(heldNext(all.storage)).resolves.toBe(0);
      expect(all.storage.files.has(JOURNAL)).toBe(false);
    },
  );

  it(
    "leaves none of it, nor its journal, where the JSON store itself was refused",
    { tags: ["test-id:I-UNDOSTOPS-03", "guarantee:store/together-or-told"] },
    async () => {
      // Arrange
      const all = await undoing();
      all.storage.refusing.add("sliceAdded");

      // Act
      const writing = all.parity.write(WRITE);

      // Assert
      await expect(writing).rejects.toMatchObject({ store: JSONL_FS, heldBy: [] });
      await expect(heldNext(all.storage)).resolves.toBe(0);
      expect(all.storage.files.has(JOURNAL)).toBe(false);
    },
  );
});

describe("all three, the JSON store's disk gone as it wrote", () => {
  it(
    "is said to be held by it alone, its journal there: the undo failed too",
    { tags: ["test-id:I-UNDOSTOPS-04", "guarantee:store/together-or-told"] },
    async () => {
      // Arrange
      const whole = await undoing();
      const opened = whole.files.done.length;
      await whole.parity.write(WRITE);
      const journal = whole.files.done.slice(opened).findIndex((done) => done.startsWith("append"));
      const all = await undoing();
      all.files.stopAfter(journal + 1);

      // Act
      const writing = all.parity.write(WRITE);

      // Assert
      await expect(writing).rejects.toMatchObject({ store: JSONL_FS, heldBy: [JSONL_FS] });
      await expect(heldNext(all.storage)).resolves.toBe(WRITE.length);
    },
  );
});
