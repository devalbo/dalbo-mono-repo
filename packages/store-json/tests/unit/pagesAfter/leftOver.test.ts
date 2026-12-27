import {
  at,
  FIRST,
  LATER,
  leave,
  NOTHING_UNDONE,
  SECOND,
  two,
  twoUnmaking,
  undoneIn,
  wrongPages,
} from "#tests/helpers/afterTheLock.ts";
import { describe, expect, it, vi } from "vitest";
import { SLICE_001, slicePage } from "#tests/helpers/madeUp.ts";
import { fileTextSchema } from "dalbo-facts";
import { jsonPathSchema } from "#src/fileOps.ts";
import { sliceAddedFact } from "dalbo-facts/shared-test";

/** What's found in `pages-to-write/`, and a page that can't be written (slice-033c, Design 13a). */

const NAME = "0b9d6f3e-2f0c-4a55-9d5e-6a1c7d2e8f10.json";
const LAST = sliceAddedFact({ sliceId: "slice-010", sliceName: "the last" });
const LATER_PAGE = slicePage("slice-009");

describe("a file left to be paged that isn't one", () => {
  it.each([
    { what: "half written", text: '{"rows":["ab' },
    { what: "of another shape", text: '{"pages":["slices/slice-001/slice.md"]}' },
    { what: "with no row in it", text: '{"rows":[]}' },
    { what: "empty", text: "" },
  ])(
    "$what: every page is rendered, which is said before it's begun, and it's gone",
    async ({ text }) => {
      // Arrange
      const { storage, one } = await two([FIRST]);
      storage.files.delete(at(SLICE_001));
      leave(storage.files, jsonPathSchema.parse(NAME), fileTextSchema.parse(text));
      const saidByThen = new Map<ReturnType<typeof at>, typeof storage.said.length>();
      const { writeWhole } = one.files.ops;
      vi.spyOn(one.files.ops, "writeWhole").mockImplementation((path, whole) => {
        saidByThen.set(path, storage.said.length);
        return writeWhole(path, whole);
      });

      // Act
      await one.store.write([LATER]);

      // Assert
      await expect(undoneIn(storage)).resolves.toStrictEqual(NOTHING_UNDONE);
      expect(storage.said).toHaveLength(1);
      expect(saidByThen.get(at(SLICE_001))).toBe(1);
    },
  );

  it("stopped before it had its name: it's taken away, and says nothing of any page", async () => {
    // Arrange
    const { storage, one } = await two([FIRST]);
    storage.files.delete(at(SLICE_001));
    leave(
      storage.files,
      jsonPathSchema.parse(`${NAME}.part`),
      fileTextSchema.parse('{"rows":["ab'),
    );

    // Act
    await one.store.write([LATER]);

    // Assert
    await expect(undoneIn(storage)).resolves.toStrictEqual({ wrong: [SLICE_001], left: [] });
    expect(storage.said).toStrictEqual([]);
  });
});

describe("a page that can't be done", () => {
  it("one kept by hand is said and left as it is, and every other is written", async () => {
    // Arrange
    const { storage, one } = await two([FIRST]);
    storage.files.set(at(SLICE_001), "By hand.\n");

    // Act
    await one.store.write([SECOND, LATER]);

    // Assert
    expect(storage.files.get(at(SLICE_001))).toBe("By hand.\n");
    await expect(undoneIn(storage)).resolves.toStrictEqual({ wrong: [SLICE_001], left: [] });
    expect(storage.said).toHaveLength(1);
  });

  it("one that can't be made is said, every other is written, and it's made by the next that can", async () => {
    // Arrange
    const isBroken = vi.fn<() => boolean>().mockReturnValue(false);
    const { storage, one, other } = await twoUnmaking([FIRST], SLICE_001, isBroken);
    isBroken.mockReturnValue(true);

    // Act
    const { written } = await one.store.write([SECOND, LATER]);
    const wrong = await wrongPages(storage);
    isBroken.mockReturnValue(false);
    await other.store.write([LAST]);

    // Assert
    expect([written, wrong, storage.said.length]).toStrictEqual([2, [SLICE_001], 1]);
    expect(storage.files.has(at(LATER_PAGE))).toBe(true);
    await expect(undoneIn(storage)).resolves.toStrictEqual(NOTHING_UNDONE);
  });
});
