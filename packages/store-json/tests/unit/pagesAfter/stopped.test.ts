import {
  AGENT_A,
  FIRST,
  isKnown,
  LATER,
  leftIn,
  meetAt,
  namesIn,
  NOTHING_UNDONE,
  placesOf,
  SECOND,
  type Two,
  two,
  undoneIn,
} from "#tests/helpers/afterTheLock.ts";
import { afterEach, describe, expect, it, vi } from "vitest";

/** A write whose pages come after the lock, stopped or failing at each of its file operations (slice-033c, Design 13a). */

describe("a write killed after each of its file operations", () => {
  it("has its pages written by the next, a dalbo that was open already, and nothing left to do", async () => {
    // Arrange
    const { all } = await placesOf([FIRST], [SECOND]);

    for (const place of all) {
      const { storage, one, other } = await two([FIRST]);
      one.files.stopAfter(place - 1);

      // Act
      await Promise.allSettled([one.store.write([SECOND])]);
      await other.store.write([LATER]);
      const undone = await undoneIn(storage);

      // Assert
      expect(undone, `killed at ${String(place)}`).toStrictEqual(NOTHING_UNDONE);
    }
  });
});

describe("each file operation failing, once the facts are kept", () => {
  it("ends as it would have, and the next write leaves every page right", async () => {
    // Arrange
    const { kept } = await placesOf([FIRST], [SECOND]);
    expect(kept.length).toBeGreaterThan(0);

    for (const place of kept) {
      const { storage, one, other } = await two([FIRST]);
      one.files.failAt(place);

      // Act
      const { written } = await one.store.write([SECOND]);
      const known = await isKnown(storage);
      await other.store.write([LATER]);
      const undone = await undoneIn(storage);

      // Assert
      expect({ written, known, undone }, `failed at ${String(place)}`).toStrictEqual({
        written: 1,
        known: true,
        undone: NOTHING_UNDONE,
      });
    }
  });
});

/** The two it takes, one after the other: refused the second, it has the first in hand. */
interface OneLock {
  readonly whose: "pages'" | "store's";
  readonly of: (storage: Two["storage"]) => Two["storage"]["lock"];
}
const LOCKS: readonly OneLock[] = [
  { whose: "pages'", of: ({ pagesLock }) => pagesLock },
  { whose: "store's", of: ({ lock }) => lock },
];

describe("a lock that stops all of a write's pages, once its facts are kept", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each(LOCKS)(
    "the $whose lock never had: it ends as it would have, says so, and the next writes them",
    async ({ of }) => {
      // Arrange
      const { kept } = await placesOf([FIRST], [SECOND]);
      const { storage, one, other } = await two([FIRST]);
      meetAt(one.files, Math.min(...kept) - 1, () => {
        vi.spyOn(of(storage).port, "tryTake").mockResolvedValue(null);
      });

      // Act
      const { written } = await one.store.write([SECOND]);
      const first = { written, said: storage.said.length, left: leftIn(storage).length };
      vi.restoreAllMocks();
      await other.store.write([LATER]);

      // Assert
      expect(first).toStrictEqual({ written: 1, said: 1, left: 1 });
      expect(JSON.stringify(storage.said)).toMatch(
        /kept; its pages weren't written.*Don't run it again/u,
      );
      await expect(undoneIn(storage)).resolves.toStrictEqual(NOTHING_UNDONE);
    },
  );
});

describe("a store that has moved on, once a write's facts are kept", () => {
  it("stops its pages alone: it ends the same, and its facts are there", async () => {
    // Arrange
    const { kept } = await placesOf([FIRST], [SECOND]);
    const { storage, other } = await two([FIRST]);
    const stillCurrent = vi.fn<() => Promise<void>>().mockResolvedValue();
    const one = await storage.open(AGENT_A, { stillCurrent });
    meetAt(storage.last(), Math.min(...kept) - 1, () => {
      stillCurrent.mockRejectedValue(new Error("moved on"));
    });

    // Act
    const { written } = await one.write([SECOND]);
    const first = { written, said: storage.said.length, left: leftIn(storage).length };
    const names = await namesIn(other);
    await other.store.write([LATER]);

    // Assert
    expect(first).toStrictEqual({ written: 1, said: 1, left: 1 });
    expect(names).toStrictEqual(["the first", "the second"]);
    await expect(undoneIn(storage)).resolves.toStrictEqual(NOTHING_UNDONE);
  });
});
