import { describe, expect, it } from "vitest";
import { FILE, KEEPING, MEMBER, renamedOn, TOP, USE } from "#tests/helpers/renaming.ts";

/** slice-064b, Designs 1 and 3: what a name may be, and what isn't ours to rename. */

const AT_TOP = [
  { title: "a function", text: "export function opened() {}\n" },
  { title: "a class", text: "export class opened {}\n" },
  { title: "an enum", text: "export enum opened {}\n" },
  { title: "a type", text: "export type opened = 1;\n" },
  { title: "one of a list taken apart", text: "export const [, opened] = [0, 1];\n" },
  {
    title: "one of an object in an object",
    text: "export const { a: { b: opened } } = { a: { b: 1 } };\n",
  },
];

describe("rename finds a name", () => {
  it.each(AT_TOP)("that's $title", async ({ text }) => {
    // Act
    const { after } = await renamedOn({ [FILE]: text }, TOP);

    // Assert
    expect(after[FILE]).toBe(text.replace("opened", "openedFor"));
  });
});

const AS_ONE = [
  {
    title: "keeps the key of what a name's taken from",
    asked: TOP,
    text: "export const { opened } = { opened: 1 };\n",
    after: "export const { opened: openedFor } = { opened: 1 };\n",
  },
  {
    title: "changes a key that's in quotes",
    asked: MEMBER,
    text: `${KEEPING}export const kept: Keeping = { "opened": 1, n: 1 };\n`,
    after: `${KEEPING.replace("opened", "openedFor")}export const kept: Keeping = { "openedFor": 1, n: 1 };\n`,
  },
];

describe("rename, where the key and the name are one", () => {
  it.each(AS_ONE)("$title", async ({ asked, text, after: expected }) => {
    // Act
    const { after } = await renamedOn({ [FILE]: text }, asked);

    // Assert
    expect(after[FILE]).toBe(expected);
  });
});

describe("rename won't", () => {
  it("give a name that's a word of the language's own", async () => {
    // Act
    const { answer } = await renamedOn(
      { [FILE]: "export const opened = 1;\n" },
      { ...TOP, to: "class" },
    );

    // Assert
    expect(answer).toHaveProperty("refused", "asked-wrongly");
    expect(answer).toHaveProperty("because", expect.stringContaining("class is a word"));
  });

  it("change a member that a package gave its name to", async () => {
    // Arrange
    const files = {
      "node_modules/given/package.json": JSON.stringify({ name: "given", types: "index.d.ts" }),
      "node_modules/given/index.d.ts": "export interface Given {\n  opened: number;\n}\n",
      [FILE]: 'import type { Given } from "given";\nexport interface Keeping extends Given {}\n',
    };

    // Act
    const { answer } = await renamedOn(files, MEMBER);

    // Assert
    expect(answer).toHaveProperty("refused", "asked-wrongly");
    expect(answer).toHaveProperty("because", expect.stringContaining("a package's name for it"));
  });

  it("begin on a file that isn't there", async () => {
    // Act
    const { answer } = await renamedOn({ [USE]: "export const other = 1;\n" }, TOP);

    // Assert
    expect(answer).toStrictEqual({ refused: "no-source", under: FILE });
  });
});

describe("rename, of a key of a schema", () => {
  it("won't lose it, till it's asked to", async () => {
    // Arrange
    const files = {
      [FILE]:
        'import { z } from "zod";\nexport const keeping = z.object({ opened: z.number() });\nexport type Keeping = z.infer<typeof keeping>;\n',
    };

    // Act
    const [first, asked] = await Promise.all([
      renamedOn(files, MEMBER),
      renamedOn(files, { ...MEMBER, withSchemaKeys: true }),
    ]);

    // Assert
    const places = [{ file: FILE, line: 2 }];
    expect(first.answer).toStrictEqual({ refused: "a-schemas-key", places });
    expect(asked.answer).toHaveProperty("schemaKeys", places);
    expect(asked.after[FILE]).toBe(files[FILE].replace("opened", "openedFor"));
  });
});
