import { programWordSchema } from "dalbo-version-control";
import { describe, expect, it, vi } from "vitest";
import type { Processes } from "#src/adapters/ports.ts";
import { startsPrograms } from "#src/adapters/git/startsPrograms.ts";
import { path } from "#tests/helpers/fakeContext.ts";
import { out } from "#tests/helpers/git/scriptedGit.ts";

/** How version control's package is given a program to run. */

describe("a program started for version control", () => {
  it("is asked to speak English, since some of git's answers are told by its words", async () => {
    // Arrange
    const run = vi.fn<Processes["run"]>().mockResolvedValue(out("said", 0, ""));
    const words = ["git", "status"].map((word) => programWordSchema.parse(word));

    // Act
    const ended = await startsPrograms({ run })(words, path("/r"), null);

    // Assert
    expect(run.mock.calls).toStrictEqual([["git", ["status"], "/r", null, { LC_ALL: "C" }]]);
    expect(ended).toStrictEqual({ code: 0, stdout: "said", stderr: "" });
  });
});
