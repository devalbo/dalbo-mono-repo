import { commitSchema, type FilePath, filePathSchema } from "dalbo-facts";
import { EVERYWHERE, readAtOf, type WorkingFolder } from "dalbo-version-control";
import { describe, expect, it, vi } from "vitest";

/** What a checker says it read, in its result (slices 023h and 066a). */

const COMMIT = commitSchema.parse("a".repeat(40));

/** A folder on `COMMIT`, with these files not as committed. */
const folderWith = (changed: readonly FilePath[]) => ({
  at: vi.fn<WorkingFolder["at"]>(() => Promise.resolve(COMMIT)),
  changed: vi.fn<WorkingFolder["changed"]>(() => Promise.resolve(changed)),
});

describe("what was read", () => {
  it("is the folder's commit alone, where every file is as committed", async () => {
    // Arrange
    const folder = folderWith([]);

    // Act
    const read = await readAtOf(folder)("/a/repo");

    // Assert
    expect(read).toStrictEqual({ commit: COMMIT, isChanged: false });
    expect(folder.at).toHaveBeenCalledWith("/a/repo");
    expect(folder.changed).toHaveBeenCalledWith("/a/repo", EVERYWHERE);
  });

  it("is changed where one file isn't", async () => {
    // Arrange
    const folder = folderWith([filePathSchema.parse("b.ts")]);

    // Act
    const read = await readAtOf(folder)("/a/repo");

    // Assert
    expect(read).toStrictEqual({ commit: COMMIT, isChanged: true });
  });

  it("can't be told where the folder can't say", async () => {
    // Arrange
    const folder = { ...folderWith([]), at: () => Promise.reject(new Error("no commit")) };

    // Act, Assert
    await expect(readAtOf(folder)("/a/repo")).rejects.toThrow("no commit");
  });
});
