import { path } from "#tests/helpers/fakeContext.ts";
import {
  byIn,
  checkedOut,
  FOLDER,
  goneFrom,
  MARK,
  refusal,
  START,
  world,
} from "#tests/helpers/git/startGit/bothWays.ts";
import { describe, expect, it } from "vitest";

/** How git has the folder: locked with these words, or with no lock. */
type Lock = readonly Parameters<typeof checkedOut>[2][];

describe("a start by --in, its folder gone from the disk", () => {
  it.each<readonly [Lock[number], Lock, Lock]>([
    [
      "its own mark",
      ["--lock", "--reason", MARK],
      ["git worktree unlock /w/dalbo-044", "git worktree remove /w/dalbo-044"],
    ],
    [
      "another's lock",
      ["--lock", "--reason", "a disk that's away"],
      ["locked: a disk that's away"],
    ],
    ["no lock", [], ["git worktree remove /w/dalbo-044"]],
  ])("says what clears it, git having it with %s", async (_with, lock, said) => {
    // Arrange
    const at = await world({});
    await checkedOut(at, FOLDER, ...lock);
    goneFrom(at, FOLDER);

    // Act
    const by = await byIn(at, START, {});
    const refused = refusal(by);

    // Assert
    expect(refused?.code).toBe("FOLDER_TAKEN");
    for (const words of said) expect(refused?.message).toContain(words);
  });

  it("quotes a folder with a space in what clears it, to be pasted", async () => {
    // Arrange
    const at = await world({});
    const folder = path("/w/dalbo 044");
    await checkedOut(at, folder, "--lock", "--reason", MARK);
    goneFrom(at, folder);

    // Act
    const by = await byIn(at, START, { folder });
    const refused = refusal(by);

    // Assert
    expect(refused?.message).toContain("git worktree unlock '/w/dalbo 044'");
    expect(refused?.message).toContain("git worktree remove '/w/dalbo 044'");
  });
});
