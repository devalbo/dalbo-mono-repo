import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { devCheckPlacesSchema } from "../../../src/daily/devCheck.contract.ts";
import { type DevCheckFiles, placesIn } from "../../../src/daily/devCheckFiles.ts";
import { changed, OURS, saidOf, scripted } from "./asked.ts";

/** How moon's files are read for where each check runs (slice-038a, Design 8), on files made up here. */

const SHARED = `inheritedBy:
  tags: ["library"]
tasks:
  lint:
    command: "oxlint"
  coverage:
    command: "vitest"
`;

type Text = DevCheckFiles[string];
/** Which of lint, coverage and sizes one package runs, its moon.yml as given. */
const runs = (own: Text, shared: Text = SHARED) => {
  const root = 'tasks:\n  format:\n    command: "oxfmt"\n';
  const places = placesIn({
    "moon.yml": root,
    ".moon/tasks/checks.yml": shared,
    "packages/one/moon.yml": own,
  });
  return (["lint", "coverage", "sizes"] as const).filter((check) => places[check] !== undefined);
};

describe("dev-checks.json", () => {
  it("is what moon's files say", () => {
    const kept = devCheckPlacesSchema.parse(JSON.parse(OURS["dev-checks.json"] ?? ""));
    expect(kept, "to write it again, and then read its diff: pnpm dev-checks:write").toEqual(
      placesIn(OURS),
    );
  });

  // A whole record of the list would fail to parse there, and name nothing (cl-rp1/423#1).
  it("has a check that runs nowhere named, by either of the two", () => {
    const { seams: _seams, ...kept } = devCheckPlacesSchema.parse(
      JSON.parse(OURS["dev-checks.json"] ?? ""),
    );
    expect(saidOf({ ...OURS, "dev-checks.json": JSON.stringify(kept) })).toEqual([
      "runs-elsewhere seams dalbo new",
    ]);
    expect(saidOf(changed("packages/dalbo/moon.yml", "\n  seams:\n", "\n  seam:\n"))).toEqual([
      "no-task seams",
      "runs-elsewhere seams dalbo gone",
      "task-not-listed seam",
    ]);
  });
});

describe("a name dev-checks.json has and the list hasn't", () => {
  // As a check renamed in the list alone leaves it: a parse that failed would name neither it nor where.
  it("is said with the rest, where moon's files have it", () => {
    const files = changed("moon.yml", "\n  sizes:\n", "\n  size:\n");
    expect(saidOf(changed("dev-checks.json", '"sizes"', '"size"', files))).toEqual([
      "no-task sizes",
      "task-not-listed size",
    ]);
  });

  it("is refused by name, where nothing else has it", () => {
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
    expect(runs(own)).toEqual(expected);
  });

  // Moon makes such a task `noop` and passes it, so `pnpm check` would be green with nothing run.
  it("aren't one that only adds inputs, once its tag is lost", () => {
    const own = 'tasks:\n  coverage:\n    inputs: ["/a"]\n';
    expect(runs(`tags: ["library"]\n${own}`)).toEqual(["lint", "coverage"]);
    expect(runs(own)).toEqual([]);
  });

  // Turned off for every package at once (cl-rp1/443#1, cl-rv1/442#1).
  it("aren't a shared one with no command, or noop, unless the package has its own", () => {
    const SIZES = 'tags: ["library"]\ntasks:\n  lint:\n    command: "mine"\n';
    for (const off of [
      '    command: "noop"\n',
      '    command: "noop now"\n',
      '    command: " "\n',
      "",
    ]) {
      const shared = SHARED.replace('    command: "oxlint"\n', off);
      expect(runs('tags: ["library"]\n', shared)).toEqual(["coverage"]);
      expect(runs(SIZES, shared)).toEqual(["lint", "coverage"]);
    }
  });

  it("aren't one it turns to noop", () => {
    expect(runs('tags: ["library"]\ntasks:\n  lint:\n    command: "noop"\n')).toEqual(["coverage"]);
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
    expect(() => runs(own)).toThrow(`packages/one/moon.yml has a line`);
    expect(() => runs(own)).toThrow(`: "${line}`);
  });

  it("as is a shared file that isn't by tags, or says no way", () => {
    expect(() => runs("", SHARED.replace("tags", "layers"))).toThrow(
      ".moon/tasks/checks.yml has a line",
    );
    expect(() => runs("", 'tasks:\n  lint:\n    command: "a"\n')).toThrow(/which tags/u);
  });

  it("and tags that are a list broken off, or a task a package renames", () => {
    expect(() => runs('tags: ["library",\n')).toThrow(/tags isn't written/u);
    const own = 'tags: ["library"]\nworkspace:\n  inheritedTasks:\n    rename:\n      lint: "a"\n';
    expect(() => runs(own)).toThrow(/renamed/u);
  });

  it("but not a comment, an empty line, or an option that's known", () => {
    const own =
      '# why\ntags: ["library"]\n\ntasks:\n  # one\n  sizes:\n    # two\n    command: "node"\n    options:\n      cache: false\n';
    expect(runs(own)).toEqual(["lint", "coverage", "sizes"]);
  });
});

describe("this repo's own moon files", () => {
  const ROOT = join(import.meta.dirname, "..", "..", "..", "..", "..");

  it("have the root's held to the forms too", () => {
    expect(() => saidOf(changed("moon.yml", "\ntasks:\n", "\ntasks: # why\n"))).toThrow(
      "moon.yml has a line",
    );
  });

  // A package moon is told to leave out loses every check, and its own file still says it has them (cl-rp1/443#3).
  it("are of every package, none left out of moon's projects", () => {
    const text = readFileSync(join(ROOT, ".moon/workspace.yml"), "utf8");
    const projects = /^projects:\n(?<lines>(?: .*\n)*)/mu.exec(text)?.groups?.["lines"];
    expect(projects).toBe('  globs:\n    - "packages/*"\n  sources:\n    root: "."\n');
    expect(text.match(/^\S*projects\S*:/gmu)).toHaveLength(1);
  });
});

describe("a script that runs moon", () => {
  // `check` has only ever used `run` (cl-rv1/440#2).
  it("is read the same by `moon exec` as by `moon run`", () => {
    const exec = scripted("check", (was) => was.replace("moon run", "moon exec"));
    expect(saidOf(exec)).toEqual([]);
    expect(saidOf(scripted("check", (was) => was.replace(":lint", ":lints"), exec))).toEqual([
      "in-one-alone check:all lint",
      "script-names-no-check check lints",
    ]);
  });
});
