import { describe, expect, it } from "vitest";
import { owed } from "#src/sliks/queries/sliks.ts";
import {
  ALBO1,
  asRequest,
  labelled,
  message,
  relates,
  rowsOf,
  RV1,
  seen,
  VK7,
  request,
} from "./sliksRows.ts";

/**
 * `owed` (slice-012d, Design 3; OWED-01 to OWED-06 as units): each direct request to an agent it has
 * seen and not answered (an `re` by the agent), declined or superseded, oldest first.
 */

const numbersFor = (agent: Parameters<typeof owed>[1], rows: Parameters<typeof owed>[0]) =>
  owed(rows, agent).map(({ writer, number }) => `${writer}/${String(number)}`);
const numbers = (rows: Parameters<typeof owed>[0]) => numbersFor(RV1, rows);

const REQUEST = request("A", "cl-vk7", 1, 0, ["cl-rv1"]);

describe("owed, a request seen and not answered (OWED-01)", () => {
  it("owes a request the agent has seen", () => {
    // Act, Assert
    expect(numbers(rowsOf(REQUEST, seen("A", "cl-rv1", 1)))).toStrictEqual(["cl-vk7/1"]);
  });

  it("owes nothing once the agent answers it, an re of its own", () => {
    // Arrange
    const answer = message("B", "cl-rv1", 1, 2, ["cl-vk7"]);

    // Act, Assert
    expect(
      numbers(rowsOf(REQUEST, seen("A", "cl-rv1", 1), answer, relates("B", "A", "re", 2))),
    ).toStrictEqual([]);
  });

  it("owes nothing once the agent declines it", () => {
    // Arrange
    const declined = labelled("A", "cl-rv1", "declined", "not mine", 2);

    // Act, Assert
    expect(numbers(rowsOf(REQUEST, seen("A", "cl-rv1", 1), declined))).toStrictEqual([]);
  });

  it("gives each owed one's writer, number, time, first line and no response", () => {
    // Act, Assert
    expect(owed(rowsOf(REQUEST, seen("A", "cl-rv1", 1)), RV1)).toStrictEqual([
      {
        writer: VK7,
        number: 1,
        at: "2026-12-21T10:00:00.000Z",
        firstLine: "message A",
        response: null,
      },
    ]);
  });
});

describe("owed, accepted and questioned stay owed (OWED-02)", () => {
  it.each([
    ["accepted", null],
    ["questioned", "which head?"],
  ])("owes one %s, shown with it", (label, because) => {
    // Arrange
    const said = labelled("A", "cl-rv1", label, because, 2);

    // Act, Assert
    expect(owed(rowsOf(REQUEST, seen("A", "cl-rv1", 1), said), RV1)[0]?.response).toStrictEqual({
      label,
      because,
    });
  });
});

describe("owed, only an re by the agent answers (OWED-03)", () => {
  it.each<Parameters<typeof relates>[2]>(["adds", "corrects"])(
    "still owes one the agent %s (OWED-07)",
    (relation) => {
      // Arrange
      const more = message("B", "cl-rv1", 1, 2, ["cl-vk7"]);

      // Act, Assert
      expect(
        numbers(rowsOf(REQUEST, seen("A", "cl-rv1", 1), more, relates("B", "A", relation, 2))),
      ).toStrictEqual(["cl-vk7/1"]);
    },
  );

  it("still owes one another agent answered", () => {
    // Arrange
    const theirs = message("B", "cl-albo1", 1, 2, ["cl-vk7"]);

    // Act, Assert
    expect(
      numbers(rowsOf(REQUEST, seen("A", "cl-rv1", 1), theirs, relates("B", "A", "re", 2))),
    ).toStrictEqual(["cl-vk7/1"]);
  });

  it("never owes one the agent answered before seeing it", () => {
    // Arrange
    const answer = message("B", "cl-rv1", 1, 1, ["cl-vk7"]);

    // Act, Assert
    expect(
      numbers(rowsOf(REQUEST, answer, relates("B", "A", "re", 1), seen("A", "cl-rv1", 2))),
    ).toStrictEqual([]);
  });
});

describe("owed, a superseded request (OWED-04)", () => {
  it("owes nothing for one superseded, and owes the one superseding it only once seen", () => {
    // Arrange
    const newer = request("B", "cl-vk7", 2, 2, ["cl-rv1"]);
    const rows = [REQUEST, seen("A", "cl-rv1", 1), newer, relates("B", "A", "supersedes", 2)];

    // Act, Assert
    expect(numbers(rowsOf(...rows))).toStrictEqual([]);
    expect(numbers(rowsOf(...rows, seen("B", "cl-rv1", 3)))).toStrictEqual(["cl-vk7/2"]);
  });
});

describe("owed, never from unseen, a group, or what isn't a request (OWED-06)", () => {
  it("owes nothing for a request unseen", () => {
    // Act, Assert
    expect(numbers(rowsOf(REQUEST))).toStrictEqual([]);
  });

  it("owes nothing for a group message, nor for one that isn't a request", () => {
    // Arrange
    const group = request("B", "cl-vk7", 2, 1, ["cl-rv1", "cl-albo1"]);
    const plain = message("C", "cl-vk7", 3, 1, ["cl-rv1"]);
    const rows = rowsOf(group, plain, seen("B", "cl-rv1", 2), seen("C", "cl-rv1", 2));

    // Act, Assert
    expect(numbers(rows)).toStrictEqual([]);
  });

  it("owes nothing for a note to nobody, though it were labelled a request", () => {
    // Arrange
    const note = [...message("B", "cl-vk7", 2, 1, []), asRequest("B", "cl-vk7", 1)];

    // Act, Assert
    expect(numbers(rowsOf(note, seen("B", "cl-rv1", 2)))).toStrictEqual([]);
  });

  it("owes another agent's requests to that agent alone, oldest first", () => {
    // Arrange
    const toAlbo = request("B", "cl-vk7", 2, 1, ["cl-albo1"]);
    const later = request("C", "cl-rv1", 1, 2, ["cl-albo1"]);
    const rows = rowsOf(REQUEST, toAlbo, later, seen("C", "cl-albo1", 3), seen("B", "cl-albo1", 4));

    // Act, Assert
    expect(numbersFor(ALBO1, rows)).toStrictEqual(["cl-vk7/2", "cl-rv1/1"]);
  });
});
