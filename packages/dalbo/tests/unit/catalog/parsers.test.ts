import { flag, type Parser } from "@optique/core";
import { describe, expect, it } from "vitest";
import { CATALOG, CatalogInvalid } from "../../../src/catalog/catalog.ts";
import { commandIn, optionIn } from "../../../src/catalog/ids.ts";
import { argumentOf, commandOf, flagOf, markedIn, optionOf } from "../../../src/catalog/parsers.ts";
import type { Catalog, CatalogOption } from "../../../src/catalog/schema.ts";
import { agentSchema } from "dalbo-facts";
import { kindOf, markOf, termWordSchema } from "../../../src/recording/marks.ts";
import { SLICES } from "../../../src/cli/sliceCli.ts";

/**
 * slice-016a, Designs 2 and 3, R12: each parser takes its word, its help and its mark from its
 * entry in the catalog's data.
 */

/** The help Optique keeps for `parser`, as its text. */
const helpOf = (parser: Parser) =>
  (parser.getDocFragments({ kind: "unavailable" }).description ?? [])
    .map((term) => (term.type === "text" ? term.text : ""))
    .join("");

/** `CATALOG` with its option `relay` changed by `change`, read as it is, not parsed again. */
const relayAs = (change: Partial<CatalogOption>): Catalog => ({
  ...CATALOG,
  options: CATALOG.options.map((option) =>
    option.id === "relay" ? { ...option, ...change } : option,
  ),
});

/** What `run` throws, whole; null where it throws nothing. */
const thrownBy = (run: () => CatalogOption) => {
  try {
    run();
    return null;
  } catch (error) {
    return error;
  }
};

describe("each parser from its entry (slice-016a, Designs 2 and 3)", () => {
  it("takes its entry's line as its help: an option, a flag and a command", () => {
    // Arrange
    const relay = CATALOG.options.find(({ id }) => id === "author");

    // Act, Assert
    expect(helpOf(optionOf("author", agentSchema, "AGENT", agentSchema.parse("devalbo")))).toBe(
      relay?.line,
    );
    expect(helpOf(flagOf("keep-output"))).toBe("its output kept with the run, whole");
    expect(helpOf(commandOf("slices", SLICES.parser))).toBe("every slice, a line each");
  });

  it("is marked as its entry is: safe, or withheld with its kind of secret", () => {
    // Act
    markedIn(CATALOG)("author", flag("--catalog-test-safe"));
    markedIn(CATALOG)("relay", flag("--catalog-test-withheld"));

    // Assert
    expect(markOf(termWordSchema.parse("--catalog-test-safe"))).toBe("safe");
    expect(markOf(termWordSchema.parse("--catalog-test-withheld"))).toBe("withheld");
    expect(kindOf(termWordSchema.parse("--catalog-test-withheld"))).toBe("a relay address");
  });

  it("is refused when its entry isn't there, or is withheld with no kind of secret", () => {
    // Act, Assert
    // Its class too: `toThrow` of an error asks its words alone.
    expect(thrownBy(() => optionIn(CATALOG, "nothing"))).toStrictEqual(
      new CatalogInvalid("the catalog has no option nothing"),
    );
    expect(() => commandIn(CATALOG, "nothing")).toThrow("the catalog has no command nothing");
    // An argument is its own command's (cl-rv1's finding 1): another's, or none, doesn't compile.
    expect(() =>
      // @ts-expect-error `facts copy` takes no argument
      argumentOf("facts copy", "zip", agentSchema, agentSchema.parse("devalbo")),
    ).toThrow("the catalog has no argument of facts copy: zip");
    expect(() =>
      // @ts-expect-error `facts export` takes no `slice`
      argumentOf("facts export", "slice", agentSchema, agentSchema.parse("devalbo")),
    ).toThrow("the catalog has no argument of facts export: slice");
    expect(() =>
      markedIn(relayAs({ secret: undefined }))("relay", flag("--catalog-test-none")),
    ).toThrow("--relay is withheld: name its kind of secret");
  });
});
