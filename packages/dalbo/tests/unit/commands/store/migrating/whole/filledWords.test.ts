import { heldStoreSchema, type OldRow, timestampSchema } from "dalbo-facts";
import { rawRowOf } from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";
import { beforeWords } from "#src/commands/store/migrating/said/doneWords.ts";
import { filledWords } from "#src/commands/store/migrating/whole/filledWords.ts";
import { oldIdOf, VK7 } from "#tests/helpers/older/oldMessages.ts";

/** What's said of the rows a store lacked, and of a run that finished one that stopped (slice-062h, Design 9). */

const EVOLU = heldStoreSchema.enum.evolu;
const SLICE: OldRow = {
  type: "sliceAdded",
  id: oldIdOf("S"),
  author: VK7,
  fields: rawRowOf("sliceAdded", { sliceId: "slice-014" }),
};
const seen = (letter: Parameters<typeof oldIdOf>[0]): OldRow => ({
  type: "slikSeen",
  id: oldIdOf(letter),
  author: VK7,
  fields: rawRowOf("slikSeen"),
});

describe("the rows a store lacked", () => {
  it("says nothing of none", () => {
    // Act
    const said = filledWords(EVOLU, []);

    // Assert
    expect(said).toStrictEqual([]);
  });

  it("says one as one, and names it", () => {
    // Act
    const said = filledWords(EVOLU, [SLICE]);

    // Assert
    expect(said).toStrictEqual([
      "evolu lacked 1 row the others had, and has it now: 1 sliceAdded",
      "sliceAdded slice-014 SSSSSSSS",
    ]);
  });

  it("names all of three, and counts none past them", () => {
    // Act
    const said = filledWords(EVOLU, [SLICE, seen("A"), seen("B")]);

    // Assert
    expect(said.slice(1)).toStrictEqual([
      "sliceAdded slice-014 SSSSSSSS",
      "slikSeen AAAAAAAA",
      "slikSeen BBBBBBBB",
    ]);
  });

  it("counts by kind, most first, and two with as many in the order dalbo lists them", () => {
    // Arrange
    const labelled: OldRow = { ...seen("L"), type: "rowLabelled" };

    // Act
    const [first, ...rest] = filledWords(EVOLU, [labelled, seen("A"), SLICE, seen("B")]);

    // Assert
    expect(first).toBe(
      "evolu lacked 4 rows the others had, and has them now: 2 slikSeen, 1 sliceAdded, 1 rowLabelled",
    );
    expect(rest.at(-1)).toBe("and 1 more");
  });
});

describe("a run that finished one that stopped", () => {
  it("says when that had begun", () => {
    // Act
    const said = beforeWords({
      finished: timestampSchema.parse("2026-12-30T14:19:00.000Z"),
      last: null,
    });

    // Assert
    expect(said).toStrictEqual([["a run that stopped at 14:19 is finished"]]);
  });
});
