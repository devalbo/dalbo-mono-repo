import { repoPathSchema } from "dalbo-limits";
import { describe, expect, it } from "vitest";
import { codemodAskedSchema } from "#src/codemod.contract.ts";
import { moveAskedSchema } from "#src/moving.contract.ts";
import { runCodemod } from "#src/run/runCodemod.ts";
import { movedOn } from "#tests/helpers/onMoving.ts";
import { FILE, IMPORT, KEEPING, MEMBER, renamedOn, USE } from "#tests/helpers/renaming.ts";
import { madeRepo } from "#tests/unit/helpers/repo.ts";

/** Which files git is asked of before they're saved, and which are formatted after, where a fault was caught by no test (slice-064b, Design 11). */

const FROM = "packages/a/src/one.ts";
const TO = "packages/c/src/one.ts";
const MOVE = moveAskedSchema.parse({ codemod: "move", moves: [{ from: FROM, to: TO }] });
const FILES = {
  [FROM]: "export const one = 1;\n",
  "packages/a/src/use.ts": 'import { one } from "./one.ts";\nexport const use = one;\n',
  "packages/c/src/there.ts": "export const there = 1;\n",
};

describe("a move", () => {
  it("asks git of what moves and what's written over, but no file it makes, nor one gone from elsewhere", async () => {
    // Arrange
    const gone = [repoPathSchema.parse("docs/gone.md")];

    // Act
    const { askedOfGit } = await movedOn(FILES, MOVE, { gone });

    // Assert
    expect(askedOfGit.map((asked) => asked.toSorted())).toStrictEqual([
      [FROM, "packages/a/src/use.ts", "packages/a/package.json"].toSorted(),
    ]);
  });

  it("asks git of a file gone from any one of what moves", async () => {
    // Arrange
    const gone = [repoPathSchema.parse("packages/a/src/old/two.ts")];
    const files = { ...FILES, "packages/a/src/old/one.ts": "export const old = 1;\n" };
    const asked = moveAskedSchema.parse({
      codemod: "move",
      moves: [
        { from: FROM, to: TO },
        { from: "packages/a/src/old", to: "packages/a/src/new" },
      ],
    });

    // Act
    const { askedOfGit } = await movedOn(files, asked, { gone });

    // Assert
    expect(askedOfGit.flat()).toContain("packages/a/src/old/two.ts");
  });
});

describe("a move that's saved", () => {
  it("has all it wrote formatted, what it made too", async () => {
    // Act
    const { formatted } = await movedOn(FILES, MOVE);

    // Assert
    expect(formatted.map((files) => files.toSorted())).toStrictEqual([
      ["packages/a/src/use.ts", "packages/a/package.json", "packages/c/src/index.ts"].toSorted(),
    ]);
  });

  it("has what moved and was written over formatted at its new place", async () => {
    // Arrange
    const files = {
      [FROM]: 'import { near } from "./near.ts";\nexport const one = near;\n',
      "packages/a/src/near.ts": "export const near = 1;\n",
    };
    const to = "packages/a/src/deep/one.ts";
    const asked = moveAskedSchema.parse({ codemod: "move", moves: [{ from: FROM, to }] });

    // Act
    const { formatted } = await movedOn(files, asked);

    // Assert
    expect(formatted).toStrictEqual([[to]]);
  });
});

describe("a rename", () => {
  it("asks git of what it changes, and has that formatted", async () => {
    // Arrange
    const use = `${IMPORT}export const got = (k: Keeping) => k.opened;\n`;

    // Act
    const { askedOfGit, formatted } = await renamedOn({ [FILE]: KEEPING, [USE]: use }, MEMBER);

    // Assert
    expect([askedOfGit, formatted]).toStrictEqual([[[FILE, USE]], [[FILE, USE]]]);
  });
});

describe("any other codemod, given two folders", () => {
  it("changes what's under either", async () => {
    // Arrange
    const loose = 'import { expect } from "vitest";\nexpect(1).toEqual(1);\n';
    const under = ["packages/one/a", "packages/one/b"];
    const files = under.map((folder) => `${folder}/x.test.ts`);
    const repo = madeRepo(
      files.map((file) => [file, loose]),
      [],
    );
    const asked = codemodAskedSchema.parse({ codemod: "strict-equal", under });

    // Act
    const report = await runCodemod(asked, "only-says", repo);

    // Assert
    expect(report).toMatchObject({ changed: files.map((file) => ({ file, places: 1 })) });
  });
});
