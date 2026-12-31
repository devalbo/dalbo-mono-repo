import { shownWords } from "dalbo-brands";
import { commitSchema, type FilePath, filePathSchema } from "dalbo-facts";
import { EVERYWHERE, type Failed, readAtOf, type WorkingFolder } from "dalbo-version-control";
import { describe, expect, it, vi } from "vitest";

/** What a checker says it read, in its result (slices 023h and 066a). */

const COMMIT = commitSchema.parse("a".repeat(40));
const FAILED: Failed = { is: "failed", said: shownWords("no commit") };

/** A folder on `COMMIT`, with these files not as committed. */
const folderWith = (changed: readonly FilePath[]) => ({
  at: vi.fn<WorkingFolder["at"]>(() => Promise.resolve({ is: "answered", answer: COMMIT })),
  changed: vi.fn<WorkingFolder["changed"]>(() =>
    Promise.resolve({ is: "answered", answer: changed }),
  ),
});

describe("what was read", () => {
  it("is the folder's commit alone, where every file is as committed", async () => {
    // Arrange
    const folder = folderWith([]);

    // Act
    const read = await readAtOf(folder)("/a/repo");

    // Assert
    expect(read).toStrictEqual({ is: "answered", answer: { commit: COMMIT, isChanged: false } });
    expect(folder.at).toHaveBeenCalledWith("/a/repo");
    expect(folder.changed).toHaveBeenCalledWith("/a/repo", EVERYWHERE);
  });

  it("is changed where one file isn't", async () => {
    // Arrange
    const folder = folderWith([filePathSchema.parse("b.ts")]);

    // Act
    const read = await readAtOf(folder)("/a/repo");

    // Assert
    expect(read).toStrictEqual({ is: "answered", answer: { commit: COMMIT, isChanged: true } });
  });

  it("is the folder's own failure, where it can't say its commit", async () => {
    // Arrange
    const folder = { ...folderWith([]), at: () => Promise.resolve(FAILED) };

    // Act
    const read = await readAtOf(folder)("/a/repo");

    // Assert
    expect(read).toStrictEqual(FAILED);
  });

  it("is the folder's own failure, where it can't say what has changed", async () => {
    // Arrange
    const folder = { ...folderWith([]), changed: () => Promise.resolve(FAILED) };

    // Act
    const read = await readAtOf(folder)("/a/repo");

    // Assert
    expect(read).toStrictEqual(FAILED);
  });
});
