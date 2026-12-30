import { type RepoPath, repoPathSchema } from "dalbo-limits";
import { describe, expect, it } from "vitest";
import { moveSchema } from "#src/moving.contract.ts";
import { oldPathsFor } from "#src/move/told/oldPaths.ts";
import type { Source } from "#tests/helpers/onFiles.ts";

/** Which lines say an old path, of a file that's in no package (slice-064b, Design 10; cl-vk7/1022). */

const PAGE = repoPathSchema.parse("README.md");
const nowhere = (_path: RepoPath): undefined => undefined;

const says = (from: Source, line: Source): boolean => {
  const moves = [moveSchema.parse({ from, to: "packages/limits/src/tried.ts" })];
  return oldPathsFor(moves, PAGE, nowhere).some((said) => said.test(line));
};

describe("the old path of a file at the root", () => {
  it.each<{ readonly line: Source; readonly is: ReturnType<typeof says> }>([
    { line: "every rule is in `oxlint.config.ts`", is: true },
    { line: "nothing of it here", is: false },
    { line: "", is: false },
  ])('is said in "$line": $is', ({ line, is }) => {
    // Act
    const said = says("oxlint.config.ts", line);

    // Assert
    expect(said).toBe(is);
  });
});

describe("the old path of a file in a folder", () => {
  it("is said from the folder the packages are in too", () => {
    // Act
    const said = says("packages/a/src/one.ts", "it's in a/src/one.ts");

    // Assert
    expect(said).toBe(true);
  });
});
