import { describe, expect, it } from "vitest";
import { folderSizesRun, USAGE } from "../../../src/folderSizes/command.ts";
import type { Entries } from "../../../src/folderSizes/sizes.ts";
import type { FolderPath } from "../../../src/report.ts";
import { fakePorts, fakePortsAt } from "../../helpers/fakePorts.ts";
import type { Words } from "#tests/helpers/written.ts";

/** folder-sizes over a repo, git and the files stood in (src/folderSizes/command.ts; slice-017). */

const LIST = JSON.stringify({ approval: "devalbo", oversized: [] });

/** A package with two files in its src/, and the list. */
const REPO = {
  "p/package.json": "{}",
  "p/src/a.ts": "",
  "p/src/b.ts": "",
  "folder-sizes.approved.json": LIST,
};

/** `count` files in p/src. */
const filesIn = (count: Entries) =>
  Object.fromEntries(Array.from({ length: count }, (_, at) => [`p/src/f${String(at)}.ts`, ""]));

describe("folderSizesRun, reading", () => {
  it("measures the files git lists against the list, at the root it's given", () => {
    // Arrange
    const asked: FolderPath[] = [];

    // Act
    const report = folderSizesRun(["/a/repo"], fakePortsAt(fakePorts(REPO), asked));

    // Assert
    expect({ report, asked }).toStrictEqual({
      report: {
        exit: 0,
        counts: [],
        lines: ["folder-sizes ✓: 1 folder, none past its package's limit but the 0 listed"],
      },
      asked: ["/a/repo"],
    });
  });

  it("reads the working folder when given none", () => {
    // Arrange
    const asked: FolderPath[] = [];

    // Act
    folderSizesRun([], fakePortsAt(fakePorts(REPO), asked));

    // Assert
    expect(asked).toStrictEqual(["."]);
  });

  it("judges a package by its own folder limit, from its package.json", () => {
    // Arrange
    const own = JSON.stringify({ limits: { folderEntries: { most: 3, why: "kept small" } } });

    // Act
    const report = folderSizesRun(
      [],
      fakePortsAt(fakePorts({ ...REPO, ...filesIn(2), "p/package.json": own })),
    );

    // Assert
    expect(report.lines[0]).toBe(
      "✗ p/src: 4 entries, past 3: group it by subject (the style guide's 12 entries a folder)",
    );
  });
});

describe("folderSizesRun, refusing its arguments", () => {
  it("says its usage when given more than a root", () => {
    // Act, Assert
    expect(folderSizesRun(["a", "b"], fakePortsAt(fakePorts(REPO)))).toStrictEqual({
      exit: 2,
      counts: [],
      lines: [USAGE],
    });
  });

  it("says when git can't list the files", () => {
    // Act, Assert
    expect(folderSizesRun([], fakePortsAt(fakePorts(REPO, "git can't")))).toStrictEqual({
      exit: 2,
      counts: [],
      lines: ["✗ git couldn't list the root's files"],
    });
  });
});

/** Each way the list can't be used, and the line that names it. */
const UNUSABLE_LISTS = [
  { what: "missing", list: undefined, says: "✗ folder-sizes.approved.json: not there" },
  { what: "not JSON", list: "{", says: "✗ folder-sizes.approved.json: not JSON" },
  {
    what: "without its approval",
    list: JSON.stringify({ oversized: [] }),
    says: "✗ folder-sizes.approved.json: not as it should be: approval",
  },
  {
    what: "not an object",
    list: "[]",
    says: "✗ folder-sizes.approved.json: not as it should be: (top)",
  },
  {
    what: "naming one folder twice (amended)",
    list: JSON.stringify({
      approval: "devalbo",
      oversized: [
        { folder: "p/src", entries: 13 },
        { folder: "p/src", entries: 30 },
      ],
    }),
    says: "✗ folder-sizes.approved.json: not as it should be: oversized.1 p/src is listed twice, at 13 and at 30: each folder once",
  },
];

/** The repo with its list as given, or without one. */
const repoWith = (list: Words | undefined) => {
  const { "folder-sizes.approved.json": _, ...rest } = REPO;
  return list === undefined ? rest : { ...rest, "folder-sizes.approved.json": list };
};

describe("folderSizesRun, refusing its list", () => {
  it.each(UNUSABLE_LISTS)("names a list that's $what", ({ list, says }) => {
    // Arrange
    const repo = repoWith(list);

    // Act
    const report = folderSizesRun([], fakePortsAt(fakePorts(repo)));

    // Assert
    expect({ exit: report.exit, says: report.lines[0]?.startsWith(says) }).toStrictEqual({
      exit: 2,

      says: true,
    });
  });
});

describe("folderSizesRun, refusing a package.json", () => {
  it.each(["[]", '["limits"]', "3", "null"])(
    "names a package.json that's %s, no object",
    (text) => {
      // Arrange
      const repo = { ...REPO, "p/package.json": text };

      // Act
      const report = folderSizesRun([], fakePortsAt(fakePorts(repo)));

      // Assert
      expect(report).toMatchObject({
        exit: 2,
        lines: [expect.stringMatching(/^✗ p\/package\.json: not as it should be: \(top\) /u)],
      });
    },
  );

  it("names a package.json that can't be read, measuring nothing", () => {
    // Act, Assert
    expect(
      folderSizesRun([], fakePortsAt(fakePorts({ ...REPO, "p/package.json": "{" }))).lines,
    ).toStrictEqual(["✗ p/package.json: not JSON"]);
  });

  it("refuses a package's limits that aren't the style guide's", () => {
    // Arrange
    const odd = JSON.stringify({ limits: { folderEntries: { most: 3 } } });

    // Act, Assert
    expect(() =>
      folderSizesRun([], fakePortsAt(fakePorts({ ...REPO, "p/package.json": odd }))),
    ).toThrow("why");
  });
});
