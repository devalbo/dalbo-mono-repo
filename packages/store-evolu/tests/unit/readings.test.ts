import { agentSchema, FACTS, storeFolderSchema } from "dalbo-facts";
import {
  memoryLock,
  memoryStore,
  READING_CASES,
  sliceAddedFact,
  steppedClock,
  timedBy,
  waitOf,
} from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";
import { othersOf } from "../../shared-test/othersOf.ts";
import { everyEvoluStore } from "#src/evoluReader.ts";
import { folderLocked } from "#src/folderLocked.ts";

/** Evolu's kinds read by its ids, every author's together (slice-033c, Designs 3 and 4). */

const [ME, OTHER] = [agentSchema.parse("agent-a"), agentSchema.parse("agent-b")];

/** This author's database, and another's. */
const opened = () => {
  const [own, other] = [memoryStore(FACTS, new Map(), ME), memoryStore(FACTS, new Map(), OTHER)];
  const store = folderLocked(everyEvoluStore(own, othersOf([other])), {
    folder: storeFolderSchema.parse("/stores/a"),
    held: null,
    lock: memoryLock().port,
    timing: timedBy(steppedClock()),
    lockWait: waitOf(40),
  });
  return { store, other };
};

const freshlyOpened = () => Promise.resolve(opened().store);
describe("Evolu, read as each store is", () => {
  it.each(READING_CASES)("$says", async ({ tried }) => {
    // Arrange, Act
    const { found, wanted } = await tried(freshlyOpened);

    // Assert
    expect(found).toStrictEqual(wanted);
  });
});

describe("Evolu, with another author's database beside", () => {
  it("has another author's rows among what's read, and among what's added", async () => {
    // Arrange
    const { store, other } = opened();
    await other.write([sliceAddedFact()]);

    // Act
    const read = await store.readTogether(["sliceAdded"]);
    const added = await store.exclusive(() => store.addedSince("sliceAdded", new Set()));

    // Assert
    expect(read.list("sliceAdded").map(({ author }) => author)).toStrictEqual([OTHER]);
    expect(added.rows.map(({ author }) => author)).toStrictEqual([OTHER]);
  });
});
