import { describe, expect, it } from "vitest";
import { gapsIn, type ListedIn } from "#src/gaps.ts";
import {
  type FactId,
  factIdSchema,
  factTypeNameSchema,
  type Agent,
  agentSchema,
  JSONL_FS,
} from "dalbo-facts";

/** The stores' lists to the gaps, each naming its store (slice-003a3, Design 11), as a pure function. */

const TYPE = factTypeNameSchema.parse("sliceAdded");
const A = agentSchema.parse("agent-a");
const B = agentSchema.parse("agent-b");

/** A row of an id, told apart by its letter, as `author`'s. */
const rowBy = (letter: "a" | "b" | "c", author: Agent | null) => ({
  id: factIdSchema.parse(letter.repeat(22)),
  author,
});
/** A row as agent-a's. */
const row = (letter: Parameters<typeof rowBy>[0]) => rowBy(letter, A);
type Row = { readonly id: FactId; readonly author: Agent | null };

const lists = (
  sqlite: readonly Row[],
  evolu: readonly Row[],
  json: readonly Row[],
): readonly ListedIn<Row>[] => [
  { store: "sqlite", copiedBy: "anybody", rows: sqlite },
  { store: "evolu", copiedBy: "its-author", rows: evolu },
  { store: JSONL_FS, copiedBy: "anybody", rows: json },
];

/** The gaps, as the id's letter and where each is missing. */
const said = (given: readonly ListedIn<Row>[]) =>
  gapsIn(TYPE, given).map(({ id, missingFrom }) => `${id.slice(0, 1)} ${missingFrom}`);

describe("gapsIn", () => {
  it("is none when the three hold the same, or nothing", () => {
    // Act, Assert
    expect(said(lists([row("a")], [row("a")], [row("a")]))).toStrictEqual([]);
    expect(said(lists([], [], []))).toStrictEqual([]);
  });

  it("names each store a fact is missing from, whichever holds it", () => {
    // Act, Assert
    expect(said(lists([row("a"), row("b")], [row("a"), row("c")], [row("a")]))).toStrictEqual([
      "b evolu",
      "b jsonl-fs",
      "c sqlite",
      "c jsonl-fs",
    ]);
  });
});

describe("gapsIn, of one fact under two authors", () => {
  it("compares authors store by store, Evolu agreeing with either of two it holds a fact under", () => {
    // Arrange
    const both = [rowBy("a", A), rowBy("a", B)];

    // Act, Assert
    expect(said(lists([rowBy("a", B)], both, [rowBy("a", A)]))).toStrictEqual(["a neither"]);
    expect(said(lists([rowBy("a", B)], both, [rowBy("a", B)]))).toStrictEqual([]);
  });

  it("agrees with either author the first store that holds a fact has it under", () => {
    // Arrange
    const both = [rowBy("a", A), rowBy("a", B)];

    // Act, Assert
    expect(said(lists(both, [rowBy("a", A)], [rowBy("a", B)]))).toStrictEqual([]);
  });

  it("names the two stores that hold a fact under different authors, and whose each says it is", () => {
    // Act
    const [gap, ...rest] = gapsIn(TYPE, lists([row("a")], [row("a")], [rowBy("a", null)]));

    // Assert
    expect(rest).toStrictEqual([]);
    expect(gap).toMatchObject({
      missingFrom: "neither",
      copiedBy: "anybody",
      heldAs: [
        { store: "sqlite", author: A },
        { store: JSONL_FS, author: null },
      ],
    });
  });
});

describe("a gap", () => {
  it("says who may copy each, as the store that lacks it was given", () => {
    // Act
    const gaps = gapsIn(TYPE, lists([row("a")], [], []));

    // Assert
    expect(gaps).toMatchObject([
      { missingFrom: "evolu", copiedBy: "its-author" },
      { missingFrom: JSONL_FS, copiedBy: "anybody" },
    ]);
  });
});
