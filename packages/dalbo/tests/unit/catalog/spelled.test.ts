import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CATALOG } from "../../../src/catalog/catalog.ts";
import { spelledIn, spelledUnder } from "./spelled.ts";

/** slice-016a, Done when 3: no word of the catalog's spelled in `src/` but in its data. */

const SRC = join(import.meta.dirname, "../../../src");

/**
 * The hand-written usage, which `dalbo help` prints until step 5 makes it from the catalog
 * (Designs 6 and 7): the one file let spell the words, and step 5 takes it off this list.
 */
const UNTIL_STEP_5 = "cli/words.ts";

describe("no word of the catalog's spelled in src/ (slice-016a, Done when 3)", () => {
  it("is spelled only in the catalog's data, the usage aside until step 5", () => {
    const spelled = spelledUnder(CATALOG, SRC).filter(
      (line) => !line.startsWith(`${UNTIL_STEP_5} `),
    );
    expect(spelled).toEqual([]);
  });

  it("finds an option, a dalbo command and a mark set by hand, each a line", () => {
    const code = 'const s = `pnpm dalbo slice set x --owner y`;\nconst p = safe(flag("--x"));';
    expect(spelledIn(CATALOG, "commands/x.ts", code)).toEqual([
      "commands/x.ts spells --owner",
      "commands/x.ts spells dalbo slice set",
      "commands/x.ts marks a parser itself",
    ]);
  });

  it("leaves comments, longer words, a placeholder and the catalog's data alone", () => {
    const code = [
      "/** `--owner` and `dalbo slices`, in a comment. */",
      "  // safe(--note)",
      'const longer = "--owner-of"; const placeholder = /<withheld(: x)?>/u;',
    ].join("\n");
    expect(spelledIn(CATALOG, "commands/x.ts", code)).toEqual([]);
    expect(spelledIn(CATALOG, "catalog/options.ts", 'word: "--owner"')).toEqual([]);
    expect(spelledIn(CATALOG, "catalog/parsers.ts", "safe(parser)")).toEqual([]);
  });
});
