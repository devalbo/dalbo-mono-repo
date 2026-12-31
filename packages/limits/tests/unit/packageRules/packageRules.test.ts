import { describe, expect, it } from "vitest";
import type { FoundIn } from "dalbo-brands";

import { packageRulesRun, USAGE } from "#src/packageRules/command.ts";

import type { Ports } from "#src/reading/ports.ts";
import type { Argv } from "#src/report.ts";
import { fakePorts, fakePortsAt } from "#tests/helpers/fakePorts.ts";
import { builtRule, rule } from "#tests/helpers/packageRule.ts";
import type { Words } from "#tests/helpers/written.ts";
import { keptNowhere } from "#tests/helpers/written.ts";

/** package-rules (slice-031b, case 2): each package.json held to its row, over a repo stood in. */

const RULES = [rule("facts"), rule("json", "facts"), rule("dalbo", "facts", "json")];
const HERE = "workspace:*";
const PRESET = { devDependencies: { "dalbo-vitest-preset": HERE } };
const RIGHT = {
  facts: { dependencies: { zod: "4.6.7" }, ...PRESET },
  json: { dependencies: { facts: HERE, zod: "4.6.7" }, ...PRESET },
  dalbo: { dependencies: { facts: HERE, json: HERE }, ...PRESET },
};

/** A package.json as a test writes it: its name, or packages and their versions under a field. */
type Manifest = Readonly<Record<PropertyKey, Words | Readonly<Record<PropertyKey, Words>>>>;
type Manifests = Readonly<Record<PropertyKey, Manifest>>;

/** The check over packages whose package.json's are `manifests`, by folder, each named for it unless it says; and the root's. */
const checked = (manifests: Manifests, rules: typeof RULES, root: Manifest) => {
  const files = Object.fromEntries(
    Object.entries(manifests).map(([folder, manifest]) => [
      `packages/${folder}/package.json`,
      JSON.stringify({ name: folder, ...manifest }),
    ]),
  );
  const ports = fakePorts(
    {
      "package.json": JSON.stringify({ name: "root", ...root }),
      ...files,
    },
    "git lists them",
  );
  return packageRulesRun([], fakePortsAt(ports, keptNowhere()), rules);
};
const linesOf = async (argv: Argv, ports: Ports) => {
  const { lines } = await packageRulesRun(argv, fakePortsAt(ports, keptNowhere()), RULES);
  return lines;
};

describe("package-rules, passing", () => {
  it("passes each package with what its row names, the tests' settings and what's from outside", async () => {
    // Act, Assert
    await expect(checked(RIGHT, RULES, {})).resolves.toStrictEqual({
      exit: 0,
      counts: [],
      lines: ["package-rules ✓: 3 packages, each as its row says"],
    });
  });
});

/** A repo that's refused: for what, what's counted, and each line said. */
interface Refused {
  readonly what: Words;
  readonly manifests: Manifests;
  readonly counted: readonly FoundIn[];
  readonly lines: readonly Words[];
}
const USED: FoundIn = { of: "used-and-not-in-its-row", in: "packages/facts" };
const BY: FoundIn = { of: "not-by-workspace", in: "packages/facts" };
const refusals: readonly Refused[] = [
  {
    what: "one its row hasn't",
    manifests: { ...RIGHT, facts: { dependencies: { json: HERE } } },
    counted: [USED],
    lines: ["✗ packages/facts depends on json, which its row in PACKAGE_RULES hasn't"],
  },
  {
    what: "one its row hasn't, by a version in place of the workspace",
    manifests: { ...RIGHT, facts: { dependencies: { json: "1.0.0" } } },
    counted: [BY, USED],
    lines: [
      "✗ packages/facts depends on json, which its row in PACKAGE_RULES hasn't",
      "✗ packages/facts has json by 1.0.0: one of ours is by workspace:*",
    ],
  },
  {
    what: "one its row hasn't, by a path",
    manifests: { ...RIGHT, facts: { dependencies: { other: "link:../json" } } },
    counted: [BY, USED],
    lines: [
      "✗ packages/facts depends on other, which its row in PACKAGE_RULES hasn't",
      "✗ packages/facts has other by link:../json: one of ours is by workspace:*",
    ],
  },
  {
    what: "one its row hasn't, as a peer",
    manifests: { ...RIGHT, facts: { peerDependencies: { json: HERE } } },
    counted: [USED],
    lines: ["✗ packages/facts depends on json, which its row in PACKAGE_RULES hasn't"],
  },
  {
    what: "one its row has and it hasn't",
    manifests: { ...RIGHT, json: {} },
    counted: [{ of: "in-its-row-and-not-used", in: "packages/json" }],
    lines: ["✗ packages/json doesn't depend on facts, which its row in PACKAGE_RULES has"],
  },
  {
    what: "another for its tests alone",
    manifests: { ...RIGHT, facts: { devDependencies: { json: HERE } } },
    counted: [{ of: "for-its-tests-alone", in: "packages/facts" }],
    lines: ["✗ packages/facts has json in devDependencies: only dalbo-vitest-preset may be there"],
  },
  {
    what: "a package with no row",
    manifests: { ...RIGHT, extra: {} },
    counted: [{ of: "no-row", in: "packages/extra" }],
    lines: ["✗ packages/extra (extra) has no row in PACKAGE_RULES"],
  },
  {
    what: "a package where its row doesn't say",
    manifests: { facts: RIGHT.facts, json: RIGHT.json, moved: { name: "dalbo", ...RIGHT.dalbo } },
    counted: [{ of: "not-in-its-folder", in: "packages/moved" }],
    lines: ["✗ dalbo is in packages/moved, and its row in PACKAGE_RULES says packages/dalbo"],
  },
  {
    what: "a row with no package",
    manifests: { facts: RIGHT.facts, json: RIGHT.json },
    counted: [{ of: "row-with-no-package", in: "packages/dalbo" }],
    lines: ["✗ PACKAGE_RULES has dalbo, and no package is in packages/dalbo"],
  },
];

describe("package-rules, refusing", () => {
  it.each(refusals)("refuses $what", async ({ manifests, counted, lines }) => {
    // Act, Assert
    await expect(checked(manifests, RULES, {})).resolves.toStrictEqual({
      exit: 1,
      counts: counted.map((each) => ({ ...each, many: 1, needsApproval: false })),
      lines: [...lines, `package-rules ✗: ${String(lines.length)} refused`],
    });
  });

  it("refuses a package.json that can't be read, git that can't list, and a second root", async () => {
    // Act, Assert
    await expect(
      linesOf(
        [],
        fakePorts({ "package.json": "{}", "packages/facts/package.json": "{" }, "git lists them"),
      ),
    ).resolves.toStrictEqual([
      "✗ packages/facts/package.json: not JSON",
      "✗ package.json: not as it should be: name Invalid input: expected string, received undefined",
    ]);
    await expect(linesOf([], fakePorts({}, "git can't"))).resolves.toStrictEqual([
      "✗ git couldn't list the root's files",
    ]);
    await expect(linesOf(["a", "b"], fakePorts({}, "git lists them"))).resolves.toStrictEqual([
      USAGE,
    ]);
  });
});

describe("package-rules, a package that's built", { tags: ["slice:078"] }, () => {
  const rules = [rule("facts"), rule("json", "facts"), builtRule("dalbo", "facts", "json")];
  const { "dalbo-vitest-preset": preset } = PRESET.devDependencies;
  const tests = { "dalbo-vitest-preset": preset };

  it("passes with ours in devDependencies, where its build has them", async () => {
    // Arrange
    const dalbo = {
      dependencies: { zod: "4.6.7" },
      devDependencies: { facts: HERE, json: HERE, ...tests },
    };

    // Act
    const { exit } = await checked({ ...RIGHT, dalbo }, rules, {});

    // Assert
    expect(exit).toBe(0);
  });

  it("refuses one of ours installed with it, and one its row has that it hasn't", async () => {
    // Arrange
    const dalbo = { dependencies: { facts: HERE }, devDependencies: { json: HERE, ...tests } };

    // Act
    const { lines } = await checked({ ...RIGHT, dalbo }, rules, {});

    // Assert
    expect(lines).toStrictEqual([
      "✗ packages/dalbo doesn't depend on facts, which its row in PACKAGE_RULES has",
      "✗ packages/dalbo is built with facts inside it: it goes in devDependencies, or no other repo can install it",
      "package-rules ✗: 2 refused",
    ]);
  });
});

describe("package-rules, one of ours", () => {
  it("refuses one its row has by anything but workspace:*, for its tests alone too", async () => {
    // Arrange
    const byVersion = { dependencies: { facts: "workspace:^" }, ...PRESET };
    const byPath = { devDependencies: { "dalbo-vitest-preset": "link:../vitest-preset" } };

    // Act
    const { lines } = await checked({ ...RIGHT, json: byVersion, facts: byPath }, RULES, {});

    // Assert
    expect(lines).toStrictEqual([
      "✗ packages/facts has dalbo-vitest-preset by link:../vitest-preset: one of ours is by workspace:*",
      "✗ packages/json has facts by workspace:^: one of ours is by workspace:*",
      "package-rules ✗: 2 refused",
    ]);
  });
});

describe("package-rules, a library's version", () => {
  it("refuses a library at two versions, naming where each is, the root's among them", async () => {
    // Arrange
    const facts = { dependencies: { zod: "4.6.8" }, devDependencies: { vitest: "5.1.2" } };

    // Act
    const { lines, counts } = await checked({ ...RIGHT, facts }, RULES, {
      devDependencies: { vitest: "^5.1.2", oxlint: "1.98.0" },
    });

    // Assert
    expect(lines).toStrictEqual([
      "✗ vitest is at 2 versions: ^5.1.2 in the root; 5.1.2 in packages/facts: give it one",
      "✗ zod is at 2 versions: 4.6.8 in packages/facts; 4.6.7 in packages/json: give it one",
      "package-rules ✗: 2 refused",
    ]);
    expect(counts).toStrictEqual([
      { of: "versions of vitest", in: ".", many: 1, needsApproval: false },
      { of: "versions of zod", in: ".", many: 1, needsApproval: false },
    ]);
  });
});

describe("package-rules, a ring", () => {
  it("names each ring in the rules once, however it's come to, and what only leads to one isn't in it", async () => {
    // Arrange
    const rules = [rule("dalbo", "facts"), rule("json", "facts"), rule("facts", "json")];
    const manifests = {
      facts: { dependencies: { json: HERE } },
      json: { dependencies: { facts: HERE } },
      dalbo: { dependencies: { facts: HERE } },
    };

    // Act
    const { lines, counts } = await checked(manifests, rules, {});

    // Assert
    expect(lines).toStrictEqual([
      "✗ a ring in PACKAGE_RULES: facts → json → facts: one of them has to stop using the next",
      "package-rules ✗: 1 refused",
    ]);
    expect(counts).toStrictEqual([
      { of: "ring", in: "packages/facts", many: 1, needsApproval: false },
    ]);
  });
});

describe("package-rules, more than one ring", () => {
  it("names one of three, and a package that uses itself, and none by way of one with no row", async () => {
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
    const { lines } = await checked(manifests, rules, {});

    // Assert
    expect(lines.slice(0, 2)).toStrictEqual([
      "✗ a ring in PACKAGE_RULES: a → b → c → a: one of them has to stop using the next",
      "✗ a ring in PACKAGE_RULES: own → own: one of them has to stop using the next",
    ]);
  });
});
