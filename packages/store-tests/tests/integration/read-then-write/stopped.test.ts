import { measureValueSchema } from "dalbo-facts";
import {
  addNumbered,
  addStarted,
  ALONE,
  BEGINNINGS,
  namesIn,
} from "#tests/helpers/readThenWrite/numbered.ts";
import { commanded } from "#tests/helpers/readThenWrite/commanded.ts";
import { AGENT_A, AGENT_B } from "#tests/helpers/readThenWrite/stage.ts";
import {
  type Dalbo,
  dalboOn,
  landingAtEachReading,
  pageless,
} from "#tests/helpers/readThenWrite/inMemory.ts";
import { describe, expect, it, vi } from "vitest";
import { countOf } from "#tests/helpers/readThenWrite/told.ts";
import { sliceAddedFact, stateSetFact } from "dalbo-facts/shared-test";
import type { JsonStorage } from "dalbo-store-json/shared-test";

/** A dalbo killed as it writes, and one that was open already and writes next (slice-033c, Design 4; cl-vk7/588#2). */

/** More writes than any reading waits for: past it, one that never settles would go on for good. */
const MOST = measureValueSchema.parse(40);
/** Of two slices, so in two logs: stopped between their appends, half of it is there. */
const WRITE = [
  sliceAddedFact({ sliceName: "number 1" }),
  stateSetFact({ sliceId: "slice-002", note: "number 1" }),
];

interface Both {
  readonly storage: JsonStorage;
  readonly next: Dalbo;
  readonly killed: Dalbo;
}

/** Two dalbos on one store, open before either has written. */
const both = async (): Promise<Both> => {
  const storage = pageless();
  const next = await dalboOn(storage, AGENT_A);
  const killed = await dalboOn(storage, AGENT_B);
  return { storage, next, killed };
};

type Place = Parameters<Dalbo["files"]["stopAfter"]>[0];
/** Each place a write can be stopped at: after none of its file operations, after one, and so to the last. */
const stops = async (): Promise<readonly Place[]> => {
  const { killed } = await both();
  const before = killed.files.done.length;
  await killed.store.write(WRITE);
  return Array.from({ length: killed.files.done.length - before }, (_, at) => at);
};

describe("a write stopped after each of its file operations", () => {
  it(
    "is decided by whole or not at all, and no number is given twice",
    { tags: ["test-id:I-STOPPED-01", "guarantee:store/kept-whole"] },
    async () => {
      // Arrange
      const places = await stops();
      const seen: ReturnType<typeof countOf>[] = [];

      for (const place of places) {
        const { storage, next, killed } = await both();
        killed.files.stopAfter(place);

        // Act
        await Promise.allSettled([killed.store.write(WRITE)]);
        const { answer } = await addNumbered(next.store, ALONE);
        const later = await dalboOn(storage, AGENT_A);
        const names = await namesIn(later.store);
        const states = await later.store.list("sliceStateSet");

        // Assert
        expect(new Set(names).size, `stopped after ${String(place)}`).toBe(names.length);
        expect([names.length - 1, states.length]).toStrictEqual([
          answer.decidedBy,
          answer.decidedBy,
        ]);
        seen[place] = answer.decidedBy;
      }
      expect(new Set(seen).size, "stopped both before it was sure and after").toBe(2);
    },
  );
});

describe("a write stopped after each of its file operations, looked at with no lock", () => {
  it.each(BEGINNINGS)(
    "is there whole or not at all, begun %s",
    { tags: ["test-id:I-STOPPED-02", "guarantee:store/kept-whole"] },
    async (begins) => {
      // Arrange
      const places = await stops();
      const seen = new Set<ReturnType<typeof countOf>>();

      for (const place of places) {
        const { next, killed } = await both();
        killed.files.stopAfter(place);

        // Act
        await Promise.allSettled([killed.store.write(WRITE)]);
        const { rows } = await next.store.readOnly({
          begins,
          first: () => Promise.resolve(null),
          kinds: ["sliceAdded", "sliceStateSet"],
        });
        const slices = countOf(rows.list("sliceAdded"));

        // Assert
        expect(rows.list("sliceStateSet"), `stopped after ${String(place)}`).toHaveLength(slices);
        seen.add(slices);
      }
      expect(seen.size, "stopped both before it was sure and after").toBe(2);
    },
  );
});

/** Every row's line in every log, as it's written there: a reader takes a row there twice for one. */
const linesIn = ({ files }: Pick<JsonStorage, "files">) =>
  [...files]
    .filter(([path]) => path.endsWith(".log.jsonl"))
    .flatMap(([, text]) => text.split("\n"))
    .filter((line) => line !== "");

describe("a write stopped once a command had read, and before it had the lock", () => {
  it(
    "is put right once, however many kinds the command names (cl-rp1/744#1)",
    { tags: ["test-id:I-STOPPED-03", "guarantee:store/kept-whole"] },
    async () => {
      // Arrange
      const places = await stops();
      const seen = new Set<ReturnType<typeof countOf>>();

      for (const place of places) {
        const { storage, next, killed } = await both();
        killed.files.stopAfter(place);

        // Act
        const { answer } = await next.store.readThenWrite({
          begins: "now",
          first: () => Promise.resolve(null),
          kinds: ["sliceAdded", "sliceStateSet", "sliceOwnerSet"],
          before: async () => {
            await Promise.allSettled([killed.store.write(WRITE)]);
            return { is: "hold", found: null };
          },
          decide: (rows) =>
            Promise.resolve({
              facts: [sliceAddedFact({ sliceName: "of the command's own" })],
              answer: [rows.list("sliceAdded").length, rows.list("sliceStateSet").length],
            }),
        });
        const lines = linesIn(storage);

        // Assert
        const [slices = 0] = answer;
        expect(answer).toStrictEqual([slices, slices]);
        expect(lines, `stopped after ${String(place)}`).toHaveLength(slices * WRITE.length + 1);
        expect(new Set(lines).size).toBe(lines.length);
        seen.add(measureValueSchema.parse(slices));
      }
      expect(seen.size, "stopped both before it was sure and after").toBe(2);
    },
  );
});

describe("a write refused partway, in a store that has nothing to undo it but itself", () => {
  it(
    "keeps none of it, and the next has the store",
    { tags: ["test-id:I-STOPPED-04", "guarantee:store/kept-whole"] },
    async () => {
      // Arrange
      const { storage, next, killed } = await both();
      storage.refusing.add("sliceStateSet");

      // Act
      await expect(addStarted(killed.store)).rejects.toThrow(Error);
      storage.refusing.clear();
      const before = await namesIn(next.store);
      await addStarted(next.store);

      // Assert
      expect(before).toStrictEqual([]);
      await expect(namesIn(next.store)).resolves.toStrictEqual(["number 1"]);
    },
  );
});

describe("a store brought up to date once a command had read, and before it had the lock", () => {
  it(
    "refuses it, and nothing is written",
    { tags: ["test-id:I-STOPPED-05", "guarantee:store/kept-whole"] },
    async () => {
      // Arrange
      const storage = pageless();
      const stillCurrent = vi.fn<() => Promise<void>>().mockResolvedValue();
      const opened = await storage.open(AGENT_A, { stillCurrent });
      const other = await dalboOn(storage, AGENT_B);

      // Act
      const adding = addNumbered(commanded(opened), {
        ...ALONE,
        beforeTheLock: () => {
          stillCurrent.mockRejectedValue(new Error("moved on"));
          return Promise.resolve();
        },
      });

      // Assert
      await expect(adding).rejects.toThrow("moved on");
      await expect(namesIn(other.store)).resolves.toStrictEqual([]);
    },
  );
});

describe("a write that lands at every reading", () => {
  it(
    "is never missed, nor read in part, however often they come",
    { tags: ["test-id:I-STOPPED-06", "guarantee:store/kept-whole"] },
    async () => {
      // Arrange
      const { storage, next, killed: writes } = await both();
      await addStarted(writes.store);
      const landed = landingAtEachReading(next, {
        lock: storage.lock,
        land: () => addStarted(writes.store),
        most: MOST,
      });

      // Act
      const { answer } = await next.store.readThenWrite({
        begins: "now",
        first: () => Promise.resolve(null),
        kinds: ["sliceAdded", "sliceStateSet"],
        before: () => Promise.resolve({ is: "hold", found: null }),
        decide: (rows) =>
          Promise.resolve({
            facts: null,
            answer: [countOf(rows.list("sliceAdded")), rows.list("sliceStateSet").length],
          }),
      });

      // Assert
      expect(landed.times()).toBeGreaterThan(1);
      expect(landed.times()).toBeLessThan(MOST);
      expect(answer).toStrictEqual([landed.times() + 1, landed.times() + 1]);
    },
  );
});

describe("a write that lands at every reading of a look", () => {
  it(
    "is read whole, though the look has no lock to put it right under",
    { tags: ["test-id:I-STOPPED-07", "guarantee:store/kept-whole"] },
    async () => {
      // Arrange
      const { storage, next, killed: writes } = await both();
      await addStarted(writes.store);
      const landed = landingAtEachReading(next, {
        lock: storage.lock,
        land: () => addStarted(writes.store),
        most: MOST,
      });

      // Act
      const { rows } = await next.store.readOnly({
        begins: "now",
        first: () => Promise.resolve(null),
        kinds: ["sliceAdded", "sliceStateSet"],
      });

      // Assert
      const slices = countOf(rows.list("sliceAdded"));
      expect(landed.times()).toBeGreaterThan(1);
      expect(slices).toBe(landed.times() + 1);
      expect(rows.list("sliceStateSet")).toHaveLength(slices);
    },
  );
});
