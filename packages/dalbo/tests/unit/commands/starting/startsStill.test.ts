import { shownWords } from "dalbo-brands";
import { agentSchema, branchNameSchema, filePathSchema, sliceIdSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { failed, succeeded } from "#src/commands/result.ts";
import { startsStill } from "#src/commands/starting/startsStill.ts";
import { plainResult } from "#tests/helpers/plainError.ts";
import { factsOf } from "#tests/unit/cli/views/asked.ts";

/** A start decided again by the rows there are once it has the store (slice-033c, Design 2). */

const ON = branchNameSchema.parse("slice-001-first");
const STARTING = {
  slice: sliceIdSchema.parse("slice-001a"),
  me: agentSchema.parse("cl-vk7"),
  asMe: shownWords(""),
  root: filePathSchema.parse("/repo"),
  had: null,
  given: {
    branch: branchNameSchema.parse("slice-001a-part"),
    onto: ON,
    plan: null,
    planBlob: null,
    from: null,
  },
  onto: succeeded(ON),
};
const ADDED = factsOf({ slice: "slice-001a", name: "a part of it" });

describe("a start, looked at again under the lock", () => {
  it("goes on where nothing has changed, with no held start to finish", () => {
    // Arrange, Act
    const still = startsStill(ADDED, STARTING);

    // Assert
    expect(still).toStrictEqual(succeeded(null));
  });

  it("is refused where its parent's branch isn't the one it was checked on", () => {
    // Arrange
    const onto = succeeded(branchNameSchema.parse("slice-001-other"));

    // Act
    const still = startsStill(ADDED, { ...STARTING, onto });

    // Assert
    expect(plainResult(still)).toStrictEqual({
      success: false,
      error: {
        code: "ONTO_INVALID",
        message:
          "slice-001a starts on slice-001-other now, and it was slice-001-first as this start began\nrun it again",
      },
    });
  });

  it("is refused where there's no branch to start on any more", () => {
    // Arrange
    const onto = failed<never>("ONTO_INVALID", shownWords("none"));

    // Act
    const still = startsStill(ADDED, { ...STARTING, onto });

    // Assert
    expect(still).toStrictEqual(onto);
  });
});
