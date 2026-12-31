import { describe, expect, it } from "vitest";
import { homeFolderRun } from "#src/repo/homeFolder.ts";
import { repoOf } from "#tests/helpers/repoOf.ts";
import type { Words } from "#tests/helpers/written.ts";

/** one-way-to-home (src/repo/homeFolder.ts). */

/** Not written whole, or this file would be refused by the check it tests. */
const FOLDER = [".dal", "bo"].join("");
const ELSEWHERE = "packages/room/src/own.ts";
const LAST = "one-way-to-home ✗: 1 found: go through dalbo-shared-dalbo-folder, the one way there";

const ASKS = "asks Node for the home folder";
const NAMES = "names dalbo's folder there:";
/** What a fault is counted as: a fixed word, so never the path it found. */
const countedAs = (fault: Words) => (fault === ASKS ? "asks-for-home" : "names-the-folder");

const REFUSED = [
  ["the home folder imported", 'import { homedir } from "node:os";', ASKS],
  ["it by another name", 'import { homedir as home } from "node:os";', ASKS],
  ["it asked of all of node:os", 'import * as os from "node:os";\nos.homedir();', ASKS],
  ["it taken out of node:os", 'const { homedir: home } = await import("node:os");', ASKS],
  ["it asked by a name in quotes", 'os["homedir"]();', ASKS],
  ["it imported by one", 'import { "homedir" as home } from "node:os";', ASKS],
  ["a path in the folder", `const at = "/me/${FOLDER}/x";`, `${NAMES} "/me/${FOLDER}/x"`],
  ["the folder alone", `join(home, "${FOLDER}");`, `${NAMES} "${FOLDER}"`],
  ["the folder from ~", `const at = "~${FOLDER}/x";`, `${NAMES} "~${FOLDER}/x"`],
  ["a path on Windows", `const at = "me\\\\${FOLDER}\\\\x";`, `${NAMES} "me\\${FOLDER}\\x"`],
  ["a path round a name", `const at = \`\${home}/${FOLDER}/x\`;`, `${NAMES} "/${FOLDER}/x"`],
];

describe("one-way-to-home", () => {
  it.each(REFUSED)("refuses %s", async (_what, text, fault) => {
    // Act
    const report = await homeFolderRun([], repoOf({ [ELSEWHERE]: text }, "lists"));

    // Assert
    expect(report).toStrictEqual({
      exit: 1,
      counts: [
        {
          of: countedAs(fault),
          in: ELSEWHERE,
          many: 1,
          needsApproval: false,
        },
      ],
      lines: [`✗ ${ELSEWHERE}: ${fault}`, LAST],
    });
  });

  it.each(["packages/room/tests/a.test.ts", "packages/room/vitest.config.mts", "oxlint.config.ts"])(
    "reads %s too",
    async (path) => {
      // Act
      const { exit } = await homeFolderRun([], repoOf({ [path]: `"${FOLDER}/x"` }, "lists"));

      // Assert
      expect(exit).toBe(1);
    },
  );
});

describe("what one-way-to-home lets by", () => {
  it("lets the one package there by, and names that only look like the folder", async () => {
    // Arrange
    const repo = repoOf(
      {
        "packages/shared-dalbo-folder/src/places.ts": `"${FOLDER}/x"`,
        "archive/dalbo/src/a.ts": `"${FOLDER}/x"`,
        "packages/room/src/a.d.ts": `"${FOLDER}/x"`,
        [ELSEWHERE]: `import { join } from "node:path"; const all = ["a${FOLDER}", "${FOLDER}-relay/x", 1, os.tmpdir(), os["x"], os[a.b], { "a": 1 }, "homedir"];`,
      },
      "lists",
    );

    // Act
    const report = await homeFolderRun([], repo);

    // Assert
    expect(report).toStrictEqual({ exit: 0, counts: [], lines: ["one-way-to-home ✓: 1 files"] });
  });
});

describe("a folder of the one package's name", () => {
  it("isn't let by anywhere but at its own place", async () => {
    // Arrange
    const inAnother = "packages/room/shared-dalbo-folder/src/a.ts";

    // Act
    const { exit, counts } = await homeFolderRun(
      [],
      repoOf({ [inAnother]: `"${FOLDER}/x"` }, "lists"),
    );

    // Assert
    expect(exit).toBe(1);
    expect(counts).toHaveLength(1);
  });
});

describe("what one-way-to-home says", () => {
  it("names every one in a file, in order", async () => {
    // Arrange
    const text = `const a = "${FOLDER}";\nconst b = os.homedir();\nconst c = "${FOLDER}";`;

    // Act
    const { counts, lines } = await homeFolderRun([], repoOf({ [ELSEWHERE]: text }, "lists"));

    // Assert
    expect(lines.slice(0, 3)).toStrictEqual(
      [`${NAMES} "${FOLDER}"`, ASKS, `${NAMES} "${FOLDER}"`].map(
        (fault) => `✗ ${ELSEWHERE}: ${fault}`,
      ),
    );
    expect(counts.map(({ of, many }) => [of, many])).toStrictEqual([
      ["asks-for-home", 1],
      ["names-the-folder", 2],
    ]);
  });
});

describe("a run that can't judge", () => {
  it.each([
    [
      "two folders given",
      ["a", "b"],
      {},
      "usage: node packages/lint/bin/homeFolder.ts [<root>] [--json]",
    ],
    ["no file to read", [], { "README.md": "" }, "✗ one-way-to-home: no file to read: not judged"],
    [
      "a file gone since git listed it",
      [],
      { [ELSEWHERE]: null },
      "✗ one-way-to-home: no file to read: not judged",
    ],
    [
      "one that isn't TypeScript",
      [],
      { [ELSEWHERE]: "const = ;" },
      `✗ ${ELSEWHERE}: it couldn't be read as TypeScript`,
    ],
  ])("fails with %s", async (_what, argv, files, line) => {
    // Act
    const { exit, lines } = await homeFolderRun(argv, repoOf(files, "lists"));

    // Assert
    expect([exit, lines[0]]).toStrictEqual([2, line]);
  });

  it("fails where git can't list", async () => {
    // Act
    const report = await homeFolderRun([], repoOf({}, "can't"));

    // Assert
    expect(report).toStrictEqual({
      exit: 2,
      counts: [],
      lines: ["✗ git couldn't list the root's files"],
    });
  });
});
