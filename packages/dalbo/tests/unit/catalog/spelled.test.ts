import { join } from "node:path";
import { filePathSchema, fileTextSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { OWN_FOLDERS } from "#src/workspace/shipped/ownFolders.ts";
import { CATALOG } from "../../../src/catalog/catalog.ts";
import { spelledIn, spelledUnder } from "./spelled.ts";

/** slice-016a, Done when 3: no word of the catalog's spelled in `src/` but in its data. */

const TOP = join(import.meta.dirname, "../../../../..");

/** What's spelled in `code`, were it the file at `path`. */
const spelled = (path: z.input<typeof filePathSchema>, code: z.input<typeof fileTextSchema>) =>
  spelledIn(CATALOG, filePathSchema.parse(path), fileTextSchema.parse(code));

describe("no word of the catalog's spelled in src/ (slice-016a, Done when 3)", () => {
  it.each(OWN_FOLDERS)("is spelled only in the catalog's data, in %s", (folder) => {
    // Act, Assert
    expect(spelledUnder(CATALOG, filePathSchema.parse(join(TOP, folder, "src")))).toEqual([]);
  });

  it("finds an option, a dalbo command and a mark set by hand, each a line", () => {
    // Arrange
    const code = 'const s = `pnpm dalbo slice set x --owner y`;\nconst p = safe(flag("--x"));';

    // Act, Assert
    expect(spelled("commands/x.ts", code)).toEqual([
      "commands/x.ts spells --owner",
      "commands/x.ts spells dalbo slice set",
      "commands/x.ts marks a parser itself",
    ]);
  });

  it("leaves comments, longer words, a placeholder and the catalog's data alone", () => {
    // Arrange
    const code = [
      "/** `--owner` and `dalbo slices`, in a comment. */",
      "  // safe(--note)",
      'const longer = "--owner-of"; const placeholder = /<withheld(: x)?>/u;',
    ].join("\n");

    // Act, Assert
    expect(spelled("commands/x.ts", code)).toEqual([]);
    expect(spelled("catalog/options.ts", 'word: "--owner"')).toEqual([]);
    expect(spelled("catalog/parsers.ts", "safe(parser)")).toEqual([]);
  });

  it("leaves git's own --reason alone where a start gives it to git, and nowhere else", () => {
    // Arrange
    const code = 'const made = ["worktree", "add", "--lock", "--reason", mark];';

    // Act, Assert
    expect(spelled("adapters/git/stepsFor.ts", code)).toEqual([]);
    expect(spelled("adapters/git/git.ts", code)).toEqual(["adapters/git/git.ts spells --reason"]);
  });
});

describe("a word of dalbo's that's git's too", () => {
  it("leaves git's own --format alone where a look at the branches gives it to git, and nowhere else", () => {
    // Arrange
    const code = 'const byName = "--format=%(refname:lstrip=2)";';

    // Act, Assert
    expect(spelled("adapters/git/branchesAt.ts", code)).toStrictEqual([]);
    expect(spelled("adapters/git/git.ts", code)).toStrictEqual([
      "adapters/git/git.ts spells --format",
    ]);
  });
});
