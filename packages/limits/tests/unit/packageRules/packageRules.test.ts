import { describe, expect, it } from "vitest";
import { z } from "zod";
import { packageRulesRun, USAGE } from "../../../src/packageRules/command.ts";
import type { PackageRule } from "../../../src/packageRules/rules.ts";
import { packageNameSchema } from "../../../src/limitsApproved/check.ts";
import type { Ports } from "../../../src/ports.ts";
import { repoPathSchema } from "../../../src/report.ts";
import { fakePorts, fakePortsAt } from "../../helpers/fakePorts.ts";

/** package-rules (slice-031b, case 2): each package.json held to its row, over a repo stood in. */

const rule = (name: unknown, ...uses: readonly unknown[]): PackageRule => ({
  name: packageNameSchema.parse(name),
  folder: repoPathSchema.parse(`packages/${String(name)}`),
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

/** The check over packages whose package.json's are `manifests`, by folder, each named for it unless it says; and the root's. */
const checked = (manifests: unknown, rules = RULES, root: object = {}) => {
  const files = Object.entries(z.looseObject({}).parse(manifests)).map(([folder, manifest]) => [
    `packages/${folder}/package.json`,
    JSON.stringify({ name: folder, ...z.looseObject({}).parse(manifest) }),
  ]);
  return packageRulesRun(
    [],
    fakePortsAt(
      fakePorts({
        "package.json": JSON.stringify({ name: "root", ...root }),
        ...z.looseObject({}).parse(Object.fromEntries(files)),
      }),
    ),
    rules,
  );
};
const linesOf = (argv: readonly unknown[], ports: Ports) =>
  packageRulesRun(argv, fakePortsAt(ports), RULES).lines;

describe("package-rules, passing", () => {
  it("passes each package with what its row names, the tests' settings and what's from outside", () => {
    expect(checked(RIGHT)).toStrictEqual({
      exit: 0,
      counts: [],
      lines: ["package-rules ✓: 3 packages, each as its row says"],
    });
  });
});

const refusals: readonly (readonly [what: unknown, manifests: object, ...lines: unknown[]])[] = [
  [
    "one its row hasn't",
    { ...RIGHT, facts: { dependencies: { json: HERE } } },
    "✗ packages/facts depends on json, which its row in PACKAGE_RULES hasn't",
  ],
  [
    "one its row hasn't, by a version in place of the workspace",
    { ...RIGHT, facts: { dependencies: { json: "1.0.0" } } },
    "✗ packages/facts depends on json, which its row in PACKAGE_RULES hasn't",
    "✗ packages/facts has json by 1.0.0: one of ours is by workspace:*",
  ],
  [
    "one its row hasn't, by a path",
    { ...RIGHT, facts: { dependencies: { other: "link:../json" } } },
    "✗ packages/facts depends on other, which its row in PACKAGE_RULES hasn't",
    "✗ packages/facts has other by link:../json: one of ours is by workspace:*",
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
  it.each(refusals)("refuses %s", (_what, manifests, ...lines) => {
    expect(checked(manifests)).toStrictEqual({
      exit: 1,
      counts: [],
      lines: [...lines, `package-rules ✗: ${String(lines.length)} refused`],
    });
  });

  it("refuses a package.json that can't be read, git that can't list, and a second root", () => {
    expect(
      linesOf([], fakePorts({ "package.json": "{}", "packages/facts/package.json": "{" })),
    ).toStrictEqual([
      "✗ packages/facts/package.json: not JSON",
      "✗ package.json: not as it should be: name Invalid input: expected string, received undefined",
    ]);
    expect(linesOf([], fakePorts({}, "git can't"))).toStrictEqual([
      "✗ git couldn't list the root's files",
    ]);
    expect(linesOf(["a", "b"], fakePorts({}))).toStrictEqual([USAGE]);
  });
});

describe("package-rules, one of ours", () => {
  it("refuses one its row has by anything but workspace:*, for its tests alone too", () => {
    // Arrange
    const byVersion = { dependencies: { facts: "workspace:^" }, ...PRESET };
    const byPath = { devDependencies: { "dalbo-vitest-preset": "link:../vitest-preset" } };

    // Act
    const { lines } = checked({ ...RIGHT, json: byVersion, facts: byPath });

    // Assert
    expect(lines).toStrictEqual([
      "✗ packages/facts has dalbo-vitest-preset by link:../vitest-preset: one of ours is by workspace:*",
      "✗ packages/json has facts by workspace:^: one of ours is by workspace:*",
      "package-rules ✗: 2 refused",
    ]);
  });
});

describe("package-rules, a library's version", () => {
  it("refuses a library at two versions, naming where each is, the root's among them", () => {
    // Arrange
    const facts = { dependencies: { zod: "4.6.8" }, devDependencies: { vitest: "5.1.2" } };

    // Act
    const { lines } = checked({ ...RIGHT, facts }, RULES, {
      devDependencies: { vitest: "^5.1.2", oxlint: "1.98.0" },
    });

    // Assert
    expect(lines).toStrictEqual([
      "✗ vitest is at 2 versions: ^5.1.2 in the root; 5.1.2 in packages/facts: give it one",
      "✗ zod is at 2 versions: 4.6.8 in packages/facts; 4.6.7 in packages/json: give it one",
      "package-rules ✗: 2 refused",
    ]);
  });
});

describe("package-rules, a ring", () => {
  it("names each ring in the rules once, however it's come to, and what only leads to one isn't in it", () => {
    // Arrange
    const rules = [rule("dalbo", "facts"), rule("json", "facts"), rule("facts", "json")];
    const manifests = {
      facts: { dependencies: { json: HERE } },
      json: { dependencies: { facts: HERE } },
      dalbo: { dependencies: { facts: HERE } },
    };

    // Act
    const { lines } = checked(manifests, rules);

    // Assert
    expect(lines).toStrictEqual([
      "✗ a ring in PACKAGE_RULES: facts → json → facts: one of them has to stop using the next",
      "package-rules ✗: 1 refused",
    ]);
  });

  it("names one of three, and a package that uses itself, and none by way of one with no row", () => {
    // Arrange
    const rules = [
      rule("a", "b"),
      rule("b", "c"),
      rule("c", "a"),
      rule("own", "own"),
      rule("lone", "gone"),
    ];
    const manifests = Object.fromEntries(
      rules.map(({ name, uses }) => [
        name,
        { dependencies: Object.fromEntries(uses.map((used) => [used, HERE])) },
      ]),
    );

    // Act
    const { lines } = checked(manifests, rules);

    // Assert
    expect(lines.slice(0, 2)).toStrictEqual([
      "✗ a ring in PACKAGE_RULES: a → b → c → a: one of them has to stop using the next",
      "✗ a ring in PACKAGE_RULES: own → own: one of them has to stop using the next",
    ]);
  });
});
