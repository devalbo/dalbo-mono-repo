import { describe, expect, it } from "vitest";
import { packageRulesRun, USAGE } from "../../../src/packageRules/command.ts";
import type { PackageRule } from "../../../src/packageRules/rules.ts";
import { packageNameSchema } from "../../../src/limitsApproved/check.ts";
import type { Ports } from "../../../src/ports.ts";
import { repoPathSchema } from "../../../src/report.ts";
import { fakePorts, fakePortsAt } from "../../helpers/fakePorts.ts";

/** package-rules (slice-031b, case 2): each package.json held to its row, over a repo stood in. */

const rule = (name: string, ...uses: readonly string[]): PackageRule => ({
  name: packageNameSchema.parse(name),
  folder: repoPathSchema.parse(`packages/${name}`),
  uses: uses.map((used) => packageNameSchema.parse(used)),
  node: false,
});
const RULES = [rule("facts"), rule("json", "facts"), rule("dalbo", "facts", "json")];
const HERE = "workspace:*";
const PRESET = { devDependencies: { "dalbo-vitest-preset": HERE } };
const RIGHT = {
  facts: { dependencies: { zod: "4.6.7" }, ...PRESET },
  json: { dependencies: { facts: HERE, zod: "4.6.7" }, ...PRESET },
  dalbo: { dependencies: { facts: HERE, json: HERE }, ...PRESET },
};

/** The check over packages whose package.json's are `manifests`, by folder; each named for it unless it says. */
const checked = (manifests: Readonly<Record<string, object>>) => {
  const files: Record<string, string> = {};
  for (const [folder, manifest] of Object.entries(manifests)) {
    files[`packages/${folder}/package.json`] = JSON.stringify({ name: folder, ...manifest });
  }
  return packageRulesRun([], fakePortsAt(fakePorts(files)), RULES);
};
const linesOf = (argv: readonly string[], ports: Ports) =>
  packageRulesRun(argv, fakePortsAt(ports), RULES).lines;

describe("package-rules, passing", () => {
  it("passes each package with what its row names, the tests' settings and what's from outside", () => {
    expect(checked(RIGHT)).toStrictEqual({
      passed: true,
      lines: ["package-rules ✓: 3 packages, each as its row says"],
    });
  });
});

const refusals: readonly (readonly [string, object, string])[] = [
  [
    "one its row hasn't",
    { ...RIGHT, facts: { dependencies: { json: HERE } } },
    "✗ packages/facts depends on json, which its row in PACKAGE_RULES hasn't",
  ],
  [
    "one its row hasn't, by a version in place of the workspace",
    { ...RIGHT, facts: { dependencies: { json: "1.0.0" } } },
    "✗ packages/facts depends on json, which its row in PACKAGE_RULES hasn't",
  ],
  [
    "one its row hasn't, by a path",
    { ...RIGHT, facts: { dependencies: { other: "link:../json" } } },
    "✗ packages/facts depends on other, which its row in PACKAGE_RULES hasn't",
  ],
  [
    "one its row hasn't, as a peer",
    { ...RIGHT, facts: { peerDependencies: { json: HERE } } },
    "✗ packages/facts depends on json, which its row in PACKAGE_RULES hasn't",
  ],
  [
    "one its row has and it hasn't",
    { ...RIGHT, json: {} },
    "✗ packages/json doesn't depend on facts, which its row in PACKAGE_RULES has",
  ],
  [
    "another for its tests alone",
    { ...RIGHT, facts: { devDependencies: { json: HERE } } },
    "✗ packages/facts has json in devDependencies: only dalbo-vitest-preset may be there",
  ],
  [
    "a package with no row",
    { ...RIGHT, extra: {} },
    "✗ packages/extra (extra) has no row in PACKAGE_RULES",
  ],
  [
    "a package where its row doesn't say",
    { facts: RIGHT.facts, json: RIGHT.json, moved: { name: "dalbo", ...RIGHT.dalbo } },
    "✗ dalbo is in packages/moved, and its row in PACKAGE_RULES says packages/dalbo",
  ],
  [
    "a row with no package",
    { facts: RIGHT.facts, json: RIGHT.json },
    "✗ PACKAGE_RULES has dalbo, and no package is in packages/dalbo",
  ],
];

describe("package-rules, refusing", () => {
  it.each(refusals)("refuses %s", (_what, manifests, line) => {
    expect(checked({ ...manifests })).toStrictEqual({
      passed: false,
      lines: [line, "package-rules ✗: 1 refused"],
    });
  });

  it("refuses a package.json that can't be read, git that can't list, and a second root", () => {
    expect(linesOf([], fakePorts({ "packages/facts/package.json": "{" }))).toStrictEqual([
      "✗ packages/facts/package.json: not JSON",
    ]);
    expect(linesOf([], fakePorts({}, "git can't"))).toStrictEqual([
      "✗ git couldn't list the root's files",
    ]);
    expect(linesOf(["a", "b"], fakePorts({}))).toStrictEqual([USAGE]);
  });
});
