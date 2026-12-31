import { describe, expect, it } from "vitest";
import { packageRulesRun } from "#src/packageRules/command.ts";
import type { PackageRule } from "#src/packageRules/rules.ts";
import { type FakeFiles, fakePorts, fakePortsAt } from "#tests/helpers/fakePorts.ts";
import { rule } from "#tests/helpers/packageRule.ts";
import { keptNowhere } from "#tests/helpers/written.ts";

/** What faults planted in slice-023e's three lines of package-rules got by, at de893f73 (cl-rv1). */

const HERE = "workspace:*";
const linesOf = async (files: FakeFiles, rules: readonly PackageRule[]) => {
  const { lines } = await packageRulesRun(
    [],
    fakePortsAt(
      fakePorts({ "package.json": '{ "name": "root" }', ...files }, "git lists them"),
      keptNowhere(),
    ),
    rules,
  );
  return lines;
};

/** Package `a` as given, beside `b`, which has zod 4.6.7. */
const besideB = async (a: Readonly<Record<PropertyKey, FakeFiles>>) => {
  const [line] = await linesOf(
    {
      "packages/a/package.json": JSON.stringify({ name: "a", ...a }),
      "packages/b/package.json": JSON.stringify({ name: "b", dependencies: { zod: "4.6.7" } }),
    },
    [rule("a"), rule("b")],
  );
  return line;
};
const AT_TWO = "✗ zod is at 2 versions: 4.6.8 in packages/a; 4.6.7 in packages/b: give it one";

describe("package-rules, a library's version", () => {
  it.each(["optionalDependencies", "peerDependencies"])("is looked for in %s", async (kind) => {
    // Act
    const line = await besideB({ [kind]: { zod: "4.6.8" } });

    // Assert
    expect(line).toBe(AT_TWO);
  });

  it("names a package once that has it twice, for its tests too", async () => {
    // Act
    const line = await besideB({
      peerDependencies: { zod: "4.6.8" },
      devDependencies: { zod: "4.6.8" },
    });

    // Assert
    expect(line).toBe(AT_TWO);
  });
});

describe("package-rules, a ring", () => {
  it("is found by a package's second use, where its first leads nowhere", async () => {
    // Arrange
    const rules = [rule("a", "leaf", "b"), rule("b", "a"), rule("leaf")];
    const files = Object.fromEntries(
      rules.map(({ name, uses }) => [
        `packages/${name}/package.json`,
        JSON.stringify({
          name,
          dependencies: Object.fromEntries(uses.map((used) => [used, HERE])),
        }),
      ]),
    );

    // Act
    const [line] = await linesOf(files, rules);

    // Assert
    expect(line).toContain("a ring in PACKAGE_RULES: a → b → a");
  });
});

describe("package-rules, a package.json that can't be read", () => {
  it("is said, the root's being right", async () => {
    // Act
    const lines = await linesOf({ "packages/a/package.json": "{" }, []);

    // Assert
    expect(lines).toStrictEqual(["✗ packages/a/package.json: not JSON"]);
  });
});
