import { describe, expect, it } from "vitest";
import type { Saving } from "#src/codemod.contract.ts";
import { moveAskedSchema, movedReportSchema } from "#src/moving.contract.ts";
import type { MoveCase } from "#tests/helpers/moveCases.ts";
import type { Files, Source } from "#tests/helpers/onFiles.ts";
import { movedOn } from "#tests/helpers/onMoving.ts";

/** slice-064b, Designs 5 and 8 to 10: what `move` says it did, and what it leaves for somebody to read. */

const FROM = "packages/a/src/one.ts";
const TO = "packages/c/src/one.ts";
const ONE = "export const one = 1;\n";
const INSIDE: MoveCase["moves"] = [{ from: FROM, to: "packages/a/src/deep/one.ts" }];
const OUT: MoveCase["moves"] = [{ from: FROM, to: TO }];

const saidOf = async (files: Files, moves: MoveCase["moves"], saving: Saving) => {
  const asked = moveAskedSchema.parse({ codemod: "move", moves });
  const { answer } = await movedOn(files, asked, { saving });
  return movedReportSchema.parse(answer);
};

describe("move, what it says of the package things go to", () => {
  it("names each name its entry gives, and marks one that tests alone use", async () => {
    // Arrange
    const files = {
      [FROM]: "export const one = 1;\nexport const two = 2;\nexport const own = 3;\n",
      "packages/a/src/use.ts": 'import { one } from "./one.ts";\nexport const use = one;\n',
      "packages/a/tests/two.test.ts":
        'import { two } from "#src/one.ts";\nexport const tried = two;\n',
      "packages/c/src/index.ts": "export const other = 0;\n",
    };

    // Act
    const { packages } = await saidOf(files, OUT, "only-says");

    // Assert
    const into = packages.find((one) => one.package === "packages/c");
    expect(into?.gives).toStrictEqual([
      { name: "one", usedBy: "code" },
      { name: "two", usedBy: "tests" },
    ]);
  });

  it("says whoever imports it depends on that package now", async () => {
    // Arrange
    const files = {
      [FROM]: ONE,
      "packages/a/src/use.ts": 'import { one } from "./one.ts";\nexport const use = one;\n',
      "packages/c/src/index.ts": "export const other = 0;\n",
    };

    // Act
    const { packages } = await saidOf(files, OUT, "only-says");

    // Assert
    const left = packages.find((one) => one.package === "packages/a");
    expect(left?.dependsOn).toStrictEqual([{ name: "c", in: "dependencies", ours: true }]);
  });
});

describe("move, the approved lists", () => {
  it("gives a file's row its new path, at the same count, and leaves the rest", async () => {
    // Arrange
    const list = JSON.stringify({
      note: "as ours are",
      approvedBy: [],
      rows: [
        { file: FROM, most: 3 },
        { file: "packages/a/src/other.ts", most: 2 },
      ],
    });

    // Act
    const { rows } = await saidOf(
      { [FROM]: ONE, "naked-types.approved.json": list },
      INSIDE,
      "only-says",
    );

    // Assert
    expect(rows).toStrictEqual([
      {
        list: "naked-types.approved.json",
        file: FROM,
        to: "packages/a/src/deep/one.ts",
        most: 3,
      },
    ]);
  });
});

describe("move, the rules that go by a folder", () => {
  it.each([
    { covers: "packages/a/src/**", only: "the-old-place" },
    { covers: "packages/c/src", only: "the-new-place" },
  ])("says that $covers covers $only alone", async ({ covers, only }) => {
    // Arrange
    const files = {
      [FROM]: ONE,
      "oxlint.config.ts": `export const files = [\n  "${covers}",\n];\n`,
    };

    // Act
    const { rules } = await saidOf(files, OUT, "only-says");

    // Assert
    expect(rules).toStrictEqual([{ file: "oxlint.config.ts", line: 2, covers, only, moved: TO }]);
  });
});

describe("move, a rule in the source of limits", () => {
  it("is read, from the root and from the file's package", async () => {
    // Arrange
    const table = "packages/limits/src/held.ts";
    const files = {
      [FROM]: ONE,
      [table]: 'export const held = ["packages/a/src"];\nexport const parts = ["src/one.ts/"];\n',
    };

    // Act
    const { rules } = await saidOf(files, INSIDE, "only-says");

    // Assert
    expect(rules).toStrictEqual([
      {
        file: table,
        line: 2,
        covers: "src/one.ts/",
        only: "the-old-place",
        moved: "packages/a/src/deep/one.ts",
      },
    ]);
  });
});

describe("move, a rule that covers both places", () => {
  it("isn't said", async () => {
    // Arrange
    const files = {
      [FROM]: ONE,
      "oxlint.config.ts": 'export const files = ["packages/a/src/**"];\n',
    };

    // Act
    const { rules } = await saidOf(files, INSIDE, "only-says");

    // Assert
    expect(rules).toStrictEqual([]);
  });
});

const LEFT = [
  {
    title: "a line that works a path out from where the file is",
    files: { [FROM]: 'export const one = new URL("../..", import.meta.url);\n' },
    mention: { file: FROM, line: 1, in: "by-place" },
  },
  {
    title: "the old path in a string",
    files: { [FROM]: ONE, "packages/a/src/say.ts": `export const say = "${FROM}";\n` },
    mention: { file: "packages/a/src/say.ts", line: 1, in: "string" },
  },
  {
    title: "the old path in a comment",
    files: { [FROM]: ONE, "packages/a/src/say.ts": `// see ${FROM}\nexport const say = 1;\n` },
    mention: { file: "packages/a/src/say.ts", line: 1, in: "comment" },
  },
  {
    title: "the old path in a page",
    files: { [FROM]: ONE, "README.md": `# A\n\nIt's in \`${FROM}\`.\n` },
    mention: { file: "README.md", line: 3, in: "text" },
  },
];

const INDEXED: readonly { readonly saving: Saving; readonly file: Source }[] = [
  { saving: "only-says", file: "packages/b/src/whole.ts" },
  { saving: "writes", file: "packages/a/src/whole.ts" },
];

describe("move, what's left for somebody to look at", () => {
  it.each(LEFT)("names $title", async ({ files, mention }) => {
    // Act
    const { mentions } = await saidOf(files, INSIDE, "only-says");

    // Assert
    expect(mentions).toStrictEqual([mention]);
  });

  it("says nothing of the archive's pages", async () => {
    // Act
    const { mentions } = await saidOf(
      { [FROM]: ONE, "archive/README.md": `${FROM}\n` },
      INSIDE,
      "only-says",
    );

    // Assert
    expect(mentions).toStrictEqual([]);
  });

  it.each(INDEXED)(
    "names an import of its own package's index, taken whole: $saving",
    async ({ saving, file }) => {
      // Arrange
      const files = {
        "packages/a/src/given.ts": "export const given = 0;\n",
        "packages/a/src/index.ts": 'export { given } from "./given.ts";\n',
        "packages/b/src/whole.ts": 'import * as all from "a";\nexport const whole = all.given;\n',
      };
      const moves = [{ from: "packages/b/src/whole.ts", to: "packages/a/src/whole.ts" }];

      // Act
      const { mentions } = await saidOf(files, moves, saving);

      // Assert
      expect(mentions).toStrictEqual([{ file, line: 1, in: "own-index" }]);
    },
  );
});
