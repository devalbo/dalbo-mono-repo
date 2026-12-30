import { describe, expect, it } from "vitest";
import { importsIn } from "#src/partRules/subjects/found.ts";
import { ownNamesSchema } from "#src/partRules/subjects/reached.ts";
import { lintOutputSchema } from "#src/reading/ruleOutput.ts";
import { pathsOf } from "#tests/helpers/fakePorts.ts";
import type { Count, Words } from "#tests/helpers/written.ts";

/** What comes of each thing that the lint's rule says, its words stood in (slice-049c, Design 4). */

const FILE = "packages/dalbo/src/sliks/a.ts";
const NAMES = ownNamesSchema.parse({ imports: { "#src/*.ts": "./src/*.ts" } }).imports;

const said = (message: Words, ...lines: readonly Count[]) => {
  const labels = lines.map((line) => ({ span: { line, column: 1 } }));
  const text = JSON.stringify({
    diagnostics: [{ message, code: "parts(what-it-uses)", filename: FILE, labels }],
    number_of_files: 1,
    number_of_rules: 2,
  });
  const printed = lintOutputSchema.parse(text);
  return importsIn(printed, pathsOf(FILE), NAMES);
};

describe("what the lint's rule says of a file", () => {
  it.each([
    ["used: #src/poll/a.ts", false],
    ["passed-on: #src/poll/a.ts", true],
  ])("is an import where it's %s", (message, isPassedOn) => {
    // Act
    const read = said(message, 3);

    // Assert
    expect(read).toStrictEqual({
      is: "read",
      found: [{ file: FILE, line: 3, uses: "packages/dalbo/src/poll/a.ts", isPassedOn }],
    });
  });

  it.each(["used: zod", "used: ../../tests/a.ts", "named: dalbo-store-json", "worked-out"])(
    "is nothing to be counted where it's %s",
    (message) => {
      // Act
      const read = said(message, 3);

      // Assert
      expect(read).toStrictEqual({ is: "read", found: [] });
    },
  );

  it("can't be believed where it's anything else", () => {
    // Act
    const read = said("uses: #src/poll/a.ts", 3);

    // Assert
    expect(read.is).toBe("not-read");
  });

  it("can't be believed where it doesn't say on which line", () => {
    // Act
    const read = said("used: #src/poll/a.ts");

    // Assert
    expect(read.is).toBe("not-read");
  });
});
