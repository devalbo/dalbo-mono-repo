import { shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { commandWords, NAME_ASKED, suggested } from "#src/catalog/said.ts";

/**
 * slice-016a, Design 4: a command dalbo suggests, written from the catalog's words, naming only
 * options its command takes; the typecheck refuses the rest, each below with `@ts-expect-error`.
 */

describe("a suggested command (slice-016a, Design 4)", () => {
  it("is written from the catalog: its group, its words, its options, then the author", () => {
    // Act, Assert
    expect(commandWords("slice set")).toBe("slice set");
    expect(commandWords("slices")).toBe("slices");
    expect(suggested("facts copy", [], "")).toBe("pnpm dalbo facts copy");
    expect(
      suggested("slice set", ["slice-012", ["state", "merged"]], shownWords(" --author cl-vk7")),
    ).toBe("pnpm dalbo slice set slice-012 --state merged --author cl-vk7");
    expect(suggested("slice add", [NAME_ASKED], "")).toBe('pnpm dalbo slice add --name "<name>"');
  });

  it("can't name an option its command hasn't, or an author for one taking none", () => {
    // Act, Assert
    // @ts-expect-error `slices` takes no `--name`
    expect(suggested("slices", [["name", "x"]], "")).toBe("pnpm dalbo slices --name x");
    // @ts-expect-error `relay` takes no `--author`
    expect(suggested("relay", [], " --author x")).toBe("pnpm dalbo relay --author x");
    // @ts-expect-error no command `slice show` is built
    expect(() => suggested("slice show", [], "")).toThrow("the catalog has no command slice show");
  });
});
