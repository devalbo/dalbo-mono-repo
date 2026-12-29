import { text } from "@optique/core/message";
import { describe, expect, it } from "vitest";
import { copyReached, sayingWhatWasCopied } from "#src/commands/copying/stopped.ts";
import { failed } from "#src/commands/result.ts";

describe("what a copy is refused with that's no store's fault", () => {
  it("says nothing of the stores, and is as it was", () => {
    // Arrange
    const refused = failed("CONFIG_INVALID", [text("no config")]);

    // Act
    const said = sayingWhatWasCopied(refused, copyReached());

    // Assert
    expect(said).toBe(refused);
  });
});
