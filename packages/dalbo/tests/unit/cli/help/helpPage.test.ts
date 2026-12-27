import { flag, object } from "@optique/core";
import { describe, expect, it } from "vitest";
import { optionsOf } from "#src/catalog/usagePage.ts";
import { USAGE } from "#src/cli/commands.ts";

/** slice-016a, Design 6: `dalbo help` is each command's usage line as Optique writes it. */
describe("dalbo help's page", () => {
  it("heads each group with the catalog's line, once, its commands under it", () => {
    // Act
    const lines = USAGE.split("\n");

    // Assert
    expect(lines.filter((line) => line === "  dalbo slice: a piece of work")).toHaveLength(1);
    expect(lines).toContain("    dalbo facts copy [--author AGENT] [--relay URL]");
    expect(lines).toContain("  dalbo help");
  });

  it("names the options every command takes once, not in each line, and --plan nowhere", () => {
    // Assert
    expect(USAGE).toContain(
      "  every command: [--because TEXT] [--prompted-by SLIK] [--asked-by AGENT] [--keep-output]",
    );
    expect(USAGE.split("--because")).toHaveLength(2);
    expect(USAGE).not.toContain("--plan ");
  });

  it("names an option given alone, as well as in an object", () => {
    // Act, Assert
    expect(optionsOf(flag("--alone-x"))).toBe("[--alone-x]");
    expect(optionsOf(object({}))).toBe("");
  });
});
