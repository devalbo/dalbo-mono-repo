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
