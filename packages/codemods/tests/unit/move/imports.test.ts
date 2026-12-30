import { repoPathSchema } from "dalbo-limits";
import { describe, expect, it } from "vitest";
import { moveAskedSchema } from "#src/moving.contract.ts";
import { BY_ENTRY } from "#tests/helpers/entryCases.ts";
import type { MoveCase } from "#tests/helpers/moveCases.ts";
import type { Files, Source } from "#tests/helpers/onFiles.ts";
import { movedOn } from "#tests/helpers/onMoving.ts";

/** slice-064b, Designs 1, 4 and 6: imports that are written some other way than most, and files that aren't where most are. */

const FROM = "packages/a/src/one.ts";
const TO = "packages/c/src/one.ts";
const USE = "packages/a/src/use.ts";
const ONE = "export const one = 1;\n";
const OUT: MoveCase["moves"] = [{ from: FROM, to: TO }];
const INDEX = "packages/a/src/index.ts";
const GIVEN = 'export { one } from "./one.ts";\n';
const taking = (from: Source): Source =>
  `import { one } from "${from}";\nexport const use = one;\n`;

const askedOf = (moves: MoveCase["moves"]) => moveAskedSchema.parse({ codemod: "move", moves });

const TAKES = [
  {
    title: "an import of a file that's in no package, by the way there",
    moves: [{ from: USE, to: "packages/a/src/deep/use.ts" }],
    files: { "shared.ts": ONE, [USE]: taking("../../../shared.ts") },
    at: "packages/a/src/deep/use.ts",
    text: taking("../../../../shared.ts"),
  },
  {
    title: "a file out of a folder that goes somewhere else",
    moves: [
      { from: "packages/a/src/old", to: "packages/a/src/new" },
      { from: "packages/a/src/old/one.ts", to: "packages/a/src/apart/one.ts" },
    ],
    files: {
      "packages/a/src/old/one.ts": ONE,
      "packages/a/src/old/use.ts": taking("./one.ts"),
    },
    at: "packages/a/src/new/use.ts",
    text: taking("#src/apart/one.ts"),
  },
  {
    title: "a file with one of Node's own modules, which stays as it is",
    moves: OUT,
    files: { [FROM]: 'import { join } from "node:path";\nexport const one = join("a", "b");\n' },
    at: TO,
    text: 'import { join } from "node:path";\nexport const one = join("a", "b");\n',
  },
  {
    title: "a file whose names two others gave, each now from where it is",
    moves: [{ from: "packages/b/src/use.ts", to: "packages/a/src/use.ts" }],
    files: {
      [FROM]: ONE,
      "packages/a/src/deep/two.ts": "export const two = 2;\n",
      [INDEX]: `${GIVEN}export { two } from "./deep/two.ts";\n`,
      "packages/b/src/use.ts":
        'import { one, two as second } from "a";\nexport const use = one + second;\n',
    },
    at: USE,
    text: 'import { one } from "./one.ts";\nimport { two as second } from "#src/deep/two.ts";\nexport const use = one + second;\n',
  },
  {
    title: "a file that takes a whole package, from its index once it's in it",
    moves: [{ from: "packages/b/src/use.ts", to: "packages/a/src/use.ts" }],
    files: {
      [FROM]: ONE,
      [INDEX]: GIVEN,
      "packages/b/src/use.ts": 'import * as all from "a";\nexport const use = all.one;\n',
    },
    at: USE,
    text: 'import * as all from "./index.ts";\nexport const use = all.one;\n',
  },
];

describe("move takes", () => {
  it.each([...TAKES, ...BY_ENTRY])("$title", async ({ moves, files, at, text }) => {
    // Act
    const { after } = await movedOn(files, askedOf(moves));

    // Assert
    expect(after[at]).toBe(text);
  });
});

const C_INDEX = "packages/c/src/index.ts";
const WONT = [
  {
    title: "the entry gives that name already, as another's",
    moves: OUT,
    files: { [FROM]: ONE, [USE]: taking("./one.ts"), [C_INDEX]: "export const one = 9;\n" },
    refused: { refused: "name-taken", places: [{ file: FROM, line: 1 }] },
  },
  {
    title: "two that go have one name, and the entry would give both",
    moves: [...OUT, { from: "packages/a/src/two.ts", to: "packages/c/src/two.ts" }],
    files: {
      [FROM]: ONE,
      "packages/a/src/two.ts": "\nexport const one = 2;\n",
      [USE]: taking("./one.ts"),
      "packages/a/src/more.ts": taking("./two.ts"),
    },
    refused: {
      refused: "name-taken",
      places: [
        { file: "packages/a/src/two.ts", line: 2 },
        { file: FROM, line: 1 },
      ],
    },
  },
  {
    title: "its default is taken by a name",
    moves: OUT,
    files: {
      [FROM]: "const one = 1;\nexport default one;\n",
      [USE]: taking("./one.ts").replace("{ one }", "{ default as one }"),
    },
    refused: { refused: "cant-be-given", places: [{ file: USE, line: 1, why: "by-default" }] },
  },
  {
    title: "it takes the whole package that it would leave",
    moves: [{ from: "packages/a/tests/use.ts", to: "packages/b/src/use.ts" }],
    files: {
      [FROM]: ONE,
      [INDEX]: GIVEN,
      "packages/a/tests/use.ts": 'import * as all from "a";\nexport const use = all.one;\n',
    },
    refused: {
      refused: "reaches-back",
      imports: [{ file: "packages/a/tests/use.ts", line: 1, reaches: INDEX }],
    },
  },
  {
    title: "a file there can't be read",
    moves: OUT,
    files: { [FROM]: ONE, [USE]: "export const = ;\n" },
    refused: { refused: "unreadable", files: [USE] },
  },
];

describe("move won't, and changes nothing, where", () => {
  it.each(WONT)("$title", async ({ moves, files, refused }) => {
    // Act
    const { answer, after } = await movedOn(files, askedOf(moves));

    // Assert
    expect(answer).toStrictEqual(refused);
    expect(after).toStrictEqual(files);
  });
});

describe("move is told what to type instead", () => {
  it.each([
    { title: "only a letter's case is new", to: "packages/a/src/One.ts", says: "use git mv" },
    {
      title: "a file is sent to a folder",
      to: "packages/a/src/deep",
      says: "as packages/a/src/deep/one.ts",
    },
  ])("where $title", async ({ to, says }) => {
    // Arrange
    const files = { [FROM]: ONE, "packages/a/src/deep/two.ts": "export const two = 2;\n" };

    // Act
    const { answer, after } = await movedOn(files, askedOf([{ from: FROM, to }]));

    // Assert
    expect(answer).toHaveProperty("refused", "asked-wrongly");
    expect(answer).toHaveProperty("because", expect.stringContaining(says));
    expect(after).toHaveProperty([FROM], ONE);
  });
});

describe("a folder that half went before", () => {
  it("has git asked of what's gone from it too, and is refused", async () => {
    // Arrange
    const gone = repoPathSchema.parse("packages/a/src/old/two.ts");
    const files: Files = { "packages/a/src/old/one.ts": ONE };
    const moves = [{ from: "packages/a/src/old", to: "packages/a/src/new" }];

    // Act
    const { answer, after } = await movedOn(files, askedOf(moves), {
      gone: [gone],
      notCommitted: [gone],
    });

    // Assert
    expect(answer).toStrictEqual({ refused: "not-committed", files: [gone] });
    expect(after).toStrictEqual(files);
  });
});

describe("a folder with more in it than code", () => {
  it("goes with all of it, and says nothing of a file that isn't code", async () => {
    // Arrange
    const files = { "packages/a/src/old/one.ts": ONE, "packages/a/src/old/kept.json": "{}" };
    const moves = [{ from: "packages/a/src/old", to: "packages/a/src/new" }];

    // Act
    const { answer } = await movedOn(files, askedOf(moves));

    // Assert
    expect(answer).toMatchObject({
      moved: [
        { from: "packages/a/src/old/kept.json", to: "packages/a/src/new/kept.json" },
        { from: "packages/a/src/old/one.ts", to: "packages/a/src/new/one.ts" },
      ],
      mentions: [],
    });
  });
});

describe("a file that's at the root, in no package", () => {
  it("is said where it's named, and where a rule covers its new place, and nowhere else", async () => {
    // Arrange
    const files = {
      "shared.ts": ONE,
      "oxlint.config.ts": 'export default [\n  "packages/a/**",\n];\n',
      "README.md": "# Ours\n\nWhat's shared is in `shared.ts`.\n",
    };
    const to = "packages/a/src/shared.ts";

    // Act
    const { answer } = await movedOn(files, askedOf([{ from: "shared.ts", to }]));

    // Assert
    expect(answer).toMatchObject({
      rules: [
        {
          file: "oxlint.config.ts",
          line: 2,
          covers: "packages/a/**",
          only: "the-new-place",
          moved: to,
        },
      ],
      mentions: [{ file: "README.md", line: 3, in: "text" }],
    });
  });
});
