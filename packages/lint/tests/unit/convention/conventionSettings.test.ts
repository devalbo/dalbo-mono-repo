import { shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import {
  ALIKE,
  conventionsOver,
  file,
  packageAt,
  runnerOf,
  runs,
  settings,
  TASKS,
} from "./conventionWorkspaces.ts";

/** What a repo says of itself, or doesn't, and what a run says it judged by it (src/convention/conventionSettings.ts, conventionWorkspace.ts). */

const BASE = file("tsconfig.base.json", { compilerOptions: { strict: true } });
const ONE = {
  ...file("package.json", { name: "one" }),
  ...file("tsconfig.json", { extends: "./tsconfig.base.json" }),
};
const NOT_JUDGED = "config-by-convention ✗: not judged";

describe("a repo that's said nothing", () => {
  it("is held to the base at its root, a repo of one package being that one, and says what wasn't judged", async () => {
    // Act
    const answer = await conventionsOver({ ...BASE, ...ONE }, runnerOf(TASKS, "here")).run();

    // Assert
    expect(answer).toStrictEqual({
      exit: 0,
      counts: [],
      lines: [
        "  names: nothing said in config-conventions.json, not judged",
        "  tasks: nothing said in config-conventions.json, not judged",
        "  tests: nothing said in config-conventions.json, not judged",
        "config-by-convention ✓: 1 package, set up alike but for the 0 approved",
      ],
    });
  });

  it("stops with no base either, saying what to write", async () => {
    // Act
    const { exit, lines } = await conventionsOver(ONE, runnerOf(TASKS, "here")).run();

    // Assert
    expect(exit).toBe(2);
    expect(lines).toStrictEqual([
      '✗ neither config-conventions.json nor tsconfig.base.json is at the root: write config-conventions.json, its "tsconfigs" naming what the packages extend, and "include", "sharedTasks", "tests" and "testFilesEnd" as null or []',
      NOT_JUDGED,
    ]);
  });
});

describe("what a run didn't judge", () => {
  it("is a package left out, with why, and everything under a folder that is", async () => {
    // Arrange
    const files = {
      ...ALIKE,
      ...settings({
        notJudged: [{ folder: "tools", why: "kept as they were", approvedBy: "nobody: a test" }],
      }),
      ...packageAt("tools/saw", {}),
    };

    // Act
    const { lines } = await conventionsOver(files, runnerOf(TASKS, "here")).run();

    // Assert
    expect(lines).toStrictEqual([
      "  not judged: tools: kept as they were",
      "config-by-convention ✓: 1 package, set up alike but for the 0 approved",
    ]);
  });

  it("is a task two packages have that isn't listed, and not one that only one has, nor the root's", async () => {
    // Arrange
    const others = [
      runs("tools/saw", "other", "check ."),
      runs("tools/file", "other", "otherwise"),
    ];
    const lone = [runs("apps/one", "other", "check ."), runs(".", "other", "check .")];

    // Act
    const two = await conventionsOver(ALIKE, runnerOf([...TASKS, ...others], "here")).run();
    const one = await conventionsOver(ALIKE, runnerOf([...TASKS, ...lone], "here")).run();

    // Assert
    expect(two.lines[0]).toBe("  tasks not listed as shared, so not judged: other (2 packages)");
    expect([two.exit, one.exit, one.lines.length]).toStrictEqual([0, 0, 1]);
  });
});

describe("what a run didn't judge of the tests", () => {
  it("isn't the tests, where only the ending of their names is said", async () => {
    // Act
    const { lines } = await conventionsOver(
      { ...ALIKE, ...settings({ tests: [] }) },
      runnerOf(TASKS, "here"),
    ).run();

    // Assert
    expect(lines).toHaveLength(1);
  });
});

describe("a package left out with nobody's word for it", () => {
  it("is refused, naming what's missing", async () => {
    // Arrange
    const files = settings({ notJudged: [{ folder: "tools", why: "kept as they were" }] });

    // Act
    const { exit, lines } = await conventionsOver(
      { ...ALIKE, ...files },
      runnerOf(TASKS, "here"),
    ).run();

    // Assert
    expect(exit).toBe(2);
    expect(lines.join("\n")).toContain("approvedBy");
  });
});

describe("settings that can't be used, or do nothing", () => {
  it.each([
    {
      what: "a file that isn't as it should be",
      files: { "config-conventions.json": shownWords("{") },
      line: "✗ config-conventions.json: not JSON",
    },
    {
      what: "a list that isn't as it should be",
      files: { "config-conventions.approved.json": shownWords("{") },
      line: "✗ config-conventions.approved.json: not JSON",
    },
    {
      what: "a folder left out where no package is",
      files: settings({
        notJudged: [{ folder: "tool", why: "misspelt", approvedBy: "nobody: a test" }],
      }),
      line: "✗ config-conventions.json: notJudged has tool, and no package is there",
    },
    {
      what: "a task that no package has",
      files: settings({ sharedTasks: [{ task: "typs", in: "some" }] }),
      line: "✗ config-conventions.json: sharedTasks has typs, and no package has that task",
    },
    {
      what: "every package left out",
      files: settings({
        notJudged: [
          { folder: "tools", why: "one", approvedBy: "nobody: a test" },
          { folder: "apps", why: "two", approvedBy: "nobody: a test" },
        ],
      }),
      line: "✗ no package to judge",
    },
  ])("stops for $what", async ({ files, line }) => {
    // Act
    const answer = await conventionsOver({ ...ALIKE, ...files }, runnerOf(TASKS, "here")).run();

    // Assert
    expect(answer).toStrictEqual({ exit: 2, counts: [], lines: [line, NOT_JUDGED] });
  });
});

/** How many are judged, of packages at `a/one`, `a/two` and `b/c/three`, or the first line where it stopped. */
const judgedBy = async (yaml: Parameters<typeof shownWords>[0]) => {
  const tsconfig = { extends: "../../shared.json" };
  const { lines } = await conventionsOver(
    {
      ...file("shared.json", {}),
      ...settings({ include: null, sharedTasks: [], tests: [], testFilesEnd: null }),
      "pnpm-workspace.yaml": shownWords(yaml),
      ...packageAt("a/one", tsconfig),
      ...packageAt("a/two", tsconfig),
      ...packageAt("b/c/three", { extends: "../../../shared.json" }),
    },
    runnerOf(TASKS, "here"),
  ).run();
  return lines.at(-1) === NOT_JUDGED
    ? lines[0]
    : lines.at(-1)?.replace(/.*: (?<many>\d+) pack.*/u, "$<many>");
};

describe("the packages, by pnpm-workspace.yaml", () => {
  it.each([
    { yaml: "catalog: {}\n", judged: "1" },
    { yaml: "packages:\n  - a/*\n  - b/*/*\n", judged: "3" },
    { yaml: "packages:\n  - '**'\n", judged: "3" },
    { yaml: '"packages":\n  - a/*\n', judged: "2" },
    { yaml: "'packages' :\n  - a/*\n", judged: "2" },
    { yaml: "# ours\n--- # one\npackages :\n  - a/*\n", judged: "2" },
    { yaml: 'packages: # ours\n- "./a/*/" # both\n\n  # none of b\n', judged: "2" },
    { yaml: "packages:\r\n  - a/*\r\n  - '!a/two'\r\ncatalog:\r\n  - b/*/*\r\n", judged: "1" },
    { yaml: 'catalog:\n  zod: 1\npackages:\n  - "!a/two"\n  - a/*\n', judged: "1" },
  ])("judges $judged of three for $yaml", async ({ yaml, judged }) => {
    // Act
    const answer = await judgedBy(yaml);

    // Assert
    expect(answer).toBe(judged);
  });
});

describe("a pnpm-workspace.yaml with none it can judge", () => {
  it.each([
    { yaml: "packages: [a/*]\n", line: "1" },
    { yaml: "packages:\n  - a/*\n  - &all b/*\n", line: "3" },
    { yaml: "catalog: {}\npackages:\n\n  - 'a/*\n", line: "4" },
    { yaml: "# ours\n{ packages: [a/*] }\n", line: "2" },
    { yaml: "  packages:\n    - a/*\n", line: "1" },
    { yaml: 'catalog: {}\n"pack\\x61ges":\n  - a/*\n', line: "2" },
    { yaml: "catalog: {}\n? packages\n: - a/*\n", line: "2" },
  ])("refuses a form it doesn't read, naming line $line of $yaml", async ({ yaml, line }) => {
    // Act
    const answer = await judgedBy(yaml);

    // Assert
    expect(answer).toBe(
      `✗ pnpm-workspace.yaml:${line}: not read: its packages are a list, a line each, as \`  - packages/*\``,
    );
  });

  it("has none to judge where the list is empty", async () => {
    // Act
    const answer = await judgedBy("packages: []\n");

    // Assert
    expect(answer).toBe("✗ no package to judge");
  });
});
