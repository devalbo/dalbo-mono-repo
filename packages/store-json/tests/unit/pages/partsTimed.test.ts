import { type ShownWords, shownWords } from "dalbo-brands";
import { type HoldPart, type MeasureValue, measureValueSchema, type TimesPart } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import type { JsonStorage, OpenedJson } from "#shared-test/index.ts";
import { AUTHOR, ONE, TWO } from "#tests/helpers/afterWrite.ts";
import { jsonStorage } from "#tests/helpers/madeUp.ts";

/** Where a hold of the pages' lock went, told by its parts (slice-033d3, Design 1). */

/** Which file operations were done in a part, by their place among all there were, and each part with whether the pages' lock was had. */
const partsOf = (storage: JsonStorage) => {
  const parts: HoldPart[] = [];
  const inOne = new Set<MeasureValue>();
  const nested = new Set<HoldPart>();
  const going = new Set<HoldPart>();
  /** Those a lock was asked for in: its wait is told by itself, and would be counted in the part too. */
  const lockedIn = new Set<HoldPart>();
  const part: TimesPart = async (name, body) => {
    if (going.size > 0) nested.add(name);
    going.add(name);
    parts.push(name);
    const from = storage.last().done.length;
    const tries = storage.lock.tries();
    try {
      return await body();
    } finally {
      going.delete(name);
      if (storage.lock.tries() !== tries) lockedIn.add(name);
      const to = storage.last().done.length;
      for (const at of Array.from({ length: to - from }, (_, more) => from + more))
        inOne.add(measureValueSchema.parse(at));
    }
  };
  /** The operations in no part, from the first part's beginning on. */
  const inNone = () => {
    const first = Math.min(...inOne);
    return storage
      .last()
      .done.filter((_, at) => at > first && !inOne.has(measureValueSchema.parse(at)));
  };
  return { part, parts, nested, lockedIn, inNone };
};

/** Each once, where the same comes twice or more in a row. */
const inOrder = (parts: readonly HoldPart[]): readonly HoldPart[] =>
  parts.filter((part, at) => part !== parts[at - 1]);

describe("a write's pages, the lock had for them (slice-033d3)", () => {
  it("are read, looked up, made and written, each told, and every file operation is in one", async () => {
    // Arrange
    const storage = jsonStorage();
    const { part, parts, nested, lockedIn, inNone } = partsOf(storage);
    const store = await storage.open(AUTHOR, { part });

    // Act
    await store.write([ONE]);

    // Assert
    // Read twice: whether its rows are still to be put on pages, then the rows.
    expect(parts.slice(0, 3)).toStrictEqual(["pages read", "pages read", "pages looked up"]);
    expect(inOrder(parts)).toStrictEqual([
      "pages read",
      "pages looked up",
      "pages made",
      "pages written",
    ]);
    expect(inNone()).toStrictEqual([]);
    expect([...nested, ...lockedIn]).toStrictEqual([]);
  });
});

type Doing = (store: OpenedJson) => Promise<void>;
/** What's done, and its parts in order. */
const EACH: readonly (readonly [ShownWords, Doing, readonly HoldPart[]])[] = [
  [
    shownWords("every page rendered"),
    async (store) => {
      await store.everyPage(false);
    },
    // Its pages are in two folders, so in two turns, each reading the logs again first.
    [
      "pages read",
      "pages made",
      "pages looked up",
      "pages read",
      "pages written",
      "pages read",
      "pages written",
    ],
  ],
  [
    shownWords("every page looked at"),
    async (store) => {
      await store.everyPage(true);
    },
    ["pages read", "pages looked up"],
  ],
  [
    shownWords("a staging"),
    (store) => store.staging(() => Promise.resolve()),
    [
      "pages read",
      "pages looked up",
      "pages read",
      "pages looked up",
      "pages written",
      "pages looked up",
    ],
  ],
];

describe("what else has the pages' lock (slice-033d3)", () => {
  it.each(EACH)(
    "%s: every file operation is in one part, and one alone",
    async (_what, does, itsParts) => {
      // Arrange
      const storage = jsonStorage();
      const before = await storage.open(AUTHOR);
      await before.write([ONE, TWO]);
      for (const page of [...storage.files.keys()].filter((file) => file.endsWith(".md")))
        storage.files.delete(page);
      const { part, parts, nested, inNone } = partsOf(storage);
      const store = await storage.open(AUTHOR, { part });

      // Act
      await does(store);

      // Assert
      expect(inOrder(parts)).toStrictEqual(itsParts);
      expect(inNone()).toStrictEqual([]);
      expect([...nested]).toStrictEqual([]);
    },
  );

  it("which pages a staging has is looked up in a part too, its last", async () => {
    // Arrange
    const storage = jsonStorage();
    const { part, parts } = partsOf(storage);
    const store = await storage.open(AUTHOR, { part });
    await store.write([ONE]);

    // Act
    await store.staging(() => Promise.resolve());

    // Assert
    expect(parts.at(-1)).toBe("pages looked up");
  });
});
