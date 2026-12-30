import { repoPathSchema } from "dalbo-limits";
import { describe, expect, it } from "vitest";
import { renameAskedSchema, renamedReportSchema } from "#src/moving.contract.ts";
import type { Files, Source } from "#tests/helpers/onFiles.ts";
import { movedOn } from "#tests/helpers/onMoving.ts";

/** slice-064b, Designs 2 and 3: what `rename` leaves for somebody to look at, and what it won't do. */

const FILE = "packages/a/src/keeping.ts";
const USE = "packages/a/src/use.ts";
const KEEPING =
  "export interface Keeping {\n  readonly opened: number;\n  readonly n: number;\n}\n";
const MAYBE = "export interface Keeping {\n  readonly opened?: number;\n  readonly n: number;\n}\n";
const IMPORT = 'import type { Keeping } from "./keeping.ts";\n';

interface Asked {
  readonly of: Source | null;
  readonly name: Source;
  readonly to: Source;
  readonly withSchemaKeys: boolean;
}
const MEMBER: Asked = { of: "Keeping", name: "opened", to: "openedFor", withSchemaKeys: false };
const TOP: Asked = { ...MEMBER, of: null };

const renamedOn = (files: Files, asked: Asked) =>
  movedOn(files, renameAskedSchema.parse({ codemod: "rename", file: FILE, ...asked }));

describe("rename, what's left for somebody to look at", () => {
  it.each([
    { title: "a Pick", use: 'export type Left = Pick<Keeping, "opened">;\n', in: "string" },
    { title: "an Omit", use: 'export type Left = Omit<Keeping, "opened">;\n', in: "string" },
    {
      title: "an Exclude",
      use: 'export type Left = Exclude<keyof Keeping, "opened">;\n',
      in: "string",
    },
    {
      title: "an in",
      use: 'export const left = (k: Keeping) => "opened" in k;\n',
      in: "string",
    },
    {
      title: "a comment",
      use: "// it was opened then\nexport type Left = Keeping;\n",
      in: "comment",
    },
  ])("names $title, and leaves it", async ({ use, in: where }) => {
    // Act
    const { answer, after } = await renamedOn({ [FILE]: KEEPING, [USE]: IMPORT + use }, MEMBER);

    // Assert
    expect(renamedReportSchema.parse(answer).mentions).toStrictEqual([
      { file: USE, line: 2, in: where },
    ]);
    expect(after[USE]).toBe(IMPORT + use);
  });

  it("names it in a page, by its line", async () => {
    // Act
    const { answer } = await renamedOn(
      { [FILE]: KEEPING, "README.md": "# A\n\nIt's `opened` first, and reopened after.\n" },
      MEMBER,
    );

    // Assert
    expect(renamedReportSchema.parse(answer).mentions).toStrictEqual([
      { file: "README.md", line: 3, in: "text" },
    ]);
  });

  it.each([
    {
      title: "names a key given on through a variable, where the member's optional",
      type: MAYBE,
      keys: 1,
    },
    { title: "names none where it isn't, since that doesn't compile", type: KEEPING, keys: 0 },
  ])("$title", async ({ type, keys }) => {
    // Arrange
    const use = `${IMPORT}const given = { opened: 1, n: 1 };\nexport const kept: Keeping = given;\n`;

    // Act
    const { answer } = await renamedOn({ [FILE]: type, [USE]: use }, MEMBER);

    // Assert
    const { mentions } = renamedReportSchema.parse(answer);
    expect(mentions.filter((each) => each.in === "key")).toHaveLength(keys);
  });
});

const TAKEN = [
  {
    title: "a file that would have it",
    asked: TOP,
    files: {
      [FILE]: "export const opened = 1;\n",
      [USE]:
        'import { opened } from "./keeping.ts";\nconst openedFor = 2;\nexport const both = opened + openedFor;\n',
    },
    file: USE,
  },
  {
    title: "a function inside one",
    asked: TOP,
    files: {
      [FILE]: "export const opened = 1;\n",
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
      [FILE]: "export const opened = 1;\n",
      [USE]:
        'import { opened } from "./keeping.ts";\nexport const f = ({ openedFor = 2 }) => opened + openedFor;\n',
    },
    file: USE,
  },
  {
    title: "an index that gives two files whole",
    asked: TOP,
    files: {
      [FILE]: "export const opened = 1;\n",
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

describe("rename finds a name", () => {
  it.each([
    { title: "a function", text: "export function opened() {}\n" },
    { title: "a class", text: "export class opened {}\n" },
    { title: "an enum", text: "export enum opened {}\n" },
    { title: "a type", text: "export type opened = 1;\n" },
    { title: "one of a list taken apart", text: "export const [, opened] = [0, 1];\n" },
    {
      title: "one of an object in an object",
      text: "export const { a: { b: opened } } = { a: { b: 1 } };\n",
    },
  ])("that's $title", async ({ text }) => {
    // Act
    const { after } = await renamedOn({ [FILE]: text }, TOP);

    // Assert
    expect(after[FILE]).toBe(text.replace("opened", "openedFor"));
  });
});

describe("rename, where the key and the name are one", () => {
  it.each([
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
  ])("$title", async ({ asked, text, after: expected }) => {
    // Act
    const { after } = await renamedOn({ [FILE]: text }, asked);

    // Assert
    expect(after[FILE]).toBe(expected);
  });
});

describe("rename lets go on", () => {
  it.each([
    {
      title: "a member of the new name on another type",
      asked: MEMBER,
      use: "export interface Other {\n  readonly openedFor: number;\n}\n",
    },
    {
      title: "a key of the new name, where the name's at a file's top",
      asked: TOP,
      use: 'import { opened } from "./keeping.ts";\nexport const kept = { openedFor: opened };\n',
    },
    {
      title: "a read of a member of the new name",
      asked: TOP,
      use: 'import { opened } from "./keeping.ts";\nconst has = { openedFor: 1 };\nexport const kept = has.openedFor + opened;\n',
    },
    {
      title: "the new name, where another file's is had by one of its own",
      asked: TOP,
      use: 'import { opened } from "./keeping.ts";\nimport { openedFor as other } from "./other.ts";\nexport const kept = opened + other;\n',
    },
    {
      title: "a member of the new name that's taken apart into a name of its own",
      asked: TOP,
      use: 'import { opened } from "./keeping.ts";\nconst { openedFor: other } = { openedFor: 1 };\nexport const kept = opened + other;\n',
    },
    {
      title: "an index that gives it whole, and nothing of the new name",
      asked: TOP,
      use: 'export * from "./keeping.ts";\n',
    },
    {
      title: "a key of the new name in an object of no type",
      asked: MEMBER,
      use: "export const other = { openedFor: 1 };\n",
    },
  ])("$title", async ({ asked, use }) => {
    // Arrange
    const text = asked === TOP ? "export const opened = 1;\n" : KEEPING;

    // Act
    const other = { "packages/a/src/other.ts": "export const openedFor = 2;\n" };
    const { answer } = await renamedOn({ [FILE]: text, [USE]: use, ...other }, asked);

    // Assert
    expect(answer).not.toHaveProperty("refused");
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
    expect(answer).toMatchObject({
      refused: "asked-wrongly",
      because: expect.stringContaining("class"),
    });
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
    expect(answer).toMatchObject({
      refused: "asked-wrongly",
      because: expect.stringContaining("a package's name for it"),
    });
  });

  it("begin on a file that isn't there", async () => {
    // Act
    const { answer } = await renamedOn({ [USE]: "export const other = 1;\n" }, TOP);

    // Assert
    expect(answer).toStrictEqual({ refused: "no-source", under: FILE });
  });

  it("lose a key of a schema, till it's asked to", async () => {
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

describe("a file that git has and the disk doesn't", () => {
  it("says nothing, and stops nothing", async () => {
    // Arrange
    const asked = renameAskedSchema.parse({ codemod: "rename", file: FILE, ...MEMBER });

    // Act
    const { answer } = await movedOn({ [FILE]: KEEPING }, asked, {
      gone: [repoPathSchema.parse("docs/gone.md")],
    });

    // Assert
    expect(renamedReportSchema.parse(answer).mentions).toStrictEqual([]);
  });
});
