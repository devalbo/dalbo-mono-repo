/** From bfg-mono-repo's tooling/scripts/tests/ratchets/codeSmells/counts.test.ts at 7ce6e0de0. */
import { repoPathSchema } from "dalbo-limits";
import { describe, expect, it } from "vitest";
import { sitesIn } from "#src/codeSmells/counts.ts";
import { found, printed } from "#tests/helpers/lintOutput.ts";
import type { Words } from "#tests/helpers/written.ts";

/** code-smells' sites from what oxlint prints (src/codeSmells/counts.ts). */

const pathsOf = (...paths: readonly Words[]) => paths.map((path) => repoPathSchema.parse(path));
const FILES = pathsOf("packages/p/src/a.ts", "packages/p/tests/a.test.ts", "root.ts");
const PATHS = [...pathsOf("package.json", "packages/p/package.json"), ...FILES];

describe("sitesIn", () => {
  it("puts each site in its package and part, and one in no package at the root", () => {
    // Act
    const read = sitesIn(
      printed(
        [
          found("let", "packages/p/src/a.ts", 3),
          found("cast", "packages/p/tests/a.test.ts", 4),
          found("any", "root.ts"),
        ],
        3,
        22,
      ),
      FILES,
      PATHS,
    );

    // Assert
    expect(read).toStrictEqual({
      is: "read",
      sites: [
        { package: "packages/p", part: "src", smell: "let", file: "packages/p/src/a.ts", line: 3 },
        {
          package: "packages/p",
          part: "tests",
          smell: "cast",
          file: "packages/p/tests/a.test.ts",
          line: 4,
        },
        { package: ".", part: "src", smell: "any", file: "root.ts", line: 1 },
      ],
    });
  });

  it("puts a site in the deepest package holding it", () => {
    // Arrange
    const deep = pathsOf("packages/p/q/package.json", "packages/p/q/a.ts");

    // Act
    const read = sitesIn(printed([found("let", "packages/p/q/a.ts", 1)], 3, 22), FILES, [
      ...PATHS,
      ...deep,
    ]);

    // Assert
    expect(read).toMatchObject({ sites: [{ package: "packages/p/q" }] });
  });
});

describe("sitesIn, where it can't tell", () => {
  it.each([
    ["another rule", { code: "eslint(no-debugger)", filename: "root.ts" }, "root.ts"],
    ["a smell there isn't", { code: "code-smells(smelly)", filename: "root.ts" }, "root.ts"],
    ["a file that doesn't parse", {}, "no file named"],
  ])("won't judge what the lint says of %s", (_what, said, where) => {
    // Act
    const read = sitesIn(printed([{ message: "said", labels: [], ...said }], 3, 22), FILES, PATHS);

    // Assert
    expect(read).toStrictEqual({
      is: "not-a-smell",
      lines: [`✗ ${where}: not a smell: said`],
    });
  });

  it("says the lint didn't run, where it read fewer files or had fewer rules", () => {
    // Act
    const read = sitesIn(printed([], 2, 21), FILES, PATHS);

    // Assert
    expect(read).toStrictEqual({
      is: "not-run",
      lines: ["✗ oxlint ran 21 rules, and not the 22", "✗ oxlint read 2 files, and git lists 3"],
    });
  });

  it.each(["", "{}"])("says the lint didn't run, where it printed %j", (text) => {
    // Act
    const read = sitesIn(printed(text, 3, 22), FILES, PATHS);

    // Assert
    expect(read.is).toBe("not-run");
  });
});
