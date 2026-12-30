import { describe, expect, it } from "vitest";
import { FILE, IMPORT, KEEPING, MEMBER, renamedOn, TOP, USE } from "#tests/helpers/renaming.ts";

/** slice-064b, Design 3: where the new name is something else already, and where it only looks so. */

const OPENED = "export const opened = 1;\n";

const TAKEN = [
  {
    title: "a file that would have it",
    asked: TOP,
    files: {
      [FILE]: OPENED,
      [USE]:
        'import { opened } from "./keeping.ts";\nconst openedFor = 2;\nexport const both = opened + openedFor;\n',
    },
    file: USE,
  },
  {
    title: "a function inside one",
    asked: TOP,
    files: {
      [FILE]: OPENED,
      [USE]:
        'import { opened } from "./keeping.ts";\nexport const f = (openedFor: number) => opened + openedFor;\n',
    },
    file: USE,
  },
  {
    title: "the same type, for a member",
    asked: MEMBER,
    files: {
      [FILE]:
        "export interface Keeping {\n  readonly opened: number;\n  readonly openedFor: number;\n}\n",
    },
    file: FILE,
  },
  {
    title: "a type that extends it",
    asked: MEMBER,
    files: {
      [FILE]: KEEPING,
      [USE]: `${IMPORT}export interface More extends Keeping {\n  readonly openedFor: number;\n}\n`,
    },
    file: USE,
  },
  {
    title: "what it's put together with, where that's read",
    asked: MEMBER,
    files: {
      [FILE]: KEEPING,
      [USE]: `${IMPORT}export const f = (k: Keeping & { [K in "openedFor"]: number }) => k.openedFor;\n`,
    },
    file: USE,
  },
  {
    title: "an object that's given both",
    asked: MEMBER,
    files: {
      [FILE]: KEEPING,
      [USE]: `${IMPORT}type More = Keeping & { [K in "openedFor"]: number };\nexport const more: More = { opened: 1, n: 1, openedFor: 2 };\n`,
    },
    file: USE,
  },
  {
    title: "a file that takes it apart, with a value where there's none",
    asked: TOP,
    files: {
      [FILE]: OPENED,
      [USE]:
        'import { opened } from "./keeping.ts";\nexport const f = ({ openedFor = 2 }) => opened + openedFor;\n',
    },
    file: USE,
  },
  {
    title: "an index that gives two files whole",
    asked: TOP,
    files: {
      [FILE]: OPENED,
      "packages/a/src/other.ts": "export const openedFor = 2;\n",
      "packages/a/src/index.ts": 'export * from "./keeping.ts";\nexport * from "./other.ts";\n',
    },
    file: "packages/a/src/index.ts",
  },
];

describe("rename is refused, and nothing's changed", () => {
  it.each(TAKEN)("where the new name is taken in $title", async ({ asked, files, file }) => {
    // Act
    const { answer, after } = await renamedOn(files, asked);

    // Assert
    expect(answer).toMatchObject({ refused: "name-taken" });
    expect(answer).toHaveProperty("places.0.file", file);
    expect(after).toStrictEqual(files);
  });

  it.each([TOP, MEMBER])("where the file has no such name: $of", async (asked) => {
    // Act
    const { answer } = await renamedOn({ [FILE]: "export const other = 1;\n" }, asked);

    // Assert
    expect(answer).toStrictEqual({ refused: "no-such-name", file: FILE });
  });
});

const GOES = [
  {
    title: "a member of the new name on another type",
    asked: MEMBER,
    text: KEEPING,
    use: "export interface Other {\n  readonly openedFor: number;\n}\n",
  },
  {
    title: "a key of the new name, where the name's at a file's top",
    asked: TOP,
    text: OPENED,
    use: 'import { opened } from "./keeping.ts";\nexport const kept = { openedFor: opened };\n',
  },
  {
    title: "a read of a member of the new name",
    asked: TOP,
    text: OPENED,
    use: 'import { opened } from "./keeping.ts";\nconst has = { openedFor: 1 };\nexport const kept = has.openedFor + opened;\n',
  },
  {
    title: "the new name, where another file's is had by one of its own",
    asked: TOP,
    text: OPENED,
    use: 'import { opened } from "./keeping.ts";\nimport { openedFor as other } from "./other.ts";\nexport const kept = opened + other;\n',
  },
  {
    title: "a member of the new name that's taken apart into a name of its own",
    asked: TOP,
    text: OPENED,
    use: 'import { opened } from "./keeping.ts";\nconst { openedFor: other } = { openedFor: 1 };\nexport const kept = opened + other;\n',
  },
  {
    title: "an index that gives it whole, and nothing of the new name",
    asked: TOP,
    text: OPENED,
    use: 'export * from "./keeping.ts";\n',
  },
  {
    title: "a key of the new name in an object of no type",
    asked: MEMBER,
    text: KEEPING,
    use: "export const other = { openedFor: 1 };\n",
  },
];

describe("rename lets go on", () => {
  it.each(GOES)("$title", async ({ asked, text, use }) => {
    // Arrange
    const other = { "packages/a/src/other.ts": "export const openedFor = 2;\n" };

    // Act
    const { answer } = await renamedOn({ [FILE]: text, [USE]: use, ...other }, asked);

    // Assert
    expect(answer).not.toHaveProperty("refused");
  });
});
