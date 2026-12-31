import { basename, dirname } from "node:path";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import type { fileTextSchema } from "#src/quick/quick.contract.ts";
import { devCheckPlacesSchema } from "#src/daily/devCheck.contract.ts";
import { placesIn, stepPlacesIn } from "#src/daily/devCheckFiles.ts";
import { quickStepSchema } from "#src/daily/checkWords.contract.ts";
import { changed, changedIn, OURS, ourText, saidOf } from "./asked.ts";

/** How moon's files are read for where each check runs (slice-038a, Design 8), on files made up here. */

const SHARED = `inheritedBy:
  tags: ["library"]
tasks:
  lint:
    command: "oxlint"
  coverage:
    command: "vitest"
`;

type Text = z.input<typeof fileTextSchema>;
type Asked = "lint" | "coverage" | "sizes";
const ASKED: readonly Asked[] = ["lint", "coverage", "sizes"];
const KEPT = devCheckPlacesSchema.parse(JSON.parse(ourText("dev-checks.json")));
/** Each of our packages with a moon.yml, by its folder's name. */
const packagesOf = () =>
  Object.keys(OURS)
    .filter((file) => /^packages\/.+\/moon\.yml$/u.test(file))
    .map((file) => basename(dirname(file)));
/** Which of lint, coverage and sizes one package runs, its moon.yml as given. */
const runs = (own: Text, shared: Text) => {
  const root = 'tasks:\n  format:\n    command: "oxfmt"\n';
  const places = placesIn({
    "moon.yml": root,
    ".moon/tasks/checks.yml": shared,
    "packages/one/moon.yml": own,
  });
  return ASKED.filter((check) => places[check] !== undefined);
};

describe("dev-checks.json", () => {
  it("is what moon's files say", () => {
    // Act, Assert
    expect(KEPT, "to write it again, and then read its diff: pnpm dev-checks:write").toStrictEqual(
      placesIn(OURS),
    );
  });

  // A whole record of the list would fail to parse there, and name nothing (cl-rp1/423#1).
  it("has a check that runs nowhere named, by either of the two", () => {
    // Arrange
    const { "test-tags": _tags, ...kept } = KEPT;

    // Act, Assert
    expect(saidOf({ ...OURS, "dev-checks.json": JSON.stringify(kept) })).toStrictEqual([
      "runs-elsewhere test-tags dalbo new",
    ]);
    expect(
      saidOf(changed("packages/dalbo/moon.yml", "\n  test-tags:\n", "\n  test-tag:\n")),
    ).toStrictEqual([
      "no-task test-tags",
      "runs-elsewhere test-tags dalbo gone",
      "task-not-listed test-tag",
    ]);
  });
});

describe("a step `quick` takes that's no check (slice-047g)", () => {
  const CONTRACT = quickStepSchema.parse("contract");

  it("is in moon's files and no list, and nothing's wrong with that", () => {
    // Act
    const said = saidOf(OURS);

    // Assert
    expect(OURS[".moon/tasks/quick.yml"]).toMatch(/^ {2}contract:$/mu);
    expect(OURS["dev-checks.json"]).not.toContain("contract");
    expect(said).toStrictEqual([]);
  });

  // dev-checks.json has it no longer, so a package that leaves it out is found here: its users' tests would wait for nothing.
  it("runs in every package but the three no other's unit tests wait for", () => {
    // Act
    const names = stepPlacesIn(OURS, CONTRACT);

    // Assert
    const without = packagesOf().filter((name) => !names.some((one) => String(one) === name));
    expect(without.toSorted()).toStrictEqual(["dalbo", "store-tests", "vitest-preset"]);
    expect(names.length).toBeGreaterThan(5);
  });
});

describe("a name dev-checks.json has and the list hasn't", () => {
  // As a check renamed in the list alone leaves it: a parse that failed would name neither it nor where.
  it("is said with the rest, where moon's files have it", () => {
    // Arrange
    const files = changed("moon.yml", "\n  sizes:\n", "\n  size:\n");

    // Act, Assert
    expect(saidOf(changedIn(files, "dev-checks.json", '"sizes"', '"size"'))).toStrictEqual([
      "no-task sizes",
      "task-not-listed size",
    ]);
  });

  it("is refused by name, where nothing else has it", () => {
    // Act, Assert
    expect(() => saidOf(changed("dev-checks.json", '"sizes"', '"left"'))).toThrow(
      /^dev-checks\.json: .*left/su,
    );
  });
});

describe("the checks a package runs", () => {
  it.each([
    ["by its tag", 'tags: ["library"]\n', ["lint", "coverage"]],
    ["none, by another tag", 'tags: ["tool"]\n', []],
    ["none, with no tags", 'layer: "library"\n', []],
    ["its own", 'tasks:\n  sizes:\n    command: "node"\n', ["sizes"]],
    ["its own, by a script", 'tasks:\n  sizes:\n    script: "a && b"\n', ["sizes"]],
    ["none that's in a comment", 'tasks:\n  # sizes:\n  #   command: "node"\n', []],
    [
      "but those it leaves out",
      'tags: ["library"]\nworkspace:\n  inheritedTasks:\n    exclude: ["lint"]\n',
      ["coverage"],
    ],
    [
      "but those it doesn't take",
      'tags: ["library"]\nworkspace:\n  inheritedTasks:\n    include: ["lint"]\n',
      ["lint"],
    ],
  ])("%s", (_, own, expected) => {
    // Act, Assert
    expect(runs(own, SHARED)).toStrictEqual(expected);
  });

  // Moon makes such a task `noop` and passes it, so `pnpm check` would be green with nothing run.
  it("aren't one that only adds inputs, once its tag is lost", () => {
    // Arrange
    const own = 'tasks:\n  coverage:\n    inputs: ["/a"]\n';

    // Act, Assert
    expect(runs(`tags: ["library"]\n${own}`, SHARED)).toStrictEqual(["lint", "coverage"]);
    expect(runs(own, SHARED)).toStrictEqual([]);
  });
});

describe("the checks a package runs, where a command is none or noop", () => {
  // Turned off for every package at once (cl-rp1/443#1, cl-rv1/442#1).
  it("aren't a shared one with no command, or noop, unless the package has its own", () => {
    // Arrange
    const SIZES = 'tags: ["library"]\ntasks:\n  lint:\n    command: "mine"\n';

    // Act, Assert
    for (const off of [
      '    command: "noop"\n',
      '    command: "noop now"\n',
      '    command: " "\n',
      "",
    ]) {
      const shared = SHARED.replace('    command: "oxlint"\n', off);
      expect(runs('tags: ["library"]\n', shared)).toStrictEqual(["coverage"]);
      expect(runs(SIZES, shared)).toStrictEqual(["lint", "coverage"]);
    }
  });

  it("aren't one it turns to noop", () => {
    // Act, Assert
    expect(runs('tags: ["library"]\ntasks:\n  lint:\n    command: "noop"\n', SHARED)).toStrictEqual(
      ["coverage"],
    );
  });
});

describe("a form of moon's that isn't one of those read is refused, by its file and line", () => {
  it.each([
    ["tags a line each", "tags:\n  - library\n", "tags:"],
    ["the file in braces", '{ tags: ["library"] }\n', '{ tags: ["library"] }'],
    ["a word of moon's not looked at", "dependsOn: []\n", "dependsOn: []"],
    ["a task's name in quotes", 'tasks:\n  "lint":\n    command: "noop"\n', '"lint":'],
    ["a task further in", 'tasks:\n    lint:\n      command: "noop"\n', "lint:"],
    ["a command further in", 'tasks:\n  lint:\n      command: "noop"\n', 'command: "noop"'],
    ["a command with no quotes", "tasks:\n  lint:\n    command: noop\n", "command: noop"],
    ["a task that takes another's", 'tasks:\n  lint:\n    extends: "a"\n', 'extends: "a"'],
    [
      "an option that can turn it off",
      'tasks:\n  lint:\n    options:\n      os: "windows"\n',
      'os: "windows"',
    ],
    ["options in braces", 'tasks:\n  lint:\n    options: { os: "linux" }\n', "options: {"],
    ["a line ended as Windows does", 'tasks:\r\n  lint:\r\n    command: "noop"\r\n', "tasks:"],
  ])("%s", (_, own, line) => {
    // Act, Assert
    expect(() => runs(own, SHARED)).toThrow(`packages/one/moon.yml has a line`);
    expect(() => runs(own, SHARED)).toThrow(`: "${line}`);
  });

  it("as is a shared file that isn't by tags, or says no way", () => {
    // Act, Assert
    expect(() => runs("", SHARED.replace("tags", "layers"))).toThrow(
      ".moon/tasks/checks.yml has a line",
    );
    expect(() => runs("", 'tasks:\n  lint:\n    command: "a"\n')).toThrow(/which tags/u);
  });

  it("and tags that are a list broken off, or a task a package renames", () => {
    // Act, Assert
    expect(() => runs('tags: ["library",\n', SHARED)).toThrow(/tags isn't written/u);

    // Arrange
    const own = 'tags: ["library"]\nworkspace:\n  inheritedTasks:\n    rename:\n      lint: "a"\n';

    // Act, Assert
    expect(() => runs(own, SHARED)).toThrow(/renamed/u);
  });
});

describe("a form that isn't read is refused", () => {
  it("but not a comment, an empty line, or an option that's known", () => {
    // Arrange
    const own =
      '# why\ntags: ["library"]\n\ntasks:\n  # one\n  sizes:\n    # two\n    command: "node"\n    options:\n      cache: false\n';

    // Act, Assert
    expect(runs(own, SHARED)).toStrictEqual(["lint", "coverage", "sizes"]);
  });
});

// A package moon is told to leave out loses every check, and its own file still says it has them.
describe("moon's projects", () => {
  const WORKSPACE = ".moon/workspace.yml";
  it.each([
    ["fewer packages", '"packages/*"', '"packages/store-*"'],
    ["the root under another folder", 'root: "."', 'root: "docs"'],
    ["none said", "projects:", "others:"],
    ["all in braces", "projects:", "projects: {}\nothers:"],
  ])("are refused where they aren't every package and the root: %s", (_, from, to) => {
    // Act, Assert
    expect(() => saidOf(changed(WORKSPACE, from, to))).toThrow(`${WORKSPACE} has other projects`);
  });

  it("are right last in their file, or with a comment in them", () => {
    // Arrange
    const last = 'projects:\n  globs:\n    # all\n    - "packages/*"\n  sources:\n    root: "."\n';

    // Act, Assert
    expect(saidOf({ ...OURS, [WORKSPACE]: last })).toStrictEqual([]);
  });
});
