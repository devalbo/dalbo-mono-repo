import { describe, expect, it } from "vitest";
import { newSliks } from "#src/sliks/queries/sliks.ts";
import { labelled, message, relates, rowsOf, RV1, seen, request } from "./sliksRows.ts";

/**
 * `newSliks` (slice-012d, Design 2; RX-01, RX-02 and RX-04 as units): the messages to an agent it
 * hasn't seen, oldest first, each its page and whether it asks for a response.
 */

const shown = (rows: Parameters<typeof newSliks>[0]) =>
  newSliks(rows, RV1).map(({ page, respond }) => ({
    message: `${page.writer.agent}/${String(page.number)}`,
    respond,
  }));

describe("new messages, unseen, oldest first (RX-01)", () => {
  it("gives each message to the agent it hasn't seen, oldest first, never one it has", () => {
    // Arrange
    const rows = rowsOf(
      message("B", "cl-albo1", 1, 2, ["cl-rv1"]),
      message("A", "cl-vk7", 1, 1, ["cl-rv1"]),
      message("C", "cl-vk7", 2, 3, ["cl-rv1"]),
      seen("C", "cl-rv1", 4),
      message("D", "cl-vk7", 3, 5, ["cl-albo1"]),
    );

    // Act, Assert
    expect(shown(rows).map(({ message: named }) => named)).toStrictEqual([
      "cl-vk7/1",
      "cl-albo1/1",
    ]);
  });

  it("never gives a note to nobody", () => {
    // Act, Assert
    expect(newSliks(rowsOf(message("A", "cl-vk7", 1, 1, [])), RV1)).toStrictEqual([]);
  });

  it("gives each one's page whole, as the page's query makes it", () => {
    // Act
    const [first] = newSliks(rowsOf(message("A", "cl-vk7", 1, 1, ["cl-rv1"])), RV1);

    // Assert
    expect(first?.page).toMatchObject({ number: 1, firstLine: "message A", body: "its body" });
  });
});

describe("a respond line under a request still owed (RX-02)", () => {
  it("asks a response to a direct request, never to a message that isn't one", () => {
    // Arrange
    const rows = rowsOf(
      request("A", "cl-vk7", 1, 1, ["cl-rv1"]),
      message("B", "cl-vk7", 2, 2, ["cl-rv1"]),
    );

    // Act, Assert
    expect(shown(rows).map(({ respond }) => respond)).toStrictEqual([true, false]);
  });

  it("never asks one of a group message, nor of a request answered before it was seen", () => {
    // Arrange
    const rows = rowsOf(
      request("A", "cl-vk7", 1, 1, ["cl-rv1", "cl-albo1"]),
      request("B", "cl-vk7", 2, 2, ["cl-rv1"]),
      message("C", "cl-rv1", 1, 3, ["cl-vk7"]),
      relates("C", "B", "re", 3),
    );

    // Act, Assert
    expect(shown(rows).map(({ respond }) => respond)).toStrictEqual([false, false]);
  });

  it("never asks one already given, nor of a request superseded", () => {
    // Arrange
    const rows = rowsOf(
      request("A", "cl-vk7", 1, 1, ["cl-rv1"]),
      labelled("A", "cl-rv1", "accepted", null, 2),
      request("B", "cl-vk7", 2, 2, ["cl-rv1"]),
      request("C", "cl-vk7", 3, 3, ["cl-rv1"]),
      relates("C", "B", "supersedes", 3),
    );

    // Act, Assert
    expect(shown(rows).map(({ respond }) => respond)).toStrictEqual([false, false, true]);
  });
});

describe("a request is one labelled so as it was written (Design 1)", () => {
  it("never asks a response of a message labelled request after it was written", () => {
    // Arrange
    const rows = rowsOf(
      message("A", "cl-vk7", 1, 1, ["cl-rv1"]),
      labelled("A", "cl-vk7", "request", null, 2),
    );

    // Act, Assert
    expect(shown(rows).map(({ respond }) => respond)).toStrictEqual([false]);
  });
});

describe("nothing new (RX-04)", () => {
  it("gives none when every message to the agent is seen, or none is to it", () => {
    // Arrange
    const rows = rowsOf(message("A", "cl-vk7", 1, 1, ["cl-rv1"]), seen("A", "cl-rv1", 2));

    // Act, Assert
    expect(newSliks(rows, RV1)).toStrictEqual([]);
    expect(newSliks(rowsOf(message("A", "cl-vk7", 1, 1, ["cl-albo1"])), RV1)).toStrictEqual([]);
  });
});
