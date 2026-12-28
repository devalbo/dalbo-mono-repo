import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { type SliceId, sliceIdSchema } from "dalbo-facts";
import { PAGES } from "#src/pages/pagesMade.ts";
import { pageSliceOf, SLICES_PAGE, slicePageOf } from "../../../../src/pages/paths.ts";
import { type PageRow, pagePathSchema } from "dalbo-store-json";
import { slicePageQuery, sliceRowsOf, slicesPageQuery } from "../../../../src/pages/slices.ts";
import { slicePageText, slicesPageText } from "../../../../src/pages/templates/slices.ts";
import { PAGE_ROWS } from "../../../helpers/pages/pageRows.ts";
import { sliceAddedFact, stateSetFact } from "dalbo-facts/shared-test";

/** A slice's page as `pages.ts` rendered it before slice-012c's part 2: its query, then its template. */
const slicePage = (slice: SliceId, rows: readonly PageRow[]) =>
  slicePageText(slicePageQuery(sliceRowsOf(rows), slice));

/** `slices.md` the same. */
const slicesPage = (rows: readonly PageRow[]) => slicesPageText(slicesPageQuery(sliceRowsOf(rows)));

/**
 * Design 7, chosen 4 and 5: the pages rendered from the rows, each equal to its golden page, which
 * the format step checks, so a page dalbo writes is one the formatter leaves (Done when 7).
 */

type GoldenName = "slice-001.md" | "slice-002.md" | "slice-009.md" | "slices-none.md" | "slices.md";
const golden = (name: GoldenName) =>
  readFileSync(new URL(`golden/${name}`, import.meta.url), "utf8");
const slice = (id: "slice-001" | "slice-002" | "slice-003a3" | "slice-009") =>
  sliceIdSchema.parse(id);
type PageAsked =
  | "roadmap.md"
  | "slices/slice-001/slice.md"
  | "slices/slice-001.implementation/slice.md"
  | "slices/Not A Slice/slice.md";
const page = (path: PageAsked) => pagePathSchema.parse(path);

describe("the pages, rendered (Design 7)", () => {
  it("writes a slice's page as its golden page: what's known, then its facts newest last, then each purpose subslice's", () => {
    expect(slicePage(slice("slice-001"), PAGE_ROWS)).toBe(golden("slice-001.md"));
  });

  it("writes words Markdown would read in code spans the formatter leaves, a line break as JSON", () => {
    expect(slicePage(slice("slice-002"), PAGE_ROWS)).toBe(golden("slice-002.md"));
  });

  it("writes slices.md as its golden page: every slice by its parent, a purpose subslice under its slice", () => {
    expect(slicesPage(PAGE_ROWS)).toBe(golden("slices.md"));
  });

  it("writes a slice with no fact but those of others as its id, nothing known, no facts", () => {
    expect(slicePage(slice("slice-009"), PAGE_ROWS)).toBe(golden("slice-009.md"));
  });

  it("says no slice yet when there are none, and leaves a row it can't read out", () => {
    const unread = { type: "sliceAdded", sliceId: "slice-001", id: "not an id", author: null };
    expect(slicesPage([unread, { type: "repoNamed" }])).toBe(golden("slices-none.md"));
  });

  it("puts a slice that's its own parent, or one whose parent isn't known, at the top", () => {
    const rows = [
      sliceAddedFact({ parentSliceId: "slice-001" }),
      sliceAddedFact({ sliceId: "slice-003b", parentSliceId: "slice-003" }),
    ].map((fact) => ({ ...fact, id: "0123456789abcdefghijkl", author: null }));
    const lines = slicesPage(rows)
      .split("\n")
      .filter((line) => line.startsWith("- ["));
    expect(lines.map((line) => line.slice(0, 13))).toEqual(["- [slice-001]", "- [slice-003b"]);
  });
});

/** A row of a kind no page knows, about `sliceId`. */
const bareRow = (
  sliceId: "slice-001.verification" | "slice-001.implementation",
  type: "sliceNoted",
) => ({
  type,
  sliceId,
  atTime: "2026-12-06T09:00:00.000Z",
  id: "0123456789abcdefghijkl",
  author: null,
});

describe("a slice's page, its parts", () => {
  it("puts its purpose subslices in order, and writes a row of a kind it doesn't know with no fields", () => {
    const written = slicePage(slice("slice-001"), [
      bareRow("slice-001.verification", "sliceNoted"),
      bareRow("slice-001.implementation", "sliceNoted"),
    ]);
    const headings = written.split("\n").filter((line) => line.startsWith("## "));
    expect(headings).toEqual([
      "## Facts, newest last",
      "## slice-001.implementation",
      "## slice-001.verification",
    ]);
    expect(written).toContain("- 2026-12-06T09:00:00.000Z, sliceNoted by none (`01234567`)\n");
  });
});

describe("the pages a write touches", () => {
  it("are each slice's, a purpose subslice's its slice's, once, then slices.md; none for rows about no slice", () => {
    const rows = [
      stateSetFact(),
      stateSetFact({ sliceId: "slice-001.verification" }),
      stateSetFact(),
    ];
    expect(PAGES.touched(rows, rows)).toEqual([page("slices/slice-001/slice.md"), SLICES_PAGE]);
    const named = [{ type: "repoNamed", repoName: "dalbo" }];
    expect(PAGES.touched(named, named)).toEqual([]);
  });

  it("are read back to their slice, or slices.md's null, and no other path is a page", () => {
    expect(pageSliceOf(slicePageOf(slice("slice-003a3")))).toBe("slice-003a3");
    expect(pageSliceOf(SLICES_PAGE)).toBeNull();
    expect(pageSliceOf(page("slices/slice-001.implementation/slice.md"))).toBeUndefined();
    expect(pageSliceOf(page("slices/Not A Slice/slice.md"))).toBeUndefined();
    expect(pageSliceOf(page("roadmap.md"))).toBeUndefined();
    expect(PAGES.of(PAGE_ROWS).textOf(page("roadmap.md"))).toBeNull();
    expect(PAGES.of(PAGE_ROWS).textOf(SLICES_PAGE)).toBe(golden("slices.md"));
  });
});
