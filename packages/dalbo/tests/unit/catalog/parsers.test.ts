import { flag, type Parser } from "@optique/core";
import { describe, expect, it } from "vitest";
import { CATALOG, CatalogInvalid } from "../../../src/catalog/catalog.ts";
import { wordsOf } from "../../../src/catalog/made.ts";
import {
  commandIn,
  commandOf,
  flagOf,
  markedIn,
  optionIn,
  optionOf,
} from "../../../src/catalog/parsers.ts";
import type { Catalog } from "../../../src/catalog/schema.ts";
import * as words from "../../../src/catalog/words.ts";
import { agentSchema } from "../../../src/facts/sliceSchema.ts";
import { kindOf, markOf, termWordSchema } from "../../../src/recording/marks.ts";
import { SLICES } from "../../../src/cli/sliceCli.ts";

/**
 * slice-016a, Designs 1 to 3: the words the parsers are spelled with are what the catalog makes,
 * and each parser takes its help and its mark from its entry.
 */

/** The help Optique keeps for `parser`, as its text. */
const helpOf = (parser: Parser): string =>
  (parser.getDocFragments({ kind: "unavailable" }).description ?? [])
    .map((term) => (term.type === "text" ? term.text : ""))
    .join("");

/** `CATALOG` with its option `relay` changed by `change`, read as it is, not parsed again. */
const relayAs = (change: object): Catalog => ({
  ...CATALOG,
  options: CATALOG.options.map((option) =>
    option.id === "relay" ? { ...option, ...change } : option,
  ),
});

describe("the catalog's words, made from it (slice-016a, Done when 4)", () => {
  it("are words.ts, whole: pnpm --filter dalbo schemas:generate", () => {
    expect({ ...words }).toEqual(wordsOf(CATALOG));
  });

  it("differ when the catalog does, so a stale words.ts is seen", () => {
    const changed = relayAs({ word: "--relays" });
    expect(wordsOf(changed).OPTION_WORD).not.toEqual(words.OPTION_WORD);
  });
});

describe("each parser from its entry (slice-016a, Designs 2 and 3)", () => {
  it("takes its entry's line as its help: an option, a flag and a command", () => {
    const relay = CATALOG.options.find(({ id }) => id === "author");
    expect(helpOf(optionOf("author", agentSchema, "AGENT", agentSchema.parse("devalbo")))).toBe(
      relay?.line,
    );
    expect(helpOf(flagOf("keep-output"))).toBe("its output kept with the run, whole");
    expect(helpOf(commandOf("slices", SLICES.parser))).toBe("every slice, a line each");
  });

  it("is marked as its entry is: safe, or withheld with its kind of secret", () => {
    markedIn(CATALOG)("author", flag("--catalog-test-safe"));
    markedIn(CATALOG)("relay", flag("--catalog-test-withheld"));
    expect(markOf(termWordSchema.parse("--catalog-test-safe"))).toBe("safe");
    expect(markOf(termWordSchema.parse("--catalog-test-withheld"))).toBe("withheld");
    expect(kindOf(termWordSchema.parse("--catalog-test-withheld"))).toBe("a relay address");
  });

  it("is refused when its entry isn't there, or is withheld with no kind of secret", () => {
    expect(() => optionIn(CATALOG, "nothing")).toThrow(CatalogInvalid);
    expect(() => optionIn(CATALOG, "nothing")).toThrow("the catalog has no option nothing");
    expect(() => commandIn(CATALOG, "nothing")).toThrow("the catalog has no command nothing");
    expect(() =>
      markedIn(relayAs({ secret: undefined }))("relay", flag("--catalog-test-none")),
    ).toThrow("--relay is withheld: name its kind of secret");
  });
});
