import { describe, expect, it } from "vitest";
import { devCheckPlacesSchema } from "../../../src/daily/devCheck.contract.ts";
import { type DevCheckFiles, placesIn } from "../../../src/daily/devCheckFiles.ts";
import { changed, OURS, saidOf } from "./asked.ts";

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

  it("aren't one it turns to noop", () => {
    expect(runs('tags: ["library"]\ntasks:\n  lint:\n    command: "noop"\n')).toEqual(["coverage"]);
  });
});

describe("a form of moon's this doesn't read is refused, never passed over", () => {
  it.each([
    ["tags a line each", "tags:\n  - library\n", SHARED, /tags isn't written/u],
    [
      "a task renamed",
      'tags: ["library"]\nworkspace:\n  inheritedTasks:\n    rename:\n      lint: "linted"\n',
      SHARED,
      /renamed/u,
    ],
    ["shared by no tag", 'tags: ["library"]\n', SHARED.replace("tags", "layers"), /which tags/u],
  ])("%s", (_, own, shared, said) => {
    expect(() => runs(own, shared)).toThrow(said);
  });
});
