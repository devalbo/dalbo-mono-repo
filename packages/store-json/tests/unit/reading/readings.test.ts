import { counted, type Inferred } from "dalbo-brands";
import { agentSchema } from "dalbo-facts";
import { factOf, READING_CASES, sliceAddedFact, stateSetFact } from "dalbo-facts/shared-test";
import { z } from "zod";
import { describe, expect, it, vi } from "vitest";
import { jsonStorage } from "#tests/helpers/madeUp.ts";

/** The JSON store's kinds read by its logs twice over, and a hold's one reading of them (slice-033c, Designs 3 and 4). */

const [ME, OTHER] = [agentSchema.parse("cl-vk7"), agentSchema.parse("cl-rv1")];
const BEFORE = sliceAddedFact({});
/** Rows of three logs, so a write stopped partway can have some of them there. */
const WRITE = [stateSetFact({}), factOf("repoNamed", {}), factOf("agentAdded", {})];

const freshlyOpened = () => jsonStorage().open(ME);
describe("the JSON store", () => {
  it.each(READING_CASES)("$says", async ({ tried }) => {
    // Arrange, Act
    const { found, wanted } = await tried(freshlyOpened);

    // Assert
    expect(found).toStrictEqual(wanted);
  });
});

const steps = counted("a write's steps done before it stops", z.int().nonnegative());

/** A store open to read while another's write stops after so many of its file operations, its opening's among them. */
const besideAStop = async (stopAfter: Inferred<typeof steps>) => {
  const storage = jsonStorage();
  const others = await storage.open(OTHER);
  await others.write([BEFORE]);
  const reader = await storage.open(ME);
  await storage
    .open(OTHER, { stopAfter })
    .then((writer) => writer.write(WRITE))
    .catch(() => null);
  return reader;
};
const STOPS = Array.from({ length: 16 }, (_, at) => steps.parse(at));

describe("a write stopped partway", () => {
  it.each(STOPS)("after %i of its steps is read whole or not at all", async (stopAfter) => {
    // Arrange
    const reader = await besideAStop(stopAfter);

    // Act
    const read = await reader.readTogether(["sliceStateSet", "repoNamed", "agentAdded"]);

    // Assert
    const [states, names, agents] = [
      read.list("sliceStateSet").length,
      read.list("repoNamed").length,
      read.list("agentAdded").length,
    ];
    expect([states, names, agents]).toStrictEqual([states, states, states]);
  });

  it.each(STOPS)("after %i has its rows among what's added since, or none", async (stopAfter) => {
    // Arrange
    const reader = await besideAStop(stopAfter);

    // Act
    const { states, names } = await reader.exclusive(async () => {
      const inStates = await reader.addedSince("sliceStateSet", new Set());
      const inNames = await reader.addedSince("repoNamed", new Set());
      return { states: inStates, names: inNames };
    });
    const listed = await reader.list("sliceStateSet");

    // Assert
    expect(states.rows).toHaveLength(names.rows.length);
    expect(listed).toHaveLength(states.rows.length);
  });
});

describe("those stops", () => {
  it("leave a write read in one, and not in another", async () => {
    // Arrange
    const readers = await Promise.all(STOPS.map((stopAfter) => besideAStop(stopAfter)));

    // Act
    const read = await Promise.all(readers.map((reader) => reader.readTogether(["repoNamed"])));

    // Assert
    expect(new Set(read.map((rows) => rows.list("repoNamed").length))).toStrictEqual(
      new Set([0, 1]),
    );
  });
});

/** A store with a slice in it, each reading of that slice's log counted from here. */
const counting = async () => {
  const storage = jsonStorage();
  const others = await storage.open(OTHER);
  await others.write([BEFORE]);
  const store = await storage.open(ME);
  const reads = vi.spyOn(storage.last().ops, "read");
  return {
    store,
    timesRead: () => reads.mock.calls.filter(([path]) => path.endsWith("slice.log.jsonl")).length,
  };
};

describe("a hold", () => {
  it("reads the logs once for what's added and its first write", async () => {
    // Arrange
    const { store, timesRead } = await counting();

    // Act
    const times = await store.exclusive(async () => {
      await store.addedSince("sliceAdded", new Set());
      await store.addedSince("sliceStateSet", new Set());
      await store.write([stateSetFact({})]);
      return timesRead();
    });

    // Assert
    expect(times).toBe(1);
  });

  it("reads them again once it has written, so its own rows are among what's added", async () => {
    // Arrange
    const { store, timesRead } = await counting();

    // Act
    const { added, times } = await store.exclusive(async () => {
      await store.write([stateSetFact({})]);
      const since = await store.addedSince("sliceStateSet", new Set());
      return { added: since, times: timesRead() };
    });

    // Assert
    expect(added.rows).toHaveLength(1);
    expect(times).toBe(2);
  });
});

describe("a hold's reading, let go", () => {
  it("is made again after an undo, whose rows are gone", async () => {
    // Arrange
    const { store } = await counting();

    // Act
    const added = await store.exclusive(() =>
      store.locking(async (hold) => {
        const written = await store.writeHeld([stateSetFact({})], hold);
        await store.addedSince("sliceStateSet", new Set());
        await written.undo();
        return store.addedSince("sliceStateSet", new Set());
      }),
    );

    // Assert
    expect(added.rows).toStrictEqual([]);
  });

  it("is made again by the next hold", async () => {
    // Arrange
    const { store, timesRead } = await counting();

    // Act
    await store.addedSince("sliceAdded", new Set());
    await store.addedSince("sliceAdded", new Set());

    // Assert
    expect(timesRead()).toBe(2);
  });
});

describe("the JSON store's rows looked at again by id", () => {
  it("are those its logs have of the ids asked, and no other", async () => {
    // Arrange
    const store = await freshlyOpened();
    await store.write(WRITE);
    const names = await store.list("repoNamed");
    const ids = new Set(names.map(({ id }) => id));

    // Act
    const found = await store.everyRowOf("repoNamed", ids);
    const none = await store.everyRowOf("agentAdded", ids);

    // Assert
    expect(names).toHaveLength(1);
    expect(found).toStrictEqual(names);
    expect(none).toStrictEqual([]);
  });
});
