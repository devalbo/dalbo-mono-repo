import { commitSchema } from "dalbo-facts";
import { EVERYWHERE } from "dalbo-version-control";
import { describe, expect, it, vi } from "vitest";
import { toolArgSchema } from "#src/adapters/ports.ts";
import {
  hasMoved,
  startedCommandOf,
  treeSeen,
  typedInFolderOf,
  worktreeNameOf,
} from "#src/commands/check/beforehand/whereRun.ts";
import { path } from "#tests/helpers/fakeContext.ts";
import type { ContextVersions } from "#src/adapters/ports.ts";

type WorkingFolder = ContextVersions["workingFolder"];

/** Where a run of checks was, as its log has it (slice-003a4, Design 3). */

const ROOT = path("/home/someone/a-repo-013a");
const COMMIT = commitSchema.parse("4".repeat(40));
const ANOTHER = commitSchema.parse("5".repeat(40));

describe("a run's place", () => {
  it("is its worktree's name, with no folder of a person's", () => {
    // Act, Assert
    expect(worktreeNameOf(ROOT)).toBe("a-repo-013a");
  });

  it.each([
    { typedIn: "/home/someone/a-repo-013a", folder: "." },
    { typedIn: "/home/someone/a-repo-013a/packages/facts", folder: "packages/facts" },
    { typedIn: "/home/someone/a-repo-013ab", folder: "." },
    { typedIn: "/elsewhere", folder: "." },
  ])("is the folder it was typed in, from the root: $typedIn", ({ typedIn, folder }) => {
    // Act, Assert
    expect(typedInFolderOf(ROOT, path(typedIn))).toBe(folder);
  });

  it("is the words started, the same in every worktree", () => {
    // Arrange
    const words = ["node", `${ROOT}/bin/checks.ts`, "--before", "review"];

    // Act
    const started = startedCommandOf(
      ROOT,
      words.map((word) => toolArgSchema.parse(word)),
    );

    // Assert
    expect(started).toStrictEqual(["node", "bin/checks.ts", "--before", "review"]);
  });
});

describe("a run's worktree", () => {
  it("is asked for at its root, as it is now", async () => {
    // Arrange
    const folder = {
      at: vi.fn<WorkingFolder["at"]>(() => Promise.resolve(COMMIT)),
      changed: vi.fn<WorkingFolder["changed"]>(() => Promise.resolve([path("a.ts")])),
    };

    // Act
    const seen = await treeSeen(folder, ROOT);

    // Assert
    expect(seen).toStrictEqual({ commit: COMMIT, filesUncommitted: true });
    expect(folder.at).toHaveBeenCalledExactlyOnceWith(ROOT);
    expect(folder.changed).toHaveBeenCalledExactlyOnceWith(ROOT, EVERYWHERE);
  });

  it.each([
    { what: "nothing", ended: { commit: COMMIT, filesUncommitted: false }, moved: false },
    { what: "the commit", ended: { commit: ANOTHER, filesUncommitted: false }, moved: true },
    { what: "a file", ended: { commit: COMMIT, filesUncommitted: true }, moved: true },
  ])("has moved where it isn't as it was: $what", ({ ended, moved }) => {
    // Act, Assert
    expect(hasMoved({ commit: COMMIT, filesUncommitted: false }, ended)).toBe(moved);
  });
});
