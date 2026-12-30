import { shownWords } from "dalbo-brands";
import { describe, expect, it, vi } from "vitest";
import { heldTo } from "#src/counts/held/heldTo.ts";
import {
  comparedWithSchema,
  type EverApproved,
  listFileSchema,
  type ListCompared,
  type RowRead,
} from "#src/counts/held/listsHeld.contract.ts";
import { refusedLine } from "#src/counts/held/said.ts";
import { manySchema } from "#src/counts/listRows.ts";
import type { Json, Words } from "#tests/helpers/written.ts";
import { heldOver, LEFT, OVER_ALL } from "./heldScene.ts";

/** A row beside itself as it was: moved, fallen, or with its count gone (slice-047d, Design 3 and 4). */

const LIST = "folder-sizes.approved.json";
type Sized = readonly [folder: Words, most: 13 | 14 | 20];
const folders = (...sized: readonly Sized[]): Json => ({
  approvedBy: OVER_ALL,
  rows: sized.map(([folder, most]) => ({ folder, most })),
});
const MOVED = "It may have moved from packages/one: a move needs an approval too";

describe("a row that may have moved", () => {
  it("is refused as new, and says which row went that let by as much", async () => {
    // Act
    const { exit, lines } = await heldOver({
      was: { [LIST]: folders(["packages/one", 14], ["packages/two", 13]) },
      now: { [LIST]: folders(["packages/three", 14], ["packages/two", 13]) },
    });

    // Assert
    expect(exit).toBe(1);
    expect(lines[0]).toBe(
      `✗ ${LIST}: packages/three: new, at 14: it has no approval of its own. ${MOVED}`,
    );
  });

  it("says a row that fell by as much as this one rose", async () => {
    // Act
    const { lines } = await heldOver({
      was: { [LIST]: folders(["packages/one", 20], ["packages/two", 14]) },
      now: { [LIST]: folders(["packages/one", 14], ["packages/two", 20]) },
    });

    // Assert
    expect(lines[0]).toContain(`packages/two: 14 -> 20: it has no approval of its own. ${MOVED}`);
  });

  it("names none where nothing fell by as much", async () => {
    // Act
    const { lines } = await heldOver({
      was: { [LIST]: folders(["packages/one", 14]) },
      now: { [LIST]: folders(["packages/one", 13], ["packages/two", 13]) },
    });

    // Assert
    expect(lines[0]).toBe(`✗ ${LIST}: packages/two: new, at 13: it has no approval of its own`);
  });
});

describe("a row that isn't raised", () => {
  it("passes where it fell, and where it's gone", async () => {
    // Act
    const { exit, lines } = await heldOver({
      was: { [LIST]: folders(["packages/one", 14], ["packages/two", 13]) },
      now: { [LIST]: folders(["packages/one", 13]) },
    });

    // Assert
    expect(exit).toBe(0);
    expect(lines[0]).toContain("lists-held ✓: none raised, of ");
  });
});

const row = (says: RowRead["says"]): RowRead => ({
  name: shownWords("one"),
  says,
  approvedBy: null,
});
const compared = (before: ListCompared["before"], now: RowRead): ListCompared => ({
  list: listFileSchema.parse(LIST),
  upTo: comparedWithSchema.parse(LEFT),
  before,
  now: [now],
  mayApprove: null,
});
const THREE = manySchema.parse(3);

describe("a row's count, there and not", () => {
  it("is raised where it becomes none, which lets by any number", async () => {
    // Arrange
    const everApproved = vi.fn<EverApproved>();

    // Act
    const { approved, not } = await heldTo(compared([row(THREE)], row(null)), everApproved);

    // Assert
    expect(approved).toStrictEqual([]);
    expect(not.map((one) => refusedLine(one))).toStrictEqual([
      `✗ ${LIST}: one: 3 -> any number: it has no approval of its own`,
    ]);
    expect(everApproved).not.toHaveBeenCalled();
  });

  it("isn't raised where it had none and is given one", async () => {
    // Act
    const { not } = await heldTo(compared([row(null)], row(THREE)), vi.fn<EverApproved>());

    // Assert
    expect(not).toStrictEqual([]);
  });
});
