import { measureValueSchema } from "dalbo-facts";
import { addNumbered, addStarted, ALONE, namesIn } from "#tests/helpers/readThenWrite/numbered.ts";
import { AGENT_A, AGENT_B } from "#tests/helpers/readThenWrite/stage.ts";
import {
  type Dalbo,
  dalboOn,
  landingAtEachReading,
  pageless,
} from "#tests/helpers/readThenWrite/inMemory.ts";
import { describe, expect, it } from "vitest";
import { countOf } from "#tests/helpers/readThenWrite/told.ts";
import { sliceAddedFact, stateSetFact } from "dalbo-facts/shared-test";
import type { JsonStorage } from "dalbo-store-json/shared-test";

/** A dalbo killed as it writes, and one that was open already and writes next (slice-033c, Design 4; cl-vk7/588#2). */

/** More writes than any reading waits for: past it, one that never settles would go on for good. */
const MOST = measureValueSchema.parse(40);
const WRITE = [sliceAddedFact({ sliceName: "number 1" }), stateSetFact({ note: "number 1" })];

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
  it("is decided by whole or not at all, and no number is given twice", async () => {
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
      expect([names.length - 1, states.length]).toStrictEqual([answer.decidedBy, answer.decidedBy]);
      seen[place] = answer.decidedBy;
    }
    expect(new Set(seen).size, "stopped both before it was sure and after").toBe(2);
  });
});

describe("a write that lands at every reading", () => {
  it("is never missed, nor read in part, however often they come", async () => {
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
  });
});
