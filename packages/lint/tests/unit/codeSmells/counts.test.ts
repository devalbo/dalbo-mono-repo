/** From bfg-mono-repo's tooling/scripts/tests/ratchets/codeSmells/counts.test.ts at 7ce6e0de0. */
// @vitest-environment node
import { describe, expect, it } from "vitest";
import { reportSchema, sitesIn } from "#src/ratchets/codeSmells/counts.ts";

/** code-smells' sites from oxlint's report (src/ratchets/codeSmells/counts.ts). */

/** A diagnostic as oxlint's `--format json` gives it. */
const diagnostic = (rule: string, filename: string, line?: number) => ({
  message: "said",
  code: rule,
  severity: "warning",
  filename,
  labels: line === undefined ? [] : [{ span: { offset: 0, length: 1, line, column: 1 } }],
});

const PATHS = ["package.json", "p/package.json", "p/src/a.ts", "p/tests/a.test.ts", "docs/x.ts"];

describe("sitesIn", () => {
  it("puts each of the plugin's sites in its package and part", () => {
    // Arrange
    const report = reportSchema.parse({
      diagnostics: [
        diagnostic("code-smells(let)", "p/src/a.ts", 3),
        diagnostic("code-smells(cast)", "p/tests/a.test.ts", 4),
        diagnostic("code-smells(any)", "docs/x.ts"),
      ],
      number_of_files: 3,
    });

    // Act
    const found = sitesIn(report, PATHS);

    // Assert
    expect(found).toStrictEqual({
      sites: [
        { package: "p", part: "src", smell: "let", file: "p/src/a.ts", line: 3 },
        { package: "p", part: "tests", smell: "cast", file: "p/tests/a.test.ts", line: 4 },
        { package: ".", part: "src", smell: "any", file: "docs/x.ts", line: 1 },
      ],
      strays: [],
    });
  });

  it("leaves out files git doesn't list, and keeps any other diagnostic as a stray", () => {
    // Arrange
    const report = reportSchema.parse({
      diagnostics: [
        diagnostic("code-smells(let)", "p/dist/a.js", 1),
        diagnostic("eslint(no-debugger)", "p/src/a.ts", 2),
        diagnostic("code-smells(smelly)", "p/src/a.ts", 3),
      ],
    });

    // Act
    const found = sitesIn(report, PATHS);

    // Assert
    expect(found).toStrictEqual({
      sites: [],
      strays: [
        expect.objectContaining({ code: "eslint(no-debugger)" }),
        expect.objectContaining({ code: "code-smells(smelly)" }),
      ],
    });
  });
});
