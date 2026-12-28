import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { landingDrawn } from "#src/facts/landing/landingDrawn.ts";

/** The lifecycle page has the landing rule's drawing as the rule draws it (slice-059, Design 10). */

const PAGE = join(import.meta.dirname, "../../../../../docs/dalbo/slice-lifecycle.md");

describe("where a slice has got to, on the lifecycle page", () => {
  it("is the rule's own drawing, whole", () => {
    // Act
    const page = readFileSync(PAGE, "utf8");

    // Assert
    expect(page).toContain(`\`\`\`mermaid\n${landingDrawn(null).trim()}\n\`\`\`\n`);
  });
});
