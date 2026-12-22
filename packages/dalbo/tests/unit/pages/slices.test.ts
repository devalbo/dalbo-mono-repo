import { describe, expect, it } from "vitest";
import { sliceIdSchema } from "../../../src/facts/kinds/brands.ts";
import {
  slicePageQuery,
  slicePageSchema,
  sliceRowsOf,
  slicesPageQuery,
  slicesPageSchema,
} from "../../../src/pages/slices.ts";
import { PAGE_ROWS } from "../../helpers/pages/pageRows.ts";

/**
 * The slices' two pages as query functions (slice-012c, Design 2): the structure from the rows,
 * under its zod schema, apart from any template.
 */

describe("the slices' pages, as structures", () => {
  it("makes slices.md's tree from the rows, each slice under its parent, and parses under its schema", () => {
    const page = slicesPageQuery(sliceRowsOf(PAGE_ROWS));
    expect(slicesPageSchema.parse(page)).toEqual(page);
    const tree = page.slices.map((node) => [
      node.slice,
      node.children.map((child) => [child.slice, child.children.map((grand) => grand.slice)]),
    ]);
    expect(tree).toEqual([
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
    const page = slicePageQuery(sliceRowsOf(PAGE_ROWS), sliceIdSchema.parse("slice-001"));
    expect(slicePageSchema.parse(page)).toEqual(page);
    expect(page.part.known?.state).toBe("building");
    expect(page.part.facts.map((fact) => fact.type)).toEqual([
      "sliceAdded",
      "sliceStartedOnBranch",
      "sliceStateSet",
      "sliceOwnerSet",
    ]);
    expect(page.subslices.map((part) => part.slice)).toEqual(["slice-001.implementation"]);
  });
});
