import { describe, expect, it } from "vitest";
import type { factIdSchema } from "dalbo-facts";
import { KINDS, parseStored } from "dalbo-facts";
import { z } from "zod";
import type { SliceFacts } from "#src/commands/sliceView.ts";
import type { LandingAsks } from "#src/facts/landing/landing.contract.ts";
import { notBuiltThingSchema } from "#src/facts/notBuilt/notBuilt.contract.ts";
import type { NotBuiltStands, NotBuiltThing } from "#src/facts/notBuilt/notBuilt.contract.ts";
import { notBuiltYet } from "#src/facts/notBuilt/notBuiltYet.ts";
import { begun, factsOf, gitWith, unbegun } from "#tests/unit/facts/landing/keptRows.ts";
import type { SliceKept } from "#tests/unit/facts/landing/keptRows.ts";

/** QUAL-07 (slice-041, Changed 2): the one query of what isn't built yet, and where what brings each thing stands, by slice-059's answer. */

type Work = Parameters<typeof gitWith>[0];
type RowId = z.input<typeof factIdSchema>;

/** The row the list knows its slice by, and one of another repo's. */
const LISTED: RowId = "J1KCk2yKfIKHmmzPuHF0Yw";
const ANOTHERS: RowId = "O3jUX3etm0IEGgGY2ziv_A";

/** Rows as `factsOf` makes them, the first slice added by the row `id`. */
const factsBy = (id: RowId, ...slices: readonly SliceKept[]): SliceFacts => {
  const facts = factsOf(...slices);
  const sliceAdded = facts.sliceAdded.map((row, at) =>
    parseStored(KINDS.sliceAdded, at === 0 ? { ...row, id } : row),
  );
  return { ...facts, sliceAdded };
};
const things = (...typed: readonly z.input<typeof notBuiltThingSchema>[]) =>
  z.array(notBuiltThingSchema).parse(typed);
/** `next`, brought by the slice of the listed row. */
const NEXT = things({
  is: "command",
  command: "next",
  broughtBy: { is: "slice", slice: "slice-020", added: LISTED },
});
const NO_SLICE = things({
  is: "column",
  column: "ORDER",
  broughtBy: { is: "backlog-item", item: 101 },
});
const FAILING: LandingAsks = {
  ...gitWith({}),
  branchesAt: () => Promise.reject(new Error("no version control here")),
};
const standsOf = async (asks: LandingAsks, facts: SliceFacts, list: readonly NotBuiltThing[]) => {
  const found = await notBuiltYet(asks, facts, list);
  return found.map(({ stands }) => stands);
};

type Case = readonly [what: string, stands: NotBuiltStands, slice: SliceKept, work: Work];

describe("where what brings a thing stands", () => {
  it.each<Case>([
    ["nobody has begun it", "to-come", unbegun("slice-020", null), {}],
    ["begun by hand, its branch not known", "to-come", unbegun("slice-020", "building"), {}],
    ["its branch isn't there", "to-come", begun("slice-020", "building", "main"), {}],
    [
      "being built",
      "to-come",
      begun("slice-020", "building", "main"),
      { "slice-020-x": "own-work" },
    ],
    [
      "all on main, and nobody has said so",
      "merged-still-open",
      begun("slice-020", "building", "main"),
      { "slice-020-x": "on-main" },
    ],
    [
      "landed",
      "overdue",
      begun("slice-020", "landed-on-main", "main"),
      { "slice-020-x": "on-main" },
    ],
    ["landed, its branch gone", "overdue", begun("slice-020", "landed-on-main", "main"), {}],
    ["dropped", "dropped", unbegun("slice-020", "dropped"), {}],
  ])("%s: %s", async (_what, stands, slice, work) => {
    // Act
    const found = await standsOf(gitWith(work), factsBy(LISTED, slice), NEXT);

    // Assert
    expect(found).toStrictEqual([stands]);
  });
});

describe("where one on its parent's branch stands", () => {
  it.each<Case[2]["state"]>(["building", "landed-on-parent"])(
    "is to come while it's on its parent's branch alone, said to be %s",
    async (state) => {
      // Arrange
      const work: Work = { "slice-019a-x": "on-started-on", "slice-019-x": "own-work" };
      const facts = factsBy(
        LISTED,
        begun("slice-019a", state, "slice-019-x"),
        begun("slice-019", "building", "main"),
      );

      // Act
      const found = await standsOf(gitWith(work), facts, NEXT);

      // Assert
      expect(found).toStrictEqual(["to-come"]);
    },
  );
});

describe("a slice is known by its row, never its name", () => {
  it("isn't here where there's no such row, or another slice has its name", async () => {
    // Arrange
    const landed = begun("slice-020", "landed-on-main", "main");
    const asks = gitWith({ "slice-020-x": "on-main" });

    // Act
    const none = await standsOf(asks, factsOf(), NEXT);
    const named = await standsOf(asks, factsBy(ANOTHERS, landed), NEXT);

    // Assert
    expect(none).toStrictEqual(["not-here"]);
    expect(named).toStrictEqual(["not-here"]);
  });
});

describe("what's given", () => {
  it("is each thing as it's listed, in the list's order, two of one slice both", async () => {
    // Arrange
    const column = things({
      is: "column",
      column: "WAITS FOR",
      broughtBy: { is: "slice", slice: "slice-020", added: LISTED },
    });
    const list = [...NEXT, ...NO_SLICE, ...column];
    const facts = factsBy(LISTED, unbegun("slice-020", "dropped"));

    // Act
    const found = await notBuiltYet(gitWith({}), facts, list);

    // Assert
    const stands: readonly NotBuiltStands[] = ["dropped", "no-slice", "dropped"];

    expect(found).toStrictEqual(list.map((thing, at) => ({ ...thing, stands: stands[at] })));
  });

  it("says it isn't known where version control can't answer, and throws nothing", async () => {
    // Arrange
    const facts = factsBy(LISTED, begun("slice-020", "landed-on-main", "main"));
    const elsewhere = things({
      is: "command",
      command: "slice link",
      broughtBy: { is: "slice", slice: "slice-020", added: ANOTHERS },
    });

    // Act
    const found = await standsOf(FAILING, facts, [...NEXT, ...NO_SLICE, ...elsewhere]);

    // Assert
    expect(found).toStrictEqual(["not-known", "no-slice", "not-here"]);
  });
});
