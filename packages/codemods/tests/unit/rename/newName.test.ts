import { describe, expect, it } from "vitest";
import { FILE, KEEPING, MEMBER, renamedOn, TOP, USE } from "#tests/helpers/renaming.ts";

/** slice-064b, Design 3: what a name can be given for its new one, where a fault was caught by no test. */

const OPENED = "export const opened = 1;\n";
const IMPORT = 'import { opened } from "./keeping.ts";\n';

describe("a new name that a file has from the language", () => {
  it.each([
    { title: "its member is read", use: "console.log(opened);\n" },
    { title: "it's a key's value", use: "export const kept = { console: console, opened };\n" },
  ])("is taken, where $title", async ({ use }) => {
    // Arrange
    const files = { [FILE]: OPENED, [USE]: `${IMPORT}${use}` };

    // Act
    const { answer, after } = await renamedOn(files, { ...TOP, to: "console" });

    // Assert
    expect(answer).toStrictEqual({ refused: "name-taken", places: [{ file: USE, line: 2 }] });
    expect(after).toStrictEqual(files);
  });
});

describe("a word of the language's own", () => {
  it.each(["break", "yield", "await"])("is no name at a file's top: %s", async (to) => {
    // Act
    const { answer } = await renamedOn({ [FILE]: OPENED }, { ...TOP, to });

    // Assert
    expect(answer).toHaveProperty("because", expect.stringContaining(`${to} is a word`));
  });

  it("is one for a member", async () => {
    // Act
    const { after } = await renamedOn({ [FILE]: KEEPING }, { ...MEMBER, to: "class" });

    // Assert
    expect(after[FILE]).toContain("readonly class: number;");
  });

  it("is one at a file's top, where it's a word in some places only", async () => {
    // Act
    const { after } = await renamedOn({ [FILE]: OPENED }, { ...TOP, to: "type" });

    // Assert
    expect(after[FILE]).toBe("export const type = 1;\n");
  });
});

describe("a name at a file's top", () => {
  it("is renamed, where an index gives the new one whole, and not this", async () => {
    // Arrange
    const files = {
      [FILE]: OPENED,
      "packages/a/src/other.ts": "export const openedFor = 2;\n",
      "packages/a/src/index.ts": 'export * from "./other.ts";\n',
    };

    // Act
    const { after } = await renamedOn(files, TOP);

    // Assert
    expect(after[FILE]).toBe("export const openedFor = 1;\n");
  });

  it("is renamed with no word of schemas' keys, where it's a schema that an object has", async () => {
    // Arrange
    const files = {
      [FILE]: 'import { z } from "zod";\nexport const opened = z.string();\n',
      [USE]: `${IMPORT}export const kept = { opened };\n`,
    };

    // Act
    const { answer, after } = await renamedOn(files, TOP);

    // Assert
    expect(answer).toHaveProperty("schemaKeys", []);
    expect(after[USE]).toContain("{ opened: openedFor }");
  });
});

describe("what a rename names for somebody to read", () => {
  it("is a line once for each kind, however often the old name's there", async () => {
    // Arrange
    const files = {
      [FILE]: OPENED,
      [USE]:
        '/** Is opened, and opened again. */\nexport const all = ["opened", "opened"]; // opened\n',
    };

    // Act
    const { answer } = await renamedOn(files, TOP);

    // Assert
    expect(answer).toHaveProperty("mentions", [
      { file: USE, line: 2, in: "string" },
      { file: USE, line: 1, in: "comment" },
      { file: USE, line: 2, in: "comment" },
    ]);
  });
});
