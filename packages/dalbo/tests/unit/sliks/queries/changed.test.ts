import { describe, expect, it } from "vitest";
import { changed } from "../../../../src/sliks/queries/changed.ts";
import { at, VK7 } from "./sliksRows.ts";
import { toldFrom } from "./told.ts";
import {
  added,
  merged,
  owner,
  ownerSaid,
  sliceRowsOf,
  started,
  state,
  stateSaid,
  workflow,
} from "./sliceRows.ts";

/**
 * `changed` (slice-012d, Design 5; CHG-01 as a unit): each fact of an agent's slices at or after
 * `since`, who and when, in answer 2's kinds, oldest first.
 */

const MINE = owner("slice-007", "cl-vk7", 1);

const said = (lines: ReturnType<typeof changed>) =>
  lines.map(({ slice, change, by }) => `${slice} ${JSON.stringify(change)} ${String(by)}`);

describe("each fact of the agent's slices since its last look (CHG-01)", () => {
  it("gives a state set by another, and the agent's own, who and when", () => {
    // Arrange
    const rows = sliceRowsOf(
      MINE,
      stateSaid("slice-007", "building", 3, { by: "cl-albo1", note: null }),
      stateSaid("slice-007", "reviewing", 5, { by: "cl-vk7", note: null }),
    );

    // Act, Assert
    expect(changed(rows, VK7, toldFrom(at(3)))).toStrictEqual([
      {
        slice: "slice-007",
        change: { kind: "state", state: "building" },
        by: "cl-albo1",
        at: at(3),
      },
      {
        slice: "slice-007",
        change: { kind: "state", state: "reviewing" },
        by: "cl-vk7",
        at: at(5),
      },
    ]);
  });

  it("gives a fact at since itself, never one before it; every one when there's no since (SINCE-03)", () => {
    // Arrange
    const rows = sliceRowsOf(MINE, state("slice-007", "building", 3));

    // Act, Assert
    expect(changed(rows, VK7, toldFrom(at(3)))).toHaveLength(1);
    expect(changed(rows, VK7, toldFrom(at(4)))).toStrictEqual([]);
    expect(changed(rows, VK7, toldFrom(null))).toHaveLength(2);
  });
});

describe("the facts' order (CHG-01)", () => {
  it("gives them oldest first, whatever order they're kept in", () => {
    // Arrange
    const rows = sliceRowsOf(
      state("slice-007", "reviewing", 5),
      state("slice-007", "building", 3),
      MINE,
    );

    // Act, Assert
    expect(changed(rows, VK7, toldFrom(null)).map(({ at: when }) => when)).toStrictEqual([
      at(1),
      at(3),
      at(5),
    ]);
  });
});

describe("the agent's slices: owned now, or a purpose subslice of them owned (Design 5)", () => {
  it("gives nothing of a slice another owns, nor of one the agent owned before", () => {
    // Arrange
    const rows = sliceRowsOf(
      owner("slice-008", "cl-rv1", 1),
      state("slice-008", "building", 2),
      owner("slice-009", "cl-vk7", 1),
      owner("slice-009", "cl-rv1", 3),
      state("slice-009", "building", 4),
    );

    // Act, Assert
    expect(changed(rows, VK7, toldFrom(at(4)))).toStrictEqual([]);
  });

  it("reads the owner by when it was set, never by the order the rows are kept", () => {
    // Arrange
    const rows = sliceRowsOf(
      owner("slice-009", "cl-rv1", 3),
      owner("slice-009", "cl-vk7", 1),
      state("slice-009", "building", 4),
    );

    // Act, Assert
    expect(changed(rows, VK7, toldFrom(at(4)))).toStrictEqual([]);
  });

  it("takes the later written of two owners set at one time", () => {
    // Arrange
    const rows = sliceRowsOf(
      owner("slice-009", "cl-vk7", 1),
      owner("slice-009", "cl-rv1", 1),
      state("slice-009", "building", 4),
    );

    // Act, Assert
    expect(changed(rows, VK7, toldFrom(at(4)))).toStrictEqual([]);
  });
});

describe("the agent's slices by a purpose subslice (Design 5)", () => {
  it("gives the slice the agent owns a purpose subslice of, and the subslice's own", () => {
    // Arrange
    const rows = sliceRowsOf(
      owner("slice-007.implementation", "cl-vk7", 1),
      state("slice-007", "building", 2),
      state("slice-007.implementation", "building", 3),
    );

    // Act, Assert
    expect(said(changed(rows, VK7, toldFrom(at(2))))).toStrictEqual([
      'slice-007 {"kind":"state","state":"building"} devalbo',
      'slice-007.implementation {"kind":"state","state":"building"} devalbo',
    ]);
  });

  it("never gives the parent of a slice under a purpose, which has a plan of its own", () => {
    // Arrange
    const rows = sliceRowsOf(
      owner("slice-007.implementation.a", "cl-vk7", 1),
      state("slice-007.implementation", "building", 2),
    );

    // Act, Assert
    expect(changed(rows, VK7, toldFrom(at(2)))).toStrictEqual([]);
  });
});

describe("in answer 2's kinds", () => {
  it("gives a start by its branch, and any other fact by its kind's name", () => {
    // Arrange
    const rows = sliceRowsOf(
      MINE,
      added("slice-007", 2),
      started("slice-007", "slice-007-work", 3),
      workflow("slice-007", 4),
      merged("slice-007", 5),
    );

    // Act, Assert
    expect(changed(rows, VK7, toldFrom(at(2))).map(({ change }) => change)).toStrictEqual([
      { kind: "other", factKind: "sliceAdded" },
      { kind: "started", branch: "slice-007-work" },
      { kind: "other", factKind: "sliceWorkflowSet" },
      { kind: "other", factKind: "branchMergedIntoSlice" },
    ]);
  });

  it("gives a note after the set it came with, once for a write that set state and owner both", () => {
    // Arrange
    const rows = sliceRowsOf(
      stateSaid("slice-007", "building", 2, { by: "devalbo", note: "go" }),
      ownerSaid("slice-007", "cl-vk7", 2, { by: "devalbo", note: "go" }),
      stateSaid("slice-007", "reviewing", 3, { by: "devalbo", note: "look" }),
    );

    // Act, Assert
    expect(changed(rows, VK7, toldFrom(null)).map(({ change }) => change)).toStrictEqual([
      { kind: "state", state: "building" },
      { kind: "owner", owner: "cl-vk7" },
      { kind: "note", note: "go" },
      { kind: "state", state: "reviewing" },
      { kind: "note", note: "look" },
    ]);
  });
});
