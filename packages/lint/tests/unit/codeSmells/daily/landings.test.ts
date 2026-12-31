import { describe, expect, it } from "vitest";
import { commitAt, dailyOver } from "#tests/helpers/repos/history.ts";
import { listOf } from "#tests/helpers/lists/smells.ts";
import { APPROVAL } from "#tests/helpers/lists/approval.ts";

/** What each landing did to the counts (src/codeSmells/daily/landing.ts; bfg's slice-424's criteria 3, 4 and 5). */

const START = { list: listOf(["any", 2], ["let", 5]) };
const RULE = "packages/lint/src/codeSmells/rules/typeSmells.ts";

describe("the landings since the last daily", () => {
  it("counts each once, oldest first, from after the one last read", async () => {
    // Arrange
    const lands = [
      START,
      { list: listOf(["any", 2], ["let", 4]) },
      { list: listOf(["any", 2], ["let", 3]) },
      { list: listOf(["any", 1], ["let", 3]) },
    ];

    // Act
    const { landings, since, commit } = await dailyOver(lands, 1);

    // Assert
    expect({ since, commit }).toStrictEqual({ since: commitAt(1), commit: commitAt(3) });
    expect(landings).toStrictEqual([
      { commit: commitAt(2), kind: "code", added: 0, removed: 1 },
      { commit: commitAt(3), kind: "code", added: 0, removed: 1 },
    ]);
  });

  it("starts at the first after the one that brought the list, where none was read before", async () => {
    // Act
    const { landings, since } = await dailyOver([{ list: null }, START, START], null);

    // Assert
    expect(since).toBeNull();
    expect(landings.map(({ commit }) => commit)).toStrictEqual([commitAt(2)]);
  });

  it("goes back to the first commit there is, where the list was always there", async () => {
    // Act
    const { landings } = await dailyOver([START, START], null);

    // Assert
    expect(landings.map(({ commit }) => commit)).toStrictEqual([commitAt(1)]);
  });

  it("leaves out a commit that changes nothing counted, as the records' archive", async () => {
    // Act
    const { landings } = await dailyOver([START, { ...START, changed: ["docs/dalbo/a.md"] }], null);

    // Assert
    expect(landings).toStrictEqual([]);
  });
});

describe("what a landing did", () => {
  it("adds up what rose and what fell apart, a row gone and a row new among them", async () => {
    // Act
    const { landings } = await dailyOver([START, { list: listOf(["cast", 3], ["let", 7]) }], null);

    // Assert
    expect(landings).toStrictEqual([{ commit: commitAt(1), kind: "code", added: 5, removed: 2 }]);
  });

  it("names each row raised, with what it was, its commit and who approved it", async () => {
    // Act
    const { raised } = await dailyOver(
      [START, { list: listOf(["any", 2], ["let", 6, APPROVAL]) }],
      null,
    );

    // Assert
    expect(raised).toStrictEqual([
      { row: listOf(["let", 6, APPROVAL]).rows[0], from: 5, commit: commitAt(1) },
    ]);
  });
});

describe("a landing's kind", () => {
  it.each([
    [RULE],
    ["packages/lint/src/codeSmells/counts.ts"],
    ["packages/lint/src/codeSmells/oxlint.json"],
    ["packages/lint/src/codeSmells/codeSmells.contract.ts"],
    ["packages/lint/src/immutable/immutablePlugin.ts"],
    ["packages/lint/bin/smellsPlugin.ts"],
    ["packages/limits/src/limits.ts"],
    ["packages/limits/src/folderSizes/sizes.ts"],
    ["packages/limits/bin/nodePorts.ts"],
    ["packages/version-control-git/src/folder/workingFolder.ts"],
  ])("is classification where it changed %s, its tests with it", async (path) => {
    // Act
    const { landings } = await dailyOver(
      [START, { list: listOf(["let", 9]), changed: [path, "packages/lint/tests/unit/a.test.ts"] }],
      null,
    );

    // Assert
    expect(landings).toMatchObject([{ kind: "classification", added: 4, removed: 2 }]);
  });

  it.each([
    ["packages/lint/src/codeSmells/check.ts"],
    ["packages/lint/src/codeSmells/command.ts"],
    ["packages/lint/src/codeSmells/daily/report.ts"],
    ["packages/limits/src/lint.ts"],
    ["package.json"],
  ])("is code where it changed %s, which decides no count", async (path) => {
    // Act
    const { landings } = await dailyOver([START, { ...START, changed: [path] }], null);

    // Assert
    expect(landings).toMatchObject([{ kind: "code" }]);
  });

  it.each([["1.99.0"], [null]])("is classification where oxlint went to %j", async (oxlint) => {
    // Act
    const { landings } = await dailyOver(
      [START, { ...START, changed: ["package.json"], oxlint }],
      null,
    );

    // Assert
    expect(landings).toMatchObject([{ kind: "classification" }]);
  });
});

describe("a landing's kind, by a package's own limits", () => {
  const WHY = "it's long";
  const LANDED = { changed: ["packages/p/package.json", "code-smells.approved.json"] };

  it.each([
    [{}, { fileLines: { most: 400, why: WHY } }],
    [{ functionLines: { most: 60, why: WHY } }, { functionLines: { most: 70, why: WHY } }],
    [{ fileLines: { most: 400, why: WHY } }, {}],
  ])("is classification where they went from %j to %j, as the caps go by them", async (was, is) => {
    // Act
    const { landings } = await dailyOver(
      [
        { ...START, limits: was },
        { ...START, ...LANDED, list: listOf(["any", 2], ["let", 4]), limits: is },
      ],
      null,
    );

    // Assert
    expect(landings).toMatchObject([{ kind: "classification" }]);
  });

  it.each([
    ["the package is new, with none", undefined, {}],
    [
      "they're as they were",
      { fileLines: { most: 400, why: WHY } },
      { fileLines: { most: 400, why: "still" } },
    ],
    [
      "a folder's alone changed, which no cap goes by",
      {},
      { folderEntries: { most: 20, why: WHY } },
    ],
  ])("is code where %s", async (_where, was, is) => {
    // Act
    const { landings } = await dailyOver(
      [
        { ...START, limits: was },
        { ...START, ...LANDED, list: listOf(["any", 2], ["let", 4]), limits: is },
      ],
      null,
    );

    // Assert
    expect(landings).toMatchObject([{ kind: "code" }]);
  });
});

describe("a landing's kind, neither the code's nor the rules' alone", () => {
  it("is mixed where a rule and code changed, and a smell already held moved in that package", async () => {
    // Arrange
    const both = [RULE, "packages/p/src/a.ts"];

    // Act
    const days = await Promise.all(
      [
        { list: listOf(["any", 2], ["let", 4]), changed: both },
        { list: listOf(["any", 2], ["let", 5], ["cast", 1]), changed: both },
        { list: listOf(["any", 2], ["let", 4]), changed: [RULE, "packages/q/src/a.ts", "root.ts"] },
      ].map((land) => dailyOver([START, land], null)),
    );

    // Assert
    expect(days.map(({ landings }) => landings[0]?.kind)).toStrictEqual([
      "mixed",
      "classification",
      "classification",
    ]);
  });

  it("is unreadable where its list, or the one before it, can't be read, and the rest is given", async () => {
    // Act
    const { landings } = await dailyOver([START, { list: "{" }, START, START], null);

    // Assert
    expect(landings).toStrictEqual([
      {
        commit: commitAt(1),
        kind: "unreadable",
        why: "code-smells.approved.json: not JSON",
      },
      {
        commit: commitAt(2),
        kind: "unreadable",
        why: "the one before it: code-smells.approved.json: not JSON",
      },
      { commit: commitAt(3), kind: "code", added: 0, removed: 0 },
    ]);
  });
});
