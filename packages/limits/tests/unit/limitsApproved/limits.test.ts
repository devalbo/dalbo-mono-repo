import { describe, expect, it } from "vitest";
import { LIMITS, limitsWith, overridesOf } from "#src/limitsApproved/limits.ts";

/** The style guide's limits, and a package's overrides of them (src/limitsApproved/limits.ts; slice-017, Design 1). */

describe("a package's limits", () => {
  it("are the style guide's where its package.json has no limits of its own", () => {
    // Act, Assert
    expect(limitsWith(overridesOf({ name: "plain" }))).toStrictEqual(LIMITS);
  });

  it("are the style guide's: 300 lines a file, 50 a function, 12 entries a folder", () => {
    // Act, Assert
    expect(LIMITS).toStrictEqual({ fileLines: 300, functionLines: 50, folderEntries: 12 });
  });

  it("take its own value where it gives one, and the style guide's for the rest", () => {
    // Arrange
    const json = {
      name: "long",
      limits: { fileLines: { most: 400, why: "a generated table, one file" } },
    };

    // Act
    const limits = limitsWith(overridesOf(json));

    // Assert
    expect(limits).toStrictEqual({ ...LIMITS, fileLines: 400 });
  });

  it.each([
    {
      what: "a limit with no such name",
      limits: { lines: { most: 400, why: "w" } },
      says: "lines",
    },
    { what: "an override with no reason", limits: { fileLines: { most: 400 } }, says: "why" },
    {
      what: "a value that isn't a count",
      limits: { fileLines: { most: 0, why: "w" } },
      says: "most",
    },
    {
      what: "a limit bfg has and the style guide here doesn't",
      limits: { statements: { most: 20, why: "w" } },
      says: "statements",
    },
  ])("refuses $what", ({ limits, says }) => {
    // Act, Assert
    expect(() => overridesOf({ limits })).toThrow(says);
  });
});
