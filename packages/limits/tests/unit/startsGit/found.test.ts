import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { foundOnEach } from "./linted.ts";
import {
  BY_ANY_PROGRAM,
  BY_ITS_FILES,
  BY_ITS_PACKAGE,
  BY_KEY,
  BY_NAME,
  GIVEN_ON,
  NOT_GIT,
} from "./ways.ts";

/** What starts-git finds, by the real lint (slice-066, Design 8). */

describe("starts-git finds what leads to git", { timeout: PROGRAM_LIMIT_MS }, () => {
  it.each([
    ["its name", BY_NAME],
    ["its name as a key", BY_KEY],
    ["its own files", BY_ITS_FILES],
    ["a shell, or what could be one", BY_ANY_PROGRAM],
    ["its package, whatever way it's reached", BY_ITS_PACKAGE],
    ["its package given on", GIVEN_ON],
  ])("by %s", (_by, ways) => {
    // Act
    const found = foundOnEach(ways);

    // Assert
    expect(found).toStrictEqual(ways);
  });

  it("and none in what only has the word, or starts another program", () => {
    // Act
    const found = foundOnEach(NOT_GIT);

    // Assert
    expect(found).toStrictEqual(NOT_GIT);
  });
});
