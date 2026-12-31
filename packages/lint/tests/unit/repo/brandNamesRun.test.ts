import { describe, expect, it } from "vitest";
import { BRAND_NAMES_USAGE, brandNamesRun } from "#src/repo/brandNamesRun.ts";
import { repoOf } from "#tests/helpers/repoOf.ts";

/** brand-names over every package's files (slice-047c, Design 1). By cl-rv1, from the plan and the contract. */

const TEXT = 'export const text = defaultBranded("FileText", z.string()).schema();\n';
const FOLDER = 'export const folder = defaultBranded("PackageFolder", z.string()).schema();\n';
const HELPER = "export const named = (name) => defaultBranded(name, z.string());\n";
const HERE = "packages/facts/src/paths.ts";

describe("brand-names", () => {
  it("passes where each name is in one file, saying how many names there are", async () => {
    // Arrange
    const repo = repoOf({ [HERE]: TEXT + TEXT, "packages/limits/src/folders.ts": FOLDER }, "lists");

    // Act
    const { exit, lines } = await brandNamesRun([], repo);

    // Assert
    expect(exit).toBe(0);
    expect(lines.join("\n")).toMatch(/\b2\b/u);
  });

  it.each([
    "packages/limits/src/deep/paths.ts",
    "packages/limits/tests/unit/paths.test.ts",
    "packages/limits/tests/helpers/paths.ts",
    "packages/limits/tests/stress/paths.stress.ts",
    "packages/limits/shared-test/paths.ts",
    "packages/limits/bin/paths.ts",
    "packages/limits/src/paths.tsx",
    "packages/limits/src/paths.mts",
    "packages/facts/src/again.ts",
  ])("refuses a name defined in %s too, naming both places", async (there) => {
    // Arrange
    const repo = repoOf({ [HERE]: TEXT, [there]: `\n${TEXT}` }, "lists");

    // Act
    const { exit, lines } = await brandNamesRun([], repo);

    // Assert
    const [first, second] = [`${HERE}:1`, `${there}:2`].toSorted();
    expect(exit).toBe(1);
    expect(lines).toContain(`✗ FileText is defined in ${first} and ${second}`);
  });
});

describe("brand-names, of names that aren't written out and of many at once", () => {
  it("refuses a name given as a variable, though no name is in two files", async () => {
    // Arrange
    const repo = repoOf({ [HERE]: `${TEXT}${HELPER}` }, "lists");

    // Act
    const { exit, lines } = await brandNamesRun([], repo);

    // Assert
    expect(exit).toBe(1);
    expect(lines).toContain(`✗ ${HERE}:2 gives a brand's name as a variable: write it out there`);
  });

  it("says every one there is in one run", async () => {
    // Arrange
    const repo = repoOf(
      {
        [HERE]: TEXT + FOLDER,
        "packages/limits/src/paths.ts": TEXT + FOLDER + HELPER + HELPER,
      },
      "lists",
    );

    // Act
    const { counts, lines } = await brandNamesRun([], repo);

    // Assert
    const refused = lines.filter((line) => /^✗ (?:FileText|PackageFolder|packages\/)/u.test(line));
    expect(refused).toHaveLength(4);
    expect(counts).toStrictEqual([
      { of: "defined-twice", in: HERE, many: 2, needsApproval: false },
      { of: "defined-twice", in: "packages/limits/src/paths.ts", many: 2, needsApproval: false },
      { of: "name-not-written", in: "packages/limits/src/paths.ts", many: 2, needsApproval: false },
    ]);
  });
});

describe("brand-names, of files that aren't a package's own code", () => {
  it.each([
    "archive/packages/facts/src/paths.ts",
    "packages/lint/fixtures/brand-names/packages/ids/src/paths.ts",
    "packages/facts/README.md",
    "sites/one/src/paths.ts",
  ])("passes over %s", async (there) => {
    // Arrange
    const repo = repoOf({ [HERE]: TEXT, [there]: TEXT + HELPER }, "lists");

    // Act
    const { exit } = await brandNamesRun([], repo);

    // Assert
    expect(exit).toBe(0);
  });
});

describe("brand-names, refusing to judge", () => {
  it.each([
    { where: "git can't list the files", repo: repoOf({}, "can't"), says: "git" },
    { where: "no package has a file to read", repo: repoOf({}, "lists"), says: "not judged" },
    {
      where: "a file doesn't parse",
      repo: repoOf({ [HERE]: TEXT, "packages/limits/src/paths.ts": "const = ;" }, "lists"),
      says: "packages/limits/src/paths.ts",
    },
    {
      where: "a file is gone since git listed it",
      repo: repoOf({ [HERE]: TEXT, "packages/limits/src/paths.ts": null }, "lists"),
      says: "packages/limits/src/paths.ts",
    },
  ])("says so where $where", async ({ repo, says }) => {
    // Act
    const { exit, lines } = await brandNamesRun([], repo);

    // Assert
    expect(exit).toBe(2);
    expect(lines.join("\n")).toContain(says);
  });

  it("gives its usage for more than one root", async () => {
    // Act
    const report = await brandNamesRun([".", "more"], repoOf({}, "lists"));

    // Assert
    expect(report).toStrictEqual({ exit: 2, counts: [], lines: [BRAND_NAMES_USAGE] });
  });
});
