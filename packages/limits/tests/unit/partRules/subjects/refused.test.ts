import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { subjectUsesRun, USAGE } from "#src/partRules/subjects/command.ts";
import { holdsSchema } from "#src/partRules/subjects/subjects.contract.ts";
import { fakePorts, fakePortsAt } from "#tests/helpers/fakePorts.ts";
import { keptNowhere, type Words } from "#tests/helpers/written.ts";
import {
  checked,
  fileOf,
  HOLDS,
  LIST,
  listText,
  MANIFEST,
  manifestText,
  ranOver,
  SRC,
} from "./given.ts";

/** What subject-uses can't count, and its listing of one part (slice-049c, Designs 3, 4 and 7). */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const USES = 'import "#src/stores/a.ts";';
const RUNS = fileOf("runs");
const PARTS = "program|messages|slices|runs|stores|workspace|ground|words";
const UNAPPROVED = { subject: "runs", uses: "stores", most: 1, approvedBy: "yes" };

describe("a file and the paths that hold them", () => {
  it("is refused by name where nobody holds it, and nothing's counted, so no row is lowered by it", async () => {
    // Act
    const { exit, counts, lines } = await checked({
      [`${SRC}/new/a.ts`]: "",
      [`${SRC}/new/words.json`]: "{}",
      [RUNS]: USES,
      [LIST]: listText(["runs", "stores", 1]),
    });

    // Assert
    expect({ exit, counts }).toStrictEqual({ exit: 2, counts: [] });
    expect(lines.map((line) => line.split(",", 1).join(""))).toStrictEqual([
      `✗ ${SRC}/new/a.ts: nobody's`,
      `✗ ${SRC}/new/words.json: nobody's`,
      "subject-uses ✗: not counted till each file is a part's",
    ]);
  });

  it.each([
    ["that's gone", `${SRC}/gone.ts`],
    ["that the program has too", `${SRC}/catalog/catalog.ts`],
    ["with a `/` at its end", `${SRC}/stores/`],
  ])("is said of a path %s, by name", async (_which, path) => {
    // Arrange
    const holds = holdsSchema.parse([...HOLDS, { path, subject: "stores" }]);

    // Act
    const { exit, lines } = await ranOver({}, [], holds);

    // Assert
    expect(exit).toBe(1);
    expect(lines[0]).toMatch(new RegExp(`^✗ ${path}: no file is held by this path`, "u"));
  });
});

describe("a file that's moved", () => {
  it("says a path that's gone beside the file that's nobody's, as one that's moved has both", async () => {
    // Arrange
    const holds = holdsSchema.parse([...HOLDS, { path: `${SRC}/was.ts`, subject: "stores" }]);

    // Act
    const { lines } = await ranOver({ [`${SRC}/is.ts`]: "" }, [], holds);

    // Assert
    expect(lines.slice(0, 2).map((line) => line.split(":", 1).join(""))).toStrictEqual([
      `✗ ${SRC}/is.ts`,
      `✗ ${SRC}/was.ts`,
    ]);
  });
});

describe("what it goes by", () => {
  it.each<readonly [Words, Words, Words]>([
    ["a list that isn't JSON", LIST, "{"],
    ["a row for a pair that may be", LIST, listText(["runs", "ground", 1])],
    ["a row of none", LIST, listText(["runs", "stores", 0])],
    ["a pair that's there twice", LIST, listText(["runs", "stores", 1], ["runs", "stores", 1])],
    ["an approval that isn't one", LIST, JSON.stringify({ approvedBy: [], rows: [UNAPPROVED] })],
    ["a package.json that isn't JSON", MANIFEST, "{"],
    ["a package.json with no names of its own", MANIFEST, "{}"],
    [
      "a name that's for one of two paths",
      MANIFEST,
      '{ "imports": { "#src/*.ts": { "default": "./src/*.ts" } } }',
    ],
  ])("is refused, and nothing's counted, by %s", async (_what, file, text) => {
    // Act
    const { exit, counts, lines } = await checked({ [file]: text });

    // Assert
    expect({ exit, counts }).toStrictEqual({ exit: 2, counts: [] });
    expect(lines[0]).toMatch(new RegExp(`^✗ ${file}: not`, "u"));
  });
});

describe("what it reads", () => {
  it("is refused where an import is by a name its package.json hasn't got", async () => {
    // Act
    const { exit, lines } = await checked({
      [RUNS]: USES,
      [MANIFEST]: manifestText({ "#code/*.ts": "./src/*.ts" }),
    });

    // Assert
    expect(exit).toBe(2);
    expect(lines[0]).toBe(`✗ ${RUNS}: the lint said something else: used: #src/stores/a.ts`);
  });

  it("takes a row with an approval of its own", async () => {
    // Arrange
    const row = { subject: "runs", uses: "stores", most: 1, approvedBy: { approver: "devalbo" } };

    // Act
    const { exit } = await checked({
      [RUNS]: USES,
      [LIST]: JSON.stringify({ approvedBy: [], rows: [row] }),
    });

    // Assert
    expect(exit).toBe(0);
  });

  it("is refused where the files can't be listed", async () => {
    // Act
    const { exit, lines } = await subjectUsesRun([], {
      portsAt: fakePortsAt(fakePorts({}, "git can't"), keptNowhere()),
      lintAt: () => {
        throw new Error("the lint was asked");
      },
      holds: HOLDS,
    });

    // Assert
    expect({ exit, lines }).toStrictEqual({
      exit: 2,
      lines: ["✗ git couldn't list the root's files"],
    });
  });
});

describe("its usage", () => {
  it("names each part that can be listed", () => {
    // Act, Assert
    expect(USAGE).toBe(
      `usage: pnpm subject-uses [<root>] [--json] | pnpm subject-uses --of <${PARTS}>`,
    );
  });
});

describe("a part's own listing", () => {
  it("has each of its imports that goes against the rule, by the part and the file, and passes", async () => {
    // Act
    const report = await ranOver(
      {
        [RUNS]: `${USES}\nimport "#src/slices/a.ts";\nimport "#src/ground/a.ts";`,
        [`${SRC}/runs/b.ts`]: USES,
        [fileOf("slices")]: USES,
      },
      ["--of", "runs"],
      HOLDS,
    );

    // Assert
    expect(report).toStrictEqual({
      exit: 0,
      counts: [],
      lines: [
        "runs uses of stores, and may not:",
        `  ${fileOf("stores")}, by`,
        `    ${RUNS}:1`,
        `    ${SRC}/runs/b.ts:1`,
        "runs uses of slices, and may not:",
        `  ${fileOf("slices")}, by`,
        `    ${RUNS}:2`,
        "runs: 2 of another part's files used, by 3 imports",
      ],
    });
  });

  it.each([[["--of"]], [["--of", "checks"]], [["--of", "runs", "more"]], [["a", "b"]], [["--by"]]])(
    "is refused, with the usage, by %j",
    async (argv) => {
      // Act
      const report = await ranOver({}, argv, HOLDS);

      // Assert
      expect(report).toStrictEqual({ exit: 2, counts: [], lines: [USAGE] });
    },
  );
});
