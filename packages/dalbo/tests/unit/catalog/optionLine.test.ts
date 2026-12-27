import { describe, expect, it } from "vitest";
import { CATALOG, CatalogInvalid } from "../../../src/catalog/catalog.ts";
import { optionIn, optionLineIn } from "../../../src/catalog/ids.ts";

/**
 * The line a command gives an option it takes (slice-012e, cl-rv1's F2 at the sign-off): its use's own where it gives
 * one, as `sliks`' `--to` does, one agent, where `tx`'s takes several; else the option's line.
 */
describe("an option's line, as a command takes it (slice-012e, F2)", () => {
  it("gives the use's own line where it gives one: sliks' --to, one agent", () => {
    // Act, Assert
    expect(optionLineIn(CATALOG, "sliks", "to")).toBe("only the messages to this agent, by name");
  });

  it("gives the option's line where the use gives none: tx's --to, its own", () => {
    // Act, Assert
    expect(optionLineIn(CATALOG, "sliks tx", "to")).toBe(optionIn(CATALOG, "to").line);
  });

  it("refuses an option the command doesn't take, naming both", () => {
    // Act, Assert
    expect(() => optionLineIn(CATALOG, "sliks", "unread")).toThrow(
      new CatalogInvalid("sliks takes no option unread"),
    );
  });
});
