import { describe, expect, it } from "vitest";
import { folderSizesRun, USAGE } from "#src/folderSizes/command.ts";
import type { Entries } from "#src/folderSizes/sizes.ts";
import type { FolderPath } from "#src/report.ts";
import { fakePorts, fakePortsAt } from "#tests/helpers/fakePorts.ts";
import type { Words } from "#tests/helpers/written.ts";
import { keptNowhere } from "#tests/helpers/written.ts";

/** folder-sizes over a repo, git and the files stood in (src/folderSizes/command.ts; slice-017). */

const LIST = JSON.stringify({ approvedBy: [], rows: [] });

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
  it("measures the files git lists against the list, at the root it's given", async () => {
    // Arrange
    const asked: FolderPath[] = [];

    // Act
    const report = await folderSizesRun(
      ["/a/repo"],
      fakePortsAt(fakePorts(REPO, "git lists them"), asked),
    );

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

  it("reads the working folder when given none", async () => {
    // Arrange
    const asked: FolderPath[] = [];

    // Act
    await folderSizesRun([], fakePortsAt(fakePorts(REPO, "git lists them"), asked));

    // Assert
    expect(asked).toStrictEqual(["."]);
  });
});

describe("folderSizesRun, by a package's own limit", () => {
  it("judges a package by its own folder limit, from its package.json", async () => {
    // Arrange
    const own = JSON.stringify({ limits: { folderEntries: { most: 3, why: "kept small" } } });

    // Act
    const report = await folderSizesRun(
      [],
      fakePortsAt(
        fakePorts({ ...REPO, ...filesIn(2), "p/package.json": own }, "git lists them"),
        keptNowhere(),
      ),
    );

    // Assert
    expect(report.lines[0]).toBe(
      "✗ p/src: 4 entries, past 3: group it by subject (the style guide's 12 entries a folder)",
    );
  });
});

describe("folderSizesRun, refusing its arguments", () => {
  it("says its usage when given more than a root", async () => {
    // Act, Assert
    await expect(
      folderSizesRun(["a", "b"], fakePortsAt(fakePorts(REPO, "git lists them"), keptNowhere())),
    ).resolves.toStrictEqual({
      exit: 2,
      counts: [],
      lines: [USAGE],
    });
  });

  it("says when git can't list the files", async () => {
    // Act, Assert
    await expect(
      folderSizesRun([], fakePortsAt(fakePorts(REPO, "git can't"), keptNowhere())),
    ).resolves.toStrictEqual({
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
    list: JSON.stringify({ rows: [] }),
    says: "✗ folder-sizes.approved.json: not as it should be: approvedBy",
  },
  {
    what: "not an object",
    list: "[]",
    says: "✗ folder-sizes.approved.json: not as it should be: (top)",
  },
  {
    what: "naming one folder twice (amended)",
    list: JSON.stringify({
      approvedBy: [],
      rows: [
        { folder: "p/src", most: 13 },
        { folder: "p/src", most: 30 },
      ],
    }),
    says: "✗ folder-sizes.approved.json: not as it should be: rows.1 p/src is listed twice, at 13 and at 30: each folder once",
  },
];

/** The repo with its list as given, or without one. */
const repoWith = (list: Words | undefined) => {
  const { "folder-sizes.approved.json": _, ...rest } = REPO;
  return list === undefined ? rest : { ...rest, "folder-sizes.approved.json": list };
};

describe("folderSizesRun, refusing its list", () => {
  it.each(UNUSABLE_LISTS)("names a list that's $what", async ({ list, says }) => {
    // Arrange
    const repo = repoWith(list);

    // Act
    const report = await folderSizesRun(
      [],
      fakePortsAt(fakePorts(repo, "git lists them"), keptNowhere()),
    );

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
    async (text) => {
      // Arrange
      const repo = { ...REPO, "p/package.json": text };

      // Act
      const report = await folderSizesRun(
        [],
        fakePortsAt(fakePorts(repo, "git lists them"), keptNowhere()),
      );

      // Assert
      expect(report).toMatchObject({
        exit: 2,
        lines: [expect.stringMatching(/^✗ p\/package\.json: not as it should be: \(top\) /u)],
      });
    },
  );

  it("names a package.json that can't be read, measuring nothing", async () => {
    // Act
    const { lines } = await folderSizesRun(
      [],
      fakePortsAt(fakePorts({ ...REPO, "p/package.json": "{" }, "git lists them"), keptNowhere()),
    );

    // Assert
    expect(lines).toStrictEqual(["✗ p/package.json: not JSON"]);
  });

  it("refuses a package's limits that aren't the style guide's", async () => {
    // Arrange
    const odd = JSON.stringify({ limits: { folderEntries: { most: 3 } } });

    // Act
    const measured = folderSizesRun(
      [],
      fakePortsAt(fakePorts({ ...REPO, "p/package.json": odd }, "git lists them"), keptNowhere()),
    );

    // Assert
    await expect(measured).rejects.toThrow("why");
  });
});
