import { describe, expect, it } from "vitest";
import { checkedPackageSchema } from "../../../src/daily/devCheck.contract.ts";
import { type DevCheckFiles, placesIn } from "../../../src/daily/devCheckFiles.ts";

/** How moon's files are read for where each check runs (slice-038a, Design 8), on files made up here. */

const SHARED = `inheritedBy:
  tags: ["library"]
tasks:
  lint:
    command: "oxlint"
  coverage:
    command: "vitest"
`;

type Text = DevCheckFiles["packageJson"];
/** Which of lint, coverage and sizes one package runs, its moon.yml as given. */
const runs = (own: Text, shared: readonly Text[] = [SHARED]) => {
  const places = placesIn({ shared, own: new Map([[checkedPackageSchema.parse("one"), own]]) });
  return (["lint", "coverage", "sizes"] as const).filter((check) => places[check].length > 0);
};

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
    ["tags a line each", "tags:\n  - library\n", [SHARED], /tags isn't written/u],
    [
      "a task renamed",
      'tags: ["library"]\nworkspace:\n  inheritedTasks:\n    rename:\n      lint: "linted"\n',
      [SHARED],
      /renamed/u,
    ],
    ["shared by no tag", 'tags: ["library"]\n', [SHARED.replace("tags", "layers")], /which tags/u],
  ])("%s", (_, own, shared, said) => {
    expect(() => runs(own, shared)).toThrow(said);
  });
});
