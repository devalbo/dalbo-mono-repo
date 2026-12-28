import { describe, expect, it } from "vitest";
import { toolArgSchema } from "#src/adapters/ports.ts";
import { askedWords } from "#src/commands/check/beforehand/askedWords.ts";
import { beforeSchema, reviewingSchema } from "#src/commands/check/dalboCheck.contract.ts";

/** What a repo's program for its checks is asked (slice-003a4, Designs 6 and 10). */

describe("what the program is asked", () => {
  it("is the step, each thing under review, and what's handed through as it was", () => {
    // Arrange
    const reviewing = ["source-code", "docs"].map((each) => reviewingSchema.parse(each));

    // Act
    const words = askedWords({ before: beforeSchema.parse("review"), reviewing }, [
      toolArgSchema.parse("--cached"),
    ]);

    // Assert
    expect(words.join(" ")).toBe(
      "--before review --reviewing source-code --reviewing docs --cached",
    );
  });
});
