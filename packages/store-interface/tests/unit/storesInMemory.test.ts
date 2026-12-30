import { agentSchema } from "dalbo-facts";
import { idOf, sliceAddedFact } from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";
import {
  holdsOpen,
  ownRowsOnly,
  type RowsInMemory,
  takesBack,
} from "#shared-test/storesInMemory.ts";

/** The stores in memory keep the interface as the real ones do, or what's put together of them would show nothing (slice-062f). */

const ME = agentSchema.parse("cl-vk7");
const [ONE, TWO] = [sliceAddedFact({}), sliceAddedFact({ sliceId: "slice-002" })];
const FULL = new Error("disk full");
const inMemory = (): RowsInMemory => new Map();
const undone = () => Promise.resolve();
const idsIn = (rows: RowsInMemory) => [...rows.keys()];

describe("a store in memory whose write can be taken back", () => {
  it("is as it was before the write, once that's undone", async () => {
    // Arrange
    const rows = inMemory();
    const { store } = takesBack(rows, ME, undone);
    await store.write([ONE]);

    // Act
    const left = await store.locking(async (hold) => {
      const written = await store.writeHeld([ONE, TWO], hold);
      const during = idsIn(rows);
      await written.undo();
      return during;
    });

    // Assert
    expect(left).toStrictEqual([idOf(ONE, ME), idOf(TWO, ME)]);
    expect(idsIn(rows)).toStrictEqual([idOf(ONE, ME)]);
  });

  it("still has it where the undo fails, in the undo's own words", async () => {
    // Arrange
    const rows = inMemory();
    const { store } = takesBack(rows, ME, () => Promise.reject(FULL));
    const kept = { id: idOf(ONE, ME), author: ME, fact: ONE };

    // Act
    const undo = store.locking(async (hold) => {
      const written = await store.keepHeld([kept], hold);
      return written.undo();
    });

    // Assert
    await expect(undo).rejects.toBe(FULL);
    expect(idsIn(rows)).toStrictEqual([idOf(ONE, ME)]);
  });
});

describe("the lock of a store in memory whose write can be taken back", () => {
  it("is taken once for a body, its writes there made with it", async () => {
    // Arrange
    const { store, lock } = takesBack(inMemory(), ME, undone);
    const kept = { id: idOf(TWO, ME), author: ME, fact: TWO };

    // Act
    await store.exclusive(async () => {
      await store.write([ONE]);
      await store.keep([kept]);
    });

    // Assert
    expect(lock.tries()).toBe(1);
    expect(lock.held.size).toBe(0);
  });
});

describe("a store in memory that holds its write open", () => {
  it("undoes it where what's done meanwhile fails", async () => {
    // Arrange
    const rows = inMemory();
    const store = holdsOpen(rows, ME, () => false);

    // Act
    const writing = store.writeHeld([ONE], () => Promise.reject(FULL));

    // Assert
    await expect(writing).rejects.toBe(FULL);
    expect(rows.size).toBe(0);
  });
});

describe("a store in memory that takes its author's rows alone", () => {
  it("refuses another's", async () => {
    // Arrange
    const store = ownRowsOnly(inMemory(), ME);
    const author = agentSchema.parse("cl-rv1");

    // Act
    const keeping = store.keep([{ id: idOf(ONE, author), author, fact: ONE }]);

    // Assert
    await expect(keeping).rejects.toThrow("refused by the test");
  });
});
