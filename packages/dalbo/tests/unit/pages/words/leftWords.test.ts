import { formatMessage } from "@optique/core/message";
import { whyOf } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { leftWords } from "#src/pages/templates/leftWords.ts";

/** What dalbo says of a write whose pages were stopped (slice-033c, Design 13a). */

describe("a write whose pages are stopped, its facts kept", () => {
  it("says it in these words", () => {
    // Arrange
    const why = whyOf(new Error("moved on"));

    // Act
    const words = formatMessage(leftWords(why), { quotes: false });

    // Assert
    expect(words).toBe(
      "dalbo: kept; its pages weren't written, and the next write that has a page does them. Don't run it again (moved on)",
    );
  });
});
