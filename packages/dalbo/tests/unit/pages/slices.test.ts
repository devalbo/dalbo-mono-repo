import { describe, expect, it } from "vitest";
import { sliceIdSchema } from "dalbo-facts";
import {
  slicePageQuery,
  slicePageSchema,
  sliceRowsOf,
  slicesPageQuery,
  slicesPageSchema,
} from "#src/pages/slices.ts";
import { PAGE_ROWS } from "#tests/helpers/pages/pageRows.ts";

/**
 * The slices' two pages as query functions (slice-012c, Design 2): the structure from the rows,
 * under its zod schema, apart from any template.
 */

describe("the slices' pages, as structures", () => {
  it("makes slices.md's tree from the rows, each slice under its parent, and parses under its schema", () => {
    // Act
    const page = slicesPageQuery(sliceRowsOf(PAGE_ROWS));

    // Assert
    expect(slicesPageSchema.parse(page)).toStrictEqual(page);
    const tree = page.slices.map((node) => [
      node.slice,
      node.children.map((child) => [child.slice, child.children.map((grand) => grand.slice)]),
    ]);
    expect(tree).toStrictEqual([
      [
        "slice-001",
        [
          ["slice-001.implementation", []],
          ["slice-001a", []],
        ],
      ],
      ["slice-002", []],
    ]);
  });

  it("makes a slice's page from the rows, its part and each subslice's, and parses under its schema", () => {
    // Act
    const page = slicePageQuery(sliceRowsOf(PAGE_ROWS), sliceIdSchema.parse("slice-001"));

    // Assert
    expect(slicePageSchema.parse(page)).toStrictEqual(page);
    expect(page.part.known?.state).toBe("building");
    expect(page.part.facts.map((fact) => fact.type)).toStrictEqual([
      "sliceAdded",
      "sliceStartedOnBranch",
      "sliceStateSet",
      "sliceOwnerSet",
    ]);
    expect(page.subslices.map((part) => part.slice)).toStrictEqual(["slice-001.implementation"]);
  });
});
