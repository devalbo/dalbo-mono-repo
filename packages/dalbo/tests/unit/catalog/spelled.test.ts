import { join } from "node:path";
import { filePathSchema, fileTextSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { OWN_FOLDERS } from "#src/workspace/shipped/ownFolders.ts";
import { CATALOG } from "#src/catalog/catalog.ts";
import { spelledIn, spelledUnder } from "./spelled.ts";

/** slice-016a, Done when 3: no word of the catalog's spelled in `src/` but in its data. */

const TOP = join(import.meta.dirname, "../../../../..");

/** What's spelled in `code`, were it the file at `path`. */
const spelled = (path: z.input<typeof filePathSchema>, code: z.input<typeof fileTextSchema>) =>
  spelledIn(CATALOG, filePathSchema.parse(path), fileTextSchema.parse(code));

describe("no word of the catalog's spelled in src/ (slice-016a, Done when 3)", () => {
  it.each(OWN_FOLDERS)("is spelled only in the catalog's data, in %s", (folder) => {
    // Act, Assert
    expect(spelledUnder(CATALOG, filePathSchema.parse(join(TOP, folder, "src")))).toStrictEqual([]);
  });

  it("finds an option, a dalbo command and a mark set by hand, each a line", () => {
    // Arrange
    const code = 'const s = `pnpm dalbo slice set x --owner y`;\nconst p = safe(flag("--x"));';

    // Act, Assert
    expect(spelled("commands/x.ts", code)).toStrictEqual([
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
    expect(spelled("commands/x.ts", code)).toStrictEqual([]);
    expect(spelled("catalog/options.ts", 'word: "--owner"')).toStrictEqual([]);
    expect(spelled("catalog/parsers.ts", "safe(parser)")).toStrictEqual([]);
  });
});

describe("a word of dalbo's that git has too (slice-066)", () => {
  it.each([
    ["--reason", "branches/stepsFor.ts", 'const made = ["worktree", "add", "--reason", mark];'],
    ["--format", "branches/branchesAt.ts", 'const byName = "--format=%(refname:lstrip=2)";'],
    ["--format", "history/steps.ts", 'const said = "--format=%H";'],
    ["--format", "depths.ts", 'const ever = ["log", "--format=%H"];'],
    ["--cached", "folder/workingFolder.ts", 'const kept = ["ls-files", "--cached"];'],
  ])(
    "leaves git's own %s alone in %s, which gives it to git, and nowhere else",
    (word, at, code) => {
      // Act
      const found = [at, "adapters/git/git.ts"].map((file) => spelled(file, code));

      // Assert
      expect(found).toStrictEqual([[], [`adapters/git/git.ts spells ${word}`]]);
    },
  );
});
