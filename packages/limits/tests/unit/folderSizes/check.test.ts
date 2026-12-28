import { describe, expect, it } from "vitest";
import { sizesReport } from "../../../src/folderSizes/check.ts";
import type { Entries } from "../../../src/folderSizes/sizes.ts";
import { repoPathSchema } from "../../../src/report.ts";
import type { Words } from "#tests/helpers/written.ts";

/** folder-sizes' ratchet against its list (src/folderSizes/check.ts; slice-017, Design 3). */

const size = (folder: Words, entries: Entries) => ({
  folder: repoPathSchema.parse(folder),
  entries,
  limit: 12,
});
const row = (folder: Words, entries: Entries) => ({
  folder: repoPathSchema.parse(folder),
  entries,
});

describe("folder-sizes, passing", () => {
  it("passes every folder within its limit, and a listed one at its row", () => {
    // Act
    const report = sizesReport([size("p/src", 12), size("p/tests", 15)], [row("p/tests", 15)]);

    // Assert
    expect(report).toStrictEqual({
      exit: 0,
      counts: [{ of: "entries", in: "p/tests", many: 15, needsApproval: true }],
      lines: ["folder-sizes ✓: 2 folders, none past its package's limit but the 1 listed"],
    });
  });

  it("says one folder as one", () => {
    // Act, Assert
    expect(sizesReport([size("p/src", 1)], []).lines).toStrictEqual([
      "folder-sizes ✓: 1 folder, none past its package's limit but the 0 listed",
    ]);
  });
});

describe("folder-sizes, refusing", () => {
  it("refuses a folder past its limit and not listed, naming the style guide's rule", () => {
    // Act, Assert
    expect(sizesReport([size("p/src", 13)], [])).toStrictEqual({
      exit: 1,
      counts: [{ of: "entries", in: "p/src", many: 13, needsApproval: true }],
      lines: [
        "✗ p/src: 13 entries, past 12: group it by subject (the style guide's 12 entries a folder)",
        "folder-sizes ✗: 1 unlisted, 0 grown, 0 shrunk, 0 stale, of 1 folder",
      ],
    });
  });

  it("refuses a listed folder grown past its row", () => {
    // Act, Assert
    expect(sizesReport([size("p/src", 16)], [row("p/src", 15)]).lines).toStrictEqual([
      "✗ p/src: 16 entries, grown from the 15 folder-sizes.approved.json lists: a listed folder may only shrink",
      "folder-sizes ✗: 0 unlisted, 1 grown, 0 shrunk, 0 stale, of 1 folder",
    ]);
  });

  it("refuses a listed folder shrunk below its row, still past its limit, until the row is lowered (amended)", () => {
    // Act, Assert
    expect(sizesReport([size("p/tests", 14)], [row("p/tests", 15)]).lines).toStrictEqual([
      "✗ p/tests: 14 entries, below the 15 folder-sizes.approved.json lists: lower its row to 14, so the shrink is kept",
      "folder-sizes ✗: 0 unlisted, 0 grown, 1 shrunk, 0 stale, of 1 folder",
    ]);
  });

  it("refuses a row for a folder back within its limit, or gone, until it's removed", () => {
    // Act
    const report = sizesReport([size("p/src", 12)], [row("p/src", 15), row("p/gone", 20)]);

    // Assert
    expect(report.lines).toStrictEqual([
      "✗ folder-sizes.approved.json lists p/src at 15, now 12: within 12, so remove its row",
      "✗ folder-sizes.approved.json lists p/gone at 20, now 0: within 12, so remove its row",
      "folder-sizes ✗: 0 unlisted, 0 grown, 0 shrunk, 2 stale, of 1 folder",
    ]);
  });
});
