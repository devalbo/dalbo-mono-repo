import { describe, expect, it } from "vitest";
import { receipts } from "../../../../src/sliks/queries/sliks.ts";
import { at, labelled, message, relates, rowsOf, seen, VK7, request } from "./sliksRows.ts";
import { toldFrom } from "./told.ts";

/**
 * `receipts` (slice-012d, Design 4; REC-01 to REC-03 as units): what's happened to an agent's own
 * messages at or after `since`, a line a reader with news and a line a message superseded.
 */

const REQUEST = request("A", "cl-vk7", 1, 0, ["cl-rv1"]);
const ANSWER = [message("B", "cl-rv1", 1, 3, ["cl-vk7"]), relates("B", "A", "re", 3)];

describe("each reader's seen, response and answer (REC-01)", () => {
  it("gives a reader's line with all three as they stand", () => {
    // Arrange
    const rows = rowsOf(
      REQUEST,
      seen("A", "cl-rv1", 1),
      labelled("A", "cl-rv1", "accepted", null, 2),
      ...ANSWER,
    );

    // Act, Assert
    expect(receipts(rows, VK7, toldFrom(null))).toStrictEqual([
      {
        kind: "reader",
        number: 1,
        reader: "cl-rv1",
        seen: at(1),
        response: { label: "accepted", because: null },
        answeredBy: [{ writer: "cl-rv1", number: 1 }],
      },
    ]);
  });

  it("gives nothing for a message no reader has done anything with, nor for another's messages", () => {
    // Arrange
    const theirs = message("C", "cl-albo1", 1, 0, ["cl-rv1"]);

    // Act, Assert
    expect(
      receipts(rowsOf(REQUEST, theirs, seen("C", "cl-rv1", 1)), VK7, toldFrom(null)),
    ).toStrictEqual([]);
  });

  it("gives a reader once for each message of the agent's, oldest first", () => {
    // Arrange
    const second = message("C", "cl-vk7", 2, 4, ["cl-albo1"]);
    const rows = rowsOf(second, REQUEST, seen("C", "cl-albo1", 5), seen("A", "cl-rv1", 6));

    // Act, Assert
    expect(receipts(rows, VK7, toldFrom(null)).map((line) => line.number)).toStrictEqual([1, 2]);
  });
});

describe("only what's new since the last look (REC-02)", () => {
  const rows = rowsOf(
    REQUEST,
    seen("A", "cl-rv1", 1),
    labelled("A", "cl-rv1", "accepted", null, 2),
  );

  it("gives a reader whose seen or response is at or after since, the time itself included (SINCE-03)", () => {
    // Act, Assert
    expect(receipts(rows, VK7, toldFrom(at(2)))).toHaveLength(1);
  });

  it("gives nothing when all of it is before since", () => {
    // Act, Assert
    expect(receipts(rows, VK7, toldFrom(at(3)))).toStrictEqual([]);
  });

  it("gives a reader once its answer is new, though its seen and response aren't", () => {
    // Act, Assert
    expect(
      receipts(rowsOf(REQUEST, seen("A", "cl-rv1", 1), ...ANSWER), VK7, toldFrom(at(3))),
    ).toHaveLength(1);
  });
});

describe("a reader's other labels aren't news (Design 4)", () => {
  it("gives nothing new for a nit a reader puts on the message, its response unchanged", () => {
    // Arrange
    const rows = rowsOf(REQUEST, seen("A", "cl-rv1", 1), labelled("A", "cl-rv1", "nit", null, 4));

    // Act, Assert
    expect(receipts(rows, VK7, toldFrom(at(2)))).toStrictEqual([]);
  });
});

describe("a message superseded (REC-03)", () => {
  it("gives a line for a message the agent superseded, once, at or after since", () => {
    // Arrange
    const newer = request("C", "cl-vk7", 2, 5, ["cl-rv1"]);
    const rows = rowsOf(REQUEST, newer, relates("C", "A", "supersedes", 5));

    // Act, Assert
    expect(receipts(rows, VK7, toldFrom(at(5)))).toStrictEqual([
      { kind: "superseded", number: 1, by: 2 },
    ]);
    expect(receipts(rows, VK7, toldFrom(at(6)))).toStrictEqual([]);
  });
});
