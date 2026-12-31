import { describe, expect, it } from "vitest";
import { sliceNameSchema } from "dalbo-facts";
import { defineSlice } from "#src/commands/sliceAdd.ts";
import { listSlices } from "#src/commands/slicesListed.ts";
import type { Fake } from "#tests/helpers/fakeContext.ts";
import { dataOf } from "#tests/helpers/plainError.ts";
import { ALL, asked, id, IN_REPO, READ, WRITE } from "#tests/helpers/sliceCommands.ts";
import { starting } from "#tests/helpers/sliceStarting.ts";
import { addPurpose, refusalOf, withParent } from "#tests/unit/commands/starting/purposeAdded.ts";

/** `slice add --purpose` (slice-003a2a, Design 6). */

const IMPLEMENTATION: ReturnType<typeof asked>["purpose"] = "implementation";

/** The name `slices` shows for a slice. */
const nameOf = async (fake: Fake, slice: ReturnType<typeof id>) => {
  const listed = await listSlices(fake.ctx, IN_REPO, READ, ALL);
  return listed.success ? listed.data.find((view) => view.slice === slice)?.name : listed;
};

describe("slice add --purpose", () => {
  it("adds the parent's subslice for it, named from the parent (ADD-08) or as given (ADD-09)", async () => {
    // Arrange
    const fake = await withParent({});

    // Act, Assert
    await expect(addPurpose(fake, {})).resolves.toMatchObject({
      success: true,
      data: { slice: "slice-001.verification" },
    });

    // Arrange
    const named = sliceNameSchema.parse("the build");

    // Act
    await addPurpose(fake, { purpose: "implementation", name: named });

    // Assert
    await expect(nameOf(fake, id("slice-001.verification"))).resolves.toBe("verification: first");
    await expect(nameOf(fake, id("slice-001.implementation"))).resolves.toBe("the build");
  });

  it("names it by its parent's id when its parent's name would make one over the maximum", async () => {
    // Arrange
    const fake = starting({});
    const long = sliceNameSchema.parse("x".repeat(490));
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked({ name: long }));

    // Act
    await addPurpose(fake, { purpose: "reconciliation" });

    // Assert
    await expect(nameOf(fake, id("slice-001.reconciliation"))).resolves.toBe(
      "reconciliation of slice-001",
    );
  });
});

describe("slice add under a slice with a purpose", () => {
  it("adds a part under it as under any slice, a letter after a dot (ADD-14)", async () => {
    // Arrange
    const fake = await withParent({});
    await addPurpose(fake, {});

    // Act
    const part = await defineSlice(
      fake.ctx,
      IN_REPO,
      WRITE,
      asked({ parent: id("slice-001.verification") }),
    );

    // Assert
    expect(dataOf(part).slice).toBe("slice-001.verification.a");
  });
});

describe("slice add --purpose: refused", () => {
  it.each([
    [
      "ADD-10, with no parent",
      { parent: null },
      "VALUE_INVALID",
      "--purpose takes --parent: a purpose subslice is one part of a slice's work\ngive --parent with the slice it's for",
    ],
    [
      "ADD-11, under a slice not added",
      { parent: id("slice-009") },
      "SLICE_NOT_FOUND",
      "no slice slice-009 to be the parent\nadd it first, then its verification subslice",
    ],
    [
      "ADD-12, under a purpose",
      { parent: id("slice-001.verification"), purpose: IMPLEMENTATION },
      "SLICE_INVALID",
      'slice-001.verification is under a purpose already, and its parts are that purpose\'s too\nleave out --purpose: pnpm dalbo slice add --name "<name>" --parent slice-001.verification',
    ],
    [
      "ADD-13, that purpose there",
      {},
      "SLICE_INVALID",
      'slice-001 has its verification subslice already, slice-001.verification\nsplit its work into parts under it: pnpm dalbo slice add --name "<name>" --parent slice-001.verification',
    ],
  ])("refuses one %s, writing nothing", async (_case, fields, code, words) => {
    // Arrange
    const fake = await withParent({});
    await addPurpose(fake, {});
    const rows = fake.rows.sqlite.size;

    // Act, Assert
    const added = await addPurpose(fake, fields);
    expect(refusalOf(added)).toStrictEqual({ code, message: words });
    expect(fake.rows.sqlite.size).toBe(rows);
  });
});

describe("slice add with neither a purpose nor a name", () => {
  it("refuses a slice without a purpose given no name", async () => {
    // Arrange
    const fake = await withParent({});

    // Act, Assert
    const added = await addPurpose(fake, { purpose: null });
    expect(refusalOf(added)).toStrictEqual({
      code: "VALUE_INVALID",
      message:
        "no name for the slice\ngive --name; only a purpose subslice, added with --purpose, is named from its parent",
    });
  });
});
