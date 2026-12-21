import { describe, expect, it } from "vitest";
import {
  agentsOf,
  agentsSchema,
  standing,
  standingSchema,
  unread,
  unreadSchema,
} from "../../../../src/sliks/queries/views.ts";
import { owner, sliceRowsOf } from "./sliceRows.ts";
import { ALBO1, message, rowsOf, RV1, seen, VK7 } from "./sliksRows.ts";

/**
 * `agentsOf`, `unread` and `standing` (slice-012e, Design 5; IF-02): the agents the rows name, each
 * one's unseen count and oldest, and each one's standing, under their schemas.
 */

const NONE = sliceRowsOf();

describe("agentsOf: the agents the rows name (answers 8 and 13)", () => {
  it("every writer, addressee and slice owner, once each, in byte order", () => {
    const rows = rowsOf(message("A", "cl-vk7", 1, 0, ["cl-rv1", "devalbo"]));
    const slices = sliceRowsOf(owner("slice-007", "cl-albo1", 1), owner("slice-008", "cl-vk7", 2));
    expect(agentsOf(rows, slices)).toEqual([ALBO1, RV1, VK7, "devalbo"]);
    expect(agentsSchema.parse(agentsOf(rows, slices))).toEqual([ALBO1, RV1, VK7, "devalbo"]);
  });

  it("a slice's owner now, never one before it; nobody never (F5)", () => {
    const slices = sliceRowsOf(owner("slice-007", "cl-rp1", 1), owner("slice-007", "nobody", 2));
    expect(agentsOf(rowsOf(message("A", "cl-vk7", 1, 0, [])), slices)).toEqual([VK7]);
  });
});

describe("unread: each agent with messages unseen, its count and oldest (answer 8)", () => {
  it("by agent, its count, and the oldest by time", () => {
    const rows = rowsOf(
      message("A", "cl-vk7", 1, 3, ["cl-rv1"]),
      message("B", "cl-albo1", 1, 1, ["cl-rv1", "cl-vk7"]),
      seen("B", "cl-vk7", 2),
    );
    expect(unread(rows, NONE)).toEqual([
      {
        agent: RV1,
        count: 2,
        oldest: { writer: ALBO1, number: 1, at: "2026-12-21T10:01:00.000Z" },
      },
    ]);
    expect(unreadSchema.parse(unread(rows, NONE))).toEqual(unread(rows, NONE));
  });

  it("a tie in time goes to the writer in byte order, then the lower number", () => {
    const rows = rowsOf(
      message("A", "cl-vk7", 2, 1, ["cl-rv1"]),
      message("B", "cl-vk7", 1, 1, ["cl-rv1"]),
      message("C", "cl-vk7", 3, 1, ["cl-rv1"]),
      message("D", "cl-albo1", 9, 1, ["cl-rv1"]),
    );
    expect(unread(rows, NONE)[0]?.oldest).toEqual({
      writer: ALBO1,
      number: 9,
      at: "2026-12-21T10:01:00.000Z",
    });
    const vk7Alone = rowsOf(
      message("A", "cl-vk7", 2, 1, ["cl-rv1"]),
      message("B", "cl-vk7", 1, 1, ["cl-rv1"]),
      message("C", "cl-albo1", 9, 2, ["cl-rv1"]),
    );
    expect(unread(vk7Alone, NONE)[0]?.oldest.number).toBe(1);
  });

  it("nothing unseen: no line; a count under 1 refused by its schema", () => {
    expect(
      unread(rowsOf(message("A", "cl-vk7", 1, 0, ["cl-rv1"]), seen("A", "cl-rv1", 1)), NONE),
    ).toEqual([]);
    const none = [
      { agent: RV1, count: 0, oldest: { writer: VK7, number: 1, at: "2026-12-21T10:00:00.000Z" } },
    ];
    expect(unreadSchema.safeParse(none).success).toBe(false);
  });
});

describe("standing: each agent's unseen and owed", () => {
  it("every agent agentsOf names, an owner with no messages at 0 and 0", () => {
    const rows = rowsOf(
      message("A", "cl-vk7", 1, 0, ["cl-rv1"], { request: true }),
      message("B", "cl-vk7", 2, 1, ["cl-rv1"]),
      message("C", "cl-vk7", 3, 2, ["cl-rv1"]),
      seen("A", "cl-rv1", 2),
    );
    const slices = sliceRowsOf(owner("slice-007", "cl-albo1", 1));
    expect(standing(rows, slices)).toEqual([
      { agent: ALBO1, unseen: 0, owed: 0 },
      { agent: RV1, unseen: 2, owed: 1 },
      { agent: VK7, unseen: 0, owed: 0 },
    ]);
    expect(standingSchema.parse(standing(rows, slices))).toEqual(standing(rows, slices));
    expect(standingSchema.safeParse([{ agent: RV1, unseen: -1, owed: 0 }]).success).toBe(false);
  });
});
