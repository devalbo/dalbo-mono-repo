import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { tempFolder, type packageManifestSchema } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { APPROVALS_FILE, EXCLUSIONS_USAGE, exclusionsRun } from "#src/checks/exclusions.ts";
import type { fileTextSchema } from "#src/quick/quick.contract.ts";

/** coverage-exclusions-approved, over every package and the whole list at once (src/checks/exclusions.ts). */

const ROW = {
  package: "dalbo",
  file: "src/spawn.ts",
  reason: { kind: "starts-programs", tested: ["packages/dalbo/tests/integration/bin.test.ts"] },
  approvedBy: {
    approver: "devalbo",
    at: "2026-12-13T12:00:00.000Z",
    asked: "whether a test may",
    words: "yes",
  },
};
const BRANDS = "packages/brands/package.json";
const ONE_LEFT_OUT = { of: "left-out", in: "packages/dalbo/src/spawn.ts", many: 1 };

type Row = Readonly<typeof ROW>;
type LeftOut = NonNullable<z.input<typeof packageManifestSchema>["coverageExclusions"]>;
/** What's written over a repo's files: a text as it is, or a list with a row that isn't whole. */
type Over = Readonly<
  Partial<
    Record<
      typeof BRANDS | typeof APPROVALS_FILE,
      | z.input<typeof fileTextSchema>
      | { readonly approvedBy: readonly never[]; readonly rows: readonly Partial<Row>[] }
    >
  >
>;

/** A repo of two packages, `dalbo` leaving `leftOut` out, with those files, its list `rows`, and `more` written over it. */
const repoWith = (leftOut: Readonly<LeftOut>, rows: readonly Row[], more: Over) => {
  const root = tempFolder("exclusions-");
  const files = {
    [BRANDS]: { name: "dalbo-brands", coverageMinimum: 100 },
    "packages/dalbo/package.json": {
      name: "dalbo",
      coverageMinimum: 100,
      coverageExclusions: leftOut,
    },
    "packages/dalbo/src/spawn.ts": "",
    [APPROVALS_FILE]: { approvedBy: [], rows },
    ...more,
  };
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), typeof text === "string" ? text : JSON.stringify(text));
  }
  return root;
};

describe("coverage-exclusions-approved, passing", () => {
  it("passes packages that leave nothing out, with no list there or an empty one", () => {
    // Arrange
    const none = tempFolder("exclusions-");
    mkdirSync(join(none, "packages", "brands"), { recursive: true });
    writeFileSync(
      join(none, "packages", "brands", "package.json"),
      JSON.stringify({ name: "dalbo-brands", coverageMinimum: 100 }),
    );

    // Act
    const reports = [none, repoWith([], [], {})].map((root) => exclusionsRun([root]));

    // Assert
    expect(reports).toStrictEqual(
      [1, 2].map((many) => ({
        exit: 0,
        counts: [],
        lines: [`coverage-exclusions-approved ✓: ${String(many)} packages, no exclusions`],
      })),
    );
  });

  it("passes one whose every exclusion has its row, and counts it all the same", () => {
    // Act
    const report = exclusionsRun([repoWith([ROW.file], [ROW], {})]);

    // Assert
    expect(report).toStrictEqual({
      exit: 0,
      counts: [{ ...ONE_LEFT_OUT, needsApproval: true }],
      lines: ["coverage-exclusions-approved ✓: 2 packages, 1 approved"],
    });
  });

  it("looks where it's run from, given no root", () => {
    // Act
    const { lines } = exclusionsRun([]);

    // Assert
    expect(lines).toStrictEqual(["✗ no package is there: not judged"]);
  });
});

const STALE = `✗ dalbo: src/spawn.ts is approved, and isn't there or isn't left out: take its row out`;
const REFUSED = [
  {
    what: "a row that's there twice",
    root: () => repoWith([ROW.file], [ROW, ROW], {}),
    line: "✗ dalbo: src/spawn.ts is approved twice: take one of its rows out",
  },
  {
    what: "one left out with no row",
    root: () => repoWith([ROW.file], [], {}),
    line: `✗ dalbo: src/spawn.ts is left out of coverage with no approval in ${APPROVALS_FILE}`,
  },
  {
    what: "one with a row for another file",
    root: () => repoWith([ROW.file], [ROW, { ...ROW, file: "src/other.ts" }], {}),
    line: STALE.replace("spawn", "other"),
  },
  { what: "a row for a file no longer left out", root: () => repoWith([], [ROW], {}), line: STALE },
  {
    what: "a row for a file that's gone",
    root: () => repoWith(["src/gone.ts"], [{ ...ROW, file: "src/gone.ts" }], {}),
    line: STALE.replace("spawn", "gone"),
  },
  {
    what: "a row for a package that isn't there",
    root: () => repoWith([], [{ ...ROW, package: "dalbo-gone" }], {}),
    line: `✗ ${APPROVALS_FILE} approves src/spawn.ts of dalbo-gone, and no package has that name: take its row out`,
  },
];

describe("coverage-exclusions-approved, refusing", () => {
  it.each(REFUSED)("refuses $what, saying what to do", ({ root, line }) => {
    // Act
    const { exit, lines } = exclusionsRun([root()]);

    // Assert
    expect(exit).toBe(1);
    expect(lines).toStrictEqual([line, "coverage-exclusions-approved ✗: 1 refused, of 2 packages"]);
  });

  it("takes no row of another package's for one left out", () => {
    // Act
    const { lines } = exclusionsRun([
      repoWith([ROW.file], [{ ...ROW, package: "dalbo-brands" }], {}),
    ]);

    // Assert
    expect(lines).toHaveLength(3);
  });
});

describe("coverage-exclusions-approved, refusing to judge", () => {
  it.each([
    { what: "a list that isn't JSON", more: { [APPROVALS_FILE]: "{" }, says: APPROVALS_FILE },
    {
      what: "a row with nobody's words",
      more: { [APPROVALS_FILE]: { approvedBy: [], rows: [{}] } },
      says: "approvedBy",
    },
    {
      what: "a package.json that isn't JSON",
      more: { [BRANDS]: "{" },
      says: BRANDS,
    },
  ])("exits 2 for $what", ({ more, says }) => {
    // Act
    const { exit, lines } = exclusionsRun([repoWith([], [], more)]);

    // Assert
    expect(exit).toBe(2);
    expect(lines.join("\n")).toContain(says);
    expect(lines.join("\n")).toContain("not judged");
  });

  it("gives its usage for more than one root", () => {
    // Act
    const report = exclusionsRun([".", "more"]);

    // Assert
    expect(report).toStrictEqual({ exit: 2, counts: [], lines: [EXCLUSIONS_USAGE] });
  });
});
