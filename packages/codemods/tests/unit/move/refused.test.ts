import { repoPathSchema } from "dalbo-limits";
import { describe, expect, it } from "vitest";
import {
  anotherRunningSchema,
  type MovingAsked,
  moveAskedSchema,
  renameAskedSchema,
} from "#src/moving.contract.ts";
import type { MoveCase } from "#tests/helpers/moveCases.ts";
import type { Files } from "#tests/helpers/onFiles.ts";
import { movedOn, movingWorkspace } from "#tests/helpers/onMoving.ts";

/** slice-064b: what `move` won't do, with everything that's in the way said at once and nothing changed. */

const FROM = "packages/a/src/one.ts";
const TO = "packages/c/src/one.ts";
const ONE = "export const one = 1;\n";
const OUT: MoveCase["moves"] = [{ from: FROM, to: TO }];
const askedOf = (moves: MoveCase["moves"]): MovingAsked =>
  moveAskedSchema.parse({ codemod: "move", moves });
const inOrder = (files: Files) =>
  Object.entries(files).toSorted(([one], [two]) => one.localeCompare(two));

const REFUSED = [
  {
    title: "what it imports stays behind, every one of them named",
    moves: OUT,
    files: {
      [FROM]:
        'import { base } from "./base.ts";\nimport { more } from "#src/more.ts";\nexport const one = base + more;\n',
      "packages/a/src/base.ts": "export const base = 0;\n",
      "packages/a/src/more.ts": "export const more = 0;\n",
    },
    refused: {
      refused: "reaches-back",
      imports: [
        { file: FROM, line: 1, reaches: "packages/a/src/base.ts" },
        { file: FROM, line: 2, reaches: "packages/a/src/more.ts" },
      ],
    },
  },
  {
    title: "two would go to one place",
    moves: [
      { from: FROM, to: "packages/a/src/both.ts" },
      { from: "packages/a/src/two.ts", to: "packages/a/src/both.ts" },
    ],
    files: { [FROM]: ONE, "packages/a/src/two.ts": "export const two = 2;\n" },
    refused: { refused: "already-there", files: [{ file: "packages/a/src/both.ts" }] },
  },
  {
    title: "it goes to no package",
    moves: [{ from: FROM, to: "packages/none/src/one.ts" }],
    files: { [FROM]: ONE },
    refused: { refused: "no-such-package", to: "packages/none/src/one.ts" },
  },
  {
    title: "it's taken whole, and as the program runs, by who stays behind",
    moves: OUT,
    files: {
      [FROM]: ONE,
      "packages/a/src/whole.ts":
        'import * as all from "./one.ts";\nexport const whole = all.one;\n',
      "packages/a/src/later.ts": 'export const later = () => import("./one.ts");\n',
    },
    refused: {
      refused: "cant-be-given",
      places: [
        { file: "packages/a/src/later.ts", line: 1, why: "taken-whole" },
        { file: "packages/a/src/whole.ts", line: 1, why: "taken-whole" },
      ],
    },
  },
  {
    title: "it's imported for its effect alone",
    moves: OUT,
    files: { [FROM]: ONE, "packages/a/src/effect.ts": 'import "./one.ts";\n' },
    refused: {
      refused: "cant-be-given",
      places: [{ file: "packages/a/src/effect.ts", line: 1, why: "for-its-effect" }],
    },
  },
  {
    title: "it's taken by default",
    moves: OUT,
    files: {
      [FROM]: "const one = 1;\nexport default one;\n",
      "packages/a/src/given.ts": 'import one from "./one.ts";\nexport const given = one;\n',
    },
    refused: {
      refused: "cant-be-given",
      places: [{ file: "packages/a/src/given.ts", line: 1, why: "by-default" }],
    },
  },
  {
    title: "it goes to a tests folder that nothing outside may import from",
    moves: [{ from: FROM, to: "packages/c/tests/one.ts" }],
    files: {
      [FROM]: ONE,
      "packages/a/src/use.ts": 'import { one } from "./one.ts";\nexport const use = one;\n',
    },
    refused: {
      refused: "cant-be-given",
      places: [{ file: "packages/a/src/use.ts", line: 1, why: "in-tests-or-bin" }],
    },
  },
  {
    title: "its package's exports name it",
    moves: [{ from: "packages/a/src/index.ts", to: "packages/c/src/fromA.ts" }],
    files: { "packages/a/src/index.ts": ONE },
    refused: { refused: "is-an-entry", files: ["packages/a/src/index.ts"] },
  },
];

describe("move is refused where", () => {
  it.each(REFUSED)("$title", async ({ moves, files, refused }) => {
    // Act
    const { answer, after, formatted } = await movedOn(files, askedOf(moves));

    // Assert
    expect(answer).toMatchObject(refused);
    expect(inOrder(after)).toStrictEqual(inOrder(files));
    expect(formatted).toStrictEqual([]);
  });
});

describe("move, to where a file is already", () => {
  it.each([
    { how: "one that git keeps", unkept: [], inGit: true },
    { how: "one that a stopped run may have left", unkept: [TO], inGit: false },
  ])("is refused, and says it's $how", async ({ unkept, inGit }) => {
    // Arrange
    const files = { [FROM]: ONE, [TO]: "export const there = 0;\n" };
    const how = { unkept: unkept.map((file) => repoPathSchema.parse(file)) };

    // Act
    const { answer, after } = await movedOn(files, askedOf(OUT), how);

    // Assert
    expect(answer).toStrictEqual({ refused: "already-there", files: [{ file: TO, inGit }] });
    expect(inOrder(after)).toStrictEqual(inOrder(files));
  });
});

describe("move, run again once it's done", () => {
  it("is refused, since there's nothing there to move, and changes nothing", async () => {
    // Arrange
    const { run } = await movingWorkspace({ [FROM]: ONE });
    const first = await run(askedOf(OUT));

    // Act
    const { answer, after } = await run(askedOf(OUT));

    // Assert
    expect(answer).toHaveProperty("refused");
    expect(inOrder(after)).toStrictEqual(inOrder(first.after));
  });
});

const INSIDE = askedOf([{ from: FROM, to: "packages/a/src/two.ts" }]);
const RENAME = renameAskedSchema.parse({
  codemod: "rename",
  file: FROM,
  of: null,
  name: "one",
  to: "first",
  withSchemaKeys: false,
});

describe("another that's running in the checkout", () => {
  it.each([
    { asked: INSIDE, running: true },
    { asked: INSIDE, running: false },
    { asked: RENAME, running: true },
    { asked: RENAME, running: false },
  ])("refuses a $asked.codemod, still going $running, before git's asked", async (given) => {
    // Arrange
    const files = { [FROM]: ONE };
    const other = anotherRunningSchema.parse({
      refused: "another-is-running",
      note: "node_modules/.codemod-running",
      running: given.running,
    });

    // Act
    const { answer, after, askedOfGit } = await movedOn(files, given.asked, {
      alone: () => Promise.resolve(other),
    });

    // Assert
    expect(answer).toStrictEqual(other);
    expect(inOrder(after)).toStrictEqual(inOrder(files));
    expect(askedOfGit).toStrictEqual([]);
  });

  it.each([INSIDE, RENAME])("isn't looked for without --write: $codemod", async (asked) => {
    // Act
    const { answer } = await movedOn({ [FROM]: ONE }, asked, {
      saving: "only-says",
      alone: () => Promise.reject(new Error("it looked")),
    });

    // Assert
    expect(answer).toHaveProperty("changed");
  });
});
