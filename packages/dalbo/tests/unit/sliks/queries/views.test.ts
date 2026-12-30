import { describe, expect, it } from "vitest";
import { agentsOf, unread } from "#src/sliks/queries/views.ts";
import { unseenCountSchema } from "#src/sliks/queries/views.contract.ts";
import { owner, sliceRowsOf } from "./sliceRows.ts";
import { ALBO1, message, rowsOf, RV1, seen, VK7 } from "./sliksRows.ts";

/**
 * `agentsOf` and `unread` (slice-012e, Design 5; IF-02): the agents the rows name, each
 * one's unseen count and oldest.
 */

const NONE = sliceRowsOf();

describe("agentsOf: the agents the rows name (answers 8 and 13)", () => {
  it("every writer, addressee and slice owner, once each, in byte order", () => {
    // Arrange
    const rows = rowsOf(message("A", "cl-vk7", 1, 0, ["cl-rv1", "devalbo"]));
    const slices = sliceRowsOf(owner("slice-007", "cl-albo1", 1), owner("slice-008", "cl-vk7", 2));

    // Act, Assert
    expect(agentsOf(rows, slices)).toStrictEqual([ALBO1, RV1, VK7, "devalbo"]);
  });

  it("a slice's owner now, never one before it; nobody never (F5)", () => {
    // Arrange
    const slices = sliceRowsOf(owner("slice-007", "cl-rp1", 1), owner("slice-007", "nobody", 2));

    // Act, Assert
    expect(agentsOf(rowsOf(message("A", "cl-vk7", 1, 0, [])), slices)).toStrictEqual([VK7]);
  });
});

describe("unread: each agent with messages unseen, its count and oldest (answer 8)", () => {
  it("by agent, its count, and the oldest by time", () => {
    // Arrange
    const rows = rowsOf(
      message("A", "cl-vk7", 1, 3, ["cl-rv1"]),
      message("B", "cl-albo1", 1, 1, ["cl-rv1", "cl-vk7"]),
      seen("B", "cl-vk7", 2),
    );

    // Act, Assert
    expect(unread(rows, NONE)).toStrictEqual([
      {
        agent: RV1,
        count: 2,
        oldest: { writer: ALBO1, number: 1, at: "2026-12-21T10:01:00.000Z" },
      },
    ]);
  });

  it("a tie in time goes to the writer in byte order, then the lower number", () => {
    // Arrange
    const rows = rowsOf(
      message("A", "cl-vk7", 2, 1, ["cl-rv1"]),
      message("B", "cl-vk7", 1, 1, ["cl-rv1"]),
      message("C", "cl-vk7", 3, 1, ["cl-rv1"]),
      message("D", "cl-albo1", 9, 1, ["cl-rv1"]),
    );

    // Act, Assert
    expect(unread(rows, NONE)[0]?.oldest).toStrictEqual({
      writer: ALBO1,
      number: 9,
      at: "2026-12-21T10:01:00.000Z",
    });

    // Arrange
    const vk7Alone = rowsOf(
      message("A", "cl-vk7", 2, 1, ["cl-rv1"]),
      message("B", "cl-vk7", 1, 1, ["cl-rv1"]),
      message("C", "cl-albo1", 9, 2, ["cl-rv1"]),
    );

    // Act, Assert
    expect(unread(vk7Alone, NONE)[0]?.oldest.number).toBe(1);
  });
});

describe("unread: nothing to count", () => {
  it("nothing unseen: no line; a count under 1 refused by its schema", () => {
    // Act, Assert
    expect(
      unread(rowsOf(message("A", "cl-vk7", 1, 0, ["cl-rv1"]), seen("A", "cl-rv1", 1)), NONE),
    ).toStrictEqual([]);
    expect(unseenCountSchema.safeParse(0).success).toBe(false);
  });
});
