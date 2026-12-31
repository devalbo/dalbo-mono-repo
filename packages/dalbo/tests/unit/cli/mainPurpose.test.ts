import { describe, expect, it } from "vitest";
import { commitSchema } from "dalbo-facts";
import { seedBoth, workspaceFiles } from "#tests/helpers/fakeContext.ts";
import { sliceStartedOnBranchFact } from "dalbo-facts/shared-test";
import { cli } from "#tests/helpers/cli.ts";
import { DEVALBO, workspace } from "#tests/helpers/sliceCommands.ts";

/** `slice add --purpose` and `slice start` on what it adds, on the command line (slice-003a2a, Design 6). */

const AS_DEVALBO = ["--author", "devalbo"];

describe("dalbo's command line: a purpose subslice", () => {
  it("adds one named from its parent, and starts it on its parent's branch with no plan, saying what it writes", async () => {
    // Arrange
    const fake = workspace({
      files: workspaceFiles("dalbo-mono-repo"),
      code: {
        branches: {
          main: commitSchema.parse("a".repeat(40)),
          "slice-001-first": commitSchema.parse("b".repeat(40)),
        },
      },
    });
    await cli(fake, "slice", "add", "--name", "first", ...AS_DEVALBO);
    seedBoth(fake.rows, sliceStartedOnBranchFact({ sliceBranchName: "slice-001-first" }), DEVALBO);

    // Act
    const added = await cli(
      fake,
      "slice",
      "add",
      "--purpose",
      "verification",
      "--parent",
      "slice-001",
      ...AS_DEVALBO,
    );

    // Assert
    expect(added.code).toBe(0);
    expect(added.printed[0]).toMatch(/^dalbo: slice-001\.verification added /u);

    // Act
    const started = await cli(fake, "slice", "start", "slice-001.verification", ...AS_DEVALBO);

    // Assert
    expect(started.code).toBe(0);
    expect(started.printed.slice(-2)).toStrictEqual([
      "dalbo: slice-001.verification starts on slice-001.verification, from slice-001-first, with no plan: it writes verification.md there",
      `dalbo: it's in /repo, on branch slice-001.verification, from slice-001-first at ${"b".repeat(40)}\n  before the first line of code: git merge slice-001-first`,
    ]);
  });
});
