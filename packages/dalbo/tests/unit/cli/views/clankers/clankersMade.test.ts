import {
  type Agent,
  agentSchema,
  type DalboFacts,
  factIdSchema,
  KINDS,
  parseStored,
  type StoredOf,
  type Timestamp,
} from "dalbo-facts";
import { rawRowOf } from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";
import {
  type ClankerFacts,
  clankerRowOf,
  clankersInOrder,
  clankersSince,
} from "#src/pages/views/clankers/clankersMade.ts";
import type { Ran } from "#src/sliks/queries/since.ts";
import { added, sliceRowsOf, state } from "#tests/unit/sliks/queries/sliceRows.ts";
import { ALBO1, at, message, rowsOf, RV1, seen, VK7 } from "#tests/unit/sliks/queries/sliksRows.ts";

/** slice-046c, Design 1 to 6: each clanker's row, who's shown, and their order. */

const DEVALBO = agentSchema.parse("devalbo");

/** A run as it's kept. */
type RanRow = StoredOf<DalboFacts, "commandRan">;
const typed = KINDS.commandRan.shape.commandTyped;
const POLL = typed.parse("dalbo poll --self");
const CHECK = typed.parse("dalbo poll --self --check");
const SLICES = typed.parse("dalbo slices");

const ran = (
  author: Agent | null,
  startedAt: Timestamp,
  commandTyped: RanRow["commandTyped"],
  commandOutcome: RanRow["commandOutcome"],
): Ran => ({
  author,
  ran: KINDS.commandRan.parse(
    rawRowOf("commandRan", {
      commandName: commandTyped === SLICES ? "slices" : "poll",
      commandTyped,
      commandOutcome,
      startedAt,
    }),
  ),
});
const factsOf = (given: Partial<ClankerFacts>): ClankerFacts => ({
  runs: [],
  sliks: rowsOf(),
  highlights: [],
  slices: sliceRowsOf(),
  ...given,
});

describe("when a clanker was polled, and did something", () => {
  it("is its last poll done, and its last command, whatever became of it", () => {
    // Arrange
    const runs = [
      ran(RV1, at(9), SLICES, "refused"),
      ran(RV1, at(3), POLL, "done"),
      ran(RV1, at(5), POLL, "done"),
      ran(RV1, at(7), POLL, "failed"),
      ran(VK7, at(20), POLL, "done"),
      ran(null, at(21), SLICES, "done"),
    ];

    // Act
    const row = clankerRowOf(factsOf({ runs }), RV1);

    // Assert
    expect(row).toStrictEqual({
      agent: RV1,
      polledAt: at(5),
      unread: 0,
      didAt: at(9),
      lastAbout: null,
    });
  });

  it("is neither by a hook's poll --check", () => {
    // Arrange
    const runs = [ran(RV1, at(9), CHECK, "done"), ran(RV1, at(3), POLL, "done")];

    // Act
    const row = clankerRowOf(factsOf({ runs }), RV1);

    // Assert
    expect(row).toMatchObject({ polledAt: at(3), didAt: at(3) });
  });
});

const slices = sliceRowsOf(
  added("slice-007", 1),
  added("slice-008", 1),
  state("slice-007", "building", 2),
);
const sliks = rowsOf(
  message("A", "cl-rv1", 1, 1, ["cl-vk7"]),
  message("B", "cl-rv1", 2, 2, ["cl-vk7"]),
  message("C", "cl-vk7", 9, 3, ["cl-rv1"]),
);
/** Message `letter`, the `nth` written, about the slice added `nth`. */
const about = (
  slik: (typeof sliks.sliks)[number] | undefined,
  slice: (typeof slices.sliceAdded)[number] | undefined,
) =>
  parseStored(KINDS.slikHighlighted, {
    ...rawRowOf("slikHighlighted", {
      slikId: slik?.id,
      highlightedText: null,
      aboutKind: "sliceAdded",
      aboutId: slice?.id,
    }),
    id: factIdSchema.parse(`${"h".repeat(21)}A`),
    author: RV1,
  });
const [first, second] = sliks.sliks;
const [building, stateless] = slices.sliceAdded;

describe("what a clanker's last message is about", () => {
  it("is the slice it names, and that slice's state now", () => {
    // Arrange
    const facts = factsOf({ sliks, slices, highlights: [about(second, building)] });

    // Act
    const row = clankerRowOf(facts, RV1);

    // Assert
    expect(row.lastAbout).toStrictEqual({ slice: "slice-007", state: "building" });
  });

  it("has no state where the slice has none", () => {
    // Arrange
    const facts = factsOf({ sliks, slices, highlights: [about(second, stateless)] });

    // Act
    const row = clankerRowOf(facts, RV1);

    // Assert
    expect(row.lastAbout).toStrictEqual({ slice: "slice-008", state: null });
  });

  it("is none where the last names none, though one before it does, and for one that wrote none", () => {
    // Arrange
    const facts = factsOf({ sliks, slices, highlights: [about(first, building)] });

    // Act
    const rows = [clankerRowOf(facts, RV1), clankerRowOf(facts, ALBO1)];

    // Assert
    expect(rows.map(({ lastAbout }) => lastAbout)).toStrictEqual([null, null]);
  });
});

describe("who's shown", () => {
  it("is each clanker that ran a command since then, or has a message unread sent since", () => {
    // Arrange
    const facts = factsOf({
      runs: [
        ran(RV1, at(10), SLICES, "done"),
        ran(VK7, at(9), SLICES, "done"),
        ran(DEVALBO, at(12), SLICES, "done"),
        ran(agentSchema.parse("cl-hook"), at(12), CHECK, "done"),
        ran(null, at(12), SLICES, "done"),
      ],
      sliks: rowsOf(
        message("A", "cl-rv1", 1, 10, ["cl-new", "devalbo", "cl-read"]),
        message("B", "cl-rv1", 2, 9, ["cl-old"]),
        seen("A", "cl-read", 11),
      ),
    });

    // Act
    const rows = clankersSince(facts, at(10));

    // Assert
    expect(rows.map(({ agent, unread }) => [agent, unread])).toStrictEqual([
      ["cl-rv1", 0],
      ["cl-new", 1],
    ]);
  });
});

describe("their order", () => {
  it("is any unread first, then the longest since a poll, never before any, then by name", () => {
    // Arrange
    const named = (name: Agent, polledAt: Timestamp | null) => ({
      ...clankerRowOf(factsOf({}), name),
      polledAt,
    });
    const unread = clankerRowOf(
      factsOf({ sliks: rowsOf(message("A", "cl-vk7", 1, 1, ["cl-rv1"])) }),
      RV1,
    ).unread;
    const rows = [
      named(VK7, at(5)),
      named(ALBO1, at(5)),
      named(agentSchema.parse("cl-a"), at(6)),
      named(agentSchema.parse("cl-z"), null),
      { ...named(RV1, at(9)), unread },
      { ...named(agentSchema.parse("cl-y"), at(8)), unread },
    ];

    // Act
    const ordered = clankersInOrder(rows);

    // Assert
    expect(ordered.map(({ agent }) => agent)).toStrictEqual([
      "cl-y",
      "cl-rv1",
      "cl-z",
      "cl-albo1",
      "cl-vk7",
      "cl-a",
    ]);
  });
});
