import {
  type DalboFacts,
  type FactOf,
  type FactType,
  realClock,
  timestampSchema,
} from "dalbo-facts";
import { factOf, sliceAddedFact } from "dalbo-facts/shared-test";
import { setImmediate } from "node:timers/promises";
import { describe, expect, it } from "vitest";
import { journalOf } from "dalbo-store-json";
import type { JsonStorage } from "#shared-test/index.ts";
import { FILES, ME, OTHER } from "#tests/helpers/everyFolder.ts";
import { jsonStorage } from "#tests/helpers/madeUp.ts";

/** One dalbo reads some folders' logs while another writes to several (slice-070a, Design 2). */

const KINDS: readonly FactType<DalboFacts>[] = ["sliceAdded", "repoNamed"];
const ROUNDS = Array.from({ length: 12 }, (_, at) => String(at + 10));

/** A slice and a row of the day, written together: a row in each of two folders. */
const pair = (round: (typeof ROUNDS)[number]): readonly FactOf<DalboFacts>[] => [
  sliceAddedFact({ sliceId: `slice-0${round}` }),
  factOf("repoNamed", { atTime: timestampSchema.parse(`2026-12-14T10:${round}:00.000Z`) }),
];

/** Each pair written, one after another. */
const writing = async (storage: JsonStorage): Promise<void> => {
  const writer = await storage.open(OTHER, { clock: realClock });
  await ROUNDS.reduce(async (before, round) => {
    await before;
    await writer.write(pair(round));
  }, Promise.resolve());
};

type Counts = readonly ReturnType<typeof KINDS.indexOf>[];

/** How many of each kind a reader finds, read together again and again till the writing's over, and once after. */
const readTill = async (
  reader: Awaited<ReturnType<JsonStorage["open"]>>,
  over: AbortSignal,
  found: readonly Counts[],
): Promise<readonly Counts[]> => {
  const last = over.aborted;
  const read = await reader.readTogether(KINDS);
  await setImmediate();
  const all = [...found, KINDS.map((kind) => read.list(kind).length)];
  return last ? all : readTill(reader, over, all);
};

describe("two kinds of two folders, written together while they're read together", () => {
  it("are both found, or neither", async () => {
    // Arrange
    const storage = jsonStorage();
    const reader = await storage.open(ME, { clock: realClock });
    const over = new AbortController();

    // Act
    const written = writing(storage).finally(() => {
      over.abort();
    });
    const [found] = await Promise.all([readTill(reader, over.signal, []), written]);

    // Assert
    const torn = found.filter(([slices, names]) => slices !== names);
    expect(torn).toStrictEqual([]);
    expect(found.at(-1)).toStrictEqual([ROUNDS.length, ROUNDS.length]);
    expect(new Set(found.map(([slices]) => slices)).size).toBeGreaterThan(2);
  });
});

/** The lines of a slice and a row of the day, as a journal has them. */
const linesOfPair = async () => {
  const elsewhere = await jsonStorage().open(OTHER);
  await elsewhere.write(pair("10"));
  const rows = await Promise.all(KINDS.map((each) => elsewhere.list(each)));
  return rows.flatMap((found, at) => found.map((row) => ({ ...row, type: KINDS[at] })));
};

describe("a hold whose own write left its journal", () => {
  it("has that finished before it's told what was added", async () => {
    // Arrange
    const storage = jsonStorage();
    const store = await storage.open(ME);
    const lines = await linesOfPair();

    // Act
    const added = await store.exclusive(async () => {
      await store.write(pair("11"));
      storage.files.set(FILES.journal, journalOf(lines));
      return store.addedSince("sliceAdded", new Set());
    });

    // Assert
    expect(added.rows).toHaveLength(2);
  });
});

describe("a write killed once its journal was there", () => {
  it.each(KINDS)("has its row found by a read of %s alone", async (kind) => {
    // Arrange
    const storage = jsonStorage();
    const reader = await storage.open(ME);
    const lines = await linesOfPair();
    storage.files.set(FILES.journal, journalOf(lines));

    // Act
    const read = await reader.list(kind);

    // Assert
    expect(read).toHaveLength(1);
    expect(storage.files.has(FILES.journal)).toBe(false);
  });
});
