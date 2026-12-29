import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { limitsReport, listSchema, packageNameSchema } from "#src/limitsApproved/check.ts";
import { overridesOf } from "#src/limitsApproved/limits.ts";
import type { Most, overridesSchema } from "#src/limitsApproved/limits.ts";
import { repoPathSchema } from "#src/report.ts";
import type { Words } from "#tests/helpers/written.ts";
import { APPROVAL } from "#tests/helpers/approval.ts";

/** limits-approved's judging (src/limitsApproved/check.ts; slice-017, Design 4). */

const own = (name: Words, limits?: z.input<typeof overridesSchema>) => ({
  name: packageNameSchema.parse(name),
  folder: repoPathSchema.parse(`packages/${name}`),
  overrides: overridesOf(limits === undefined ? {} : { limits }),
});
/** limits.approved.json's rows: one approving long's fileLines at `most`. */
const rows = (most: Most) =>
  listSchema.parse({
    approvedBy: [],
    rows: [{ package: "long", limit: "fileLines", most, approvedBy: APPROVAL }],
  }).rows;
const looser = { fileLines: { most: 400, why: "a generated table" } };

describe("limits-approved, passing", () => {
  it("passes a stricter limit with no row, and a looser one its row approves", () => {
    // Act
    const report = limitsReport(
      [
        own("plain"),
        own("strict", { functionLines: { most: 30, why: "short" } }),
        own("long", looser),
      ],
      rows(400),
    );

    // Assert
    expect(report).toStrictEqual({
      exit: 0,
      counts: [{ of: "fileLines", in: "packages/long", many: 400, needsApproval: true }],
      lines: [
        "limits-approved ✓: 3 packages, 2 with limits of their own, 1 looser and each approved",
      ],
    });
  });
});

describe("limits-approved, refusing", () => {
  it("refuses a looser limit with no row", () => {
    // Act, Assert
    expect(limitsReport([own("long", looser)], []).lines).toStrictEqual([
      "✗ packages/long: fileLines at 400, looser than the style guide's 300, with no row in limits.approved.json: devalbo approves a looser limit",
      "limits-approved ✗: 1 refused",
    ]);
  });

  it("refuses a looser limit past its row", () => {
    // Act, Assert
    expect(limitsReport([own("long", looser)], rows(350)).lines).toStrictEqual([
      "✗ packages/long: fileLines at 400, past the 350 its row in limits.approved.json approves",
      "limits-approved ✗: 1 refused",
    ]);
  });

  it("refuses a row above what the package loosens to, until it's lowered, and counts what it is", () => {
    // Act
    const report = limitsReport([own("long", looser)], rows(500));

    // Assert
    expect(report).toStrictEqual({
      exit: 1,
      counts: [{ of: "fileLines", in: "packages/long", many: 400, needsApproval: true }],
      lines: [
        "✗ packages/long: fileLines at 400, below the 500 its row in limits.approved.json approves: lower its row to 400, so it's kept",
        "limits-approved ✗: 1 refused",
      ],
    });
  });

  it("refuses a row no package loosens to any more", () => {
    // Act, Assert
    expect(limitsReport([own("long")], rows(400)).lines).toStrictEqual([
      "✗ limits.approved.json approves long's fileLines at 400, which it no longer loosens: remove its row",
      "limits-approved ✗: 1 refused",
    ]);
  });
});
