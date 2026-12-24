import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { OWN_FOLDERS } from "#src/workspace/shipped/ownFolders.ts";
import { CATALOG } from "../../../src/catalog/catalog.ts";
import { spelledIn, spelledUnder } from "./spelled.ts";

/** slice-016a, Done when 3: no word of the catalog's spelled in `src/` but in its data. */

const TOP = join(import.meta.dirname, "../../../../..");

describe("no word of the catalog's spelled in src/ (slice-016a, Done when 3)", () => {
  it.each(OWN_FOLDERS)("is spelled only in the catalog's data, in %s", (folder) => {
    expect(spelledUnder(CATALOG, join(TOP, folder, "src"))).toEqual([]);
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
