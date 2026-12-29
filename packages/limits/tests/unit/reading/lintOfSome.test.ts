import { describe, expect, it, vi } from "vitest";
import { type LintAt, lintOfSome, lintOutputSchema } from "#src/reading/ruleOutput.ts";
import { folderPathSchema } from "dalbo-limits";
import { usesIn } from "#src/partRules/found.ts";
import { pathsOf } from "#tests/helpers/fakePorts.ts";

/** The lint, where there's no file to give it (slice-063): by itself it would read everything under its folder. */

const ROOT = folderPathSchema.parse("/a/repo");

describe("the lint, given files", () => {
  it("is never run for none, and that's said as no file to read", () => {
    // Arrange
    const lintAt = vi.fn<LintAt>();

    // Act
    const read = usesIn(lintOfSome(lintAt)(ROOT, []), [], []);

    // Assert
    expect(lintAt).not.toHaveBeenCalled();
    expect(read).toMatchObject({
      is: "not-read",
      report: { lines: ["✗ there's no file to read", "part-rules ✗: not judged"] },
    });
  });

  it("is run for some, and what it printed is given back", () => {
    // Arrange
    const printed = lintOutputSchema.parse("printed");
    const lintAt = vi.fn<LintAt>(() => printed);
    const files = pathsOf("a.ts");

    // Act
    const said = lintOfSome(lintAt)(ROOT, files);

    // Assert
    expect(said).toBe(printed);
    expect(lintAt).toHaveBeenCalledWith(ROOT, files);
  });
});
