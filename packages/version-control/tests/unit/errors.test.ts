import { shownWords } from "dalbo-brands";
import { commitSchema } from "dalbo-facts";
import { CommitUnknownError, VersionControlFailedError } from "dalbo-version-control";
import { describe, expect, it } from "vitest";

/** What version control throws (slice-066, Design 7): told apart by their names, whichever system it is. */

describe("version control failing", () => {
  it("has the system's words, and no cause where there's none", () => {
    // Act
    const error = new VersionControlFailedError(shownWords("it said no"));

    // Assert
    expect(error).toMatchObject({ name: "VersionControlFailedError", message: "it said no" });
    expect(Object.keys(error)).not.toContain("cause");
    expect(error.cause).toBeUndefined();
  });

  it("has what it came of, where that's known", () => {
    // Arrange
    const cause = new Error("no such program");

    // Act
    const error = new VersionControlFailedError(shownWords("it couldn't be started"), cause);

    // Assert
    expect(error.cause).toBe(cause);
  });
});

describe("a commit that isn't here", () => {
  it("is named by the error, and in its words", () => {
    // Arrange
    const commit = commitSchema.parse("a".repeat(40));

    // Act
    const error = new CommitUnknownError(commit);

    // Assert
    expect(error).toMatchObject({
      name: "CommitUnknownError",
      message: `no commit ${commit} here`,
      commit,
    });
  });
});
