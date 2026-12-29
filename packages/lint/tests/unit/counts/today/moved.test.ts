import { fileTextSchema } from "dalbo-limits";
import { describe, expect, it } from "vitest";
import { HELD } from "#src/counts/held/reading.ts";
import { isSame, movedIn } from "#src/counts/today/moved.ts";
import type { Count, Words } from "#tests/helpers/written.ts";

/** What moved in a list, in a few words (src/counts/today/moved.ts; slice-047d, Design 7). */

const SIZES = HELD.filter(({ list }) => list === "folder-sizes.approved.json");
type Sized = readonly [folder: Words, most: Count];
const listOf = (...rows: readonly Sized[]) =>
  fileTextSchema.parse(
    JSON.stringify({ approvedBy: [], rows: rows.map(([folder, most]) => ({ folder, most })) }),
  );

/** A list whose rows let by a file, with no count. */
const leavingOut = (...files: readonly Words[]) =>
  fileTextSchema.parse(
    JSON.stringify({ approvedBy: [], rows: files.map((file) => ({ package: "one", file })) }),
  );

describe("what moved in a list", () => {
  it.each([
    {
      what: "each way a row can move",
      was: listOf(["a", 13], ["b", 14], ["c", 15], ["d", 16]),
      is: listOf(["a", 14], ["b", 13], ["c", 14], ["e", 13], ["f", 13], ["g", 13]),
      says: "folder-sizes: 3 new, 1 higher, 2 lower, 1 gone",
    },
    { what: "a list made", was: null, is: listOf(["a", 13]), says: "folder-sizes: 1 new" },
    {
      what: "one whose old text can't be read",
      was: fileTextSchema.parse("{"),
      is: listOf(["a", 13]),
      says: "folder-sizes: 1 new",
    },
    {
      what: "rows no different",
      was: listOf(["a", 13]),
      is: listOf(["a", 13]),
      says: "folder-sizes: changed beside its rows",
    },
  ])("says $what", ({ was, is, says }) => {
    // Act
    const said = SIZES.map((one) => movedIn(one, was, is));

    // Assert
    expect(said).toStrictEqual([says]);
  });
});

describe("what moved in a list whose rows have no count", () => {
  it("says which are new and gone, and none as higher or lower", () => {
    // Arrange
    const one = HELD.filter(({ list }) => list === "coverage-exclusions.approved.json");
    const [was, is] = [leavingOut("a", "b"), leavingOut("b", "c", "d")];

    // Act
    const said = one.map((list) => movedIn(list, was, is));

    // Assert
    expect(said).toStrictEqual(["coverage-exclusions: 2 new, 1 gone"]);
  });
});

describe("whether two texts say the same", () => {
  it("goes by what they say, and not by how they're laid out", () => {
    // Arrange
    const text = listOf(["a", 13]);
    const laidOut = fileTextSchema.parse(JSON.stringify(JSON.parse(text), null, 2));

    // Act
    const same = [isSame(text, laidOut), isSame(text, listOf(["a", 14])), isSame(null, text)];

    // Assert
    expect(same).toStrictEqual([true, false, false]);
  });
});
