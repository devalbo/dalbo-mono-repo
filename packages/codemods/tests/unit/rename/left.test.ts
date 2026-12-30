import { repoPathSchema } from "dalbo-limits";
import { describe, expect, it } from "vitest";
import { renamedReportSchema } from "#src/moving.contract.ts";
import { FILE, IMPORT, KEEPING, MEMBER, renamedOn, USE } from "#tests/helpers/renaming.ts";

/** slice-064b, Design 2: what `rename` leaves for somebody to look at. */

const MAYBE = "export interface Keeping {\n  readonly opened?: number;\n  readonly n: number;\n}\n";

const NAMED = [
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
];

const KEYS = [
  {
    title: "names a key given on through a variable, where the member's optional",
    type: MAYBE,
    keys: 1,
  },
  { title: "names none where it isn't, since that doesn't compile", type: KEEPING, keys: 0 },
];

describe("rename, what's left for somebody to look at", () => {
  it.each(NAMED)("names $title, and leaves it", async ({ use, in: where }) => {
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

  it.each(KEYS)("$title", async ({ type, keys }) => {
    // Arrange
    const use = `${IMPORT}const given = { opened: 1, n: 1 };\nexport const kept: Keeping = given;\n`;

    // Act
    const { answer } = await renamedOn({ [FILE]: type, [USE]: use }, MEMBER);

    // Assert
    const { mentions } = renamedReportSchema.parse(answer);
    expect(mentions.filter((each) => each.in === "key")).toHaveLength(keys);
  });
});

describe("a file that git has and the disk doesn't", () => {
  it("says nothing, and stops nothing", async () => {
    // Act
    const { answer } = await renamedOn({ [FILE]: KEEPING }, MEMBER, {
      gone: [repoPathSchema.parse("docs/gone.md")],
    });

    // Assert
    expect(renamedReportSchema.parse(answer).mentions).toStrictEqual([]);
  });
});
