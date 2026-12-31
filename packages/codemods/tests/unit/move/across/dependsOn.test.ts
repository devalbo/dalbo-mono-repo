import { describe, expect, it } from "vitest";
import type { Files } from "#tests/helpers/onFiles.ts";
import { movedWith, packageIs } from "#tests/helpers/onPackages.ts";

/** slice-064b, Design 5: a package that things go to, where a fault in what it's given was caught by no test. */

const A = "packages/a/package.json";
const C = "packages/c/package.json";
const FROM = "packages/a/src/one.ts";
const TO = "packages/c/src/one.ts";
const ONE = "export const one = 1;\n";
const TIDIED = 'import { tidy } from "tidy";\nexport const one = tidy;\n';
const USE = 'import { one } from "./one.ts";\nexport const use = one;\n';
const TIDY = packageIs("a", { dependencies: { tidy: "1.2.3" } });
const MOVES = [{ from: FROM, to: TO }];

describe("what a package that things go to depends on", () => {
  it("stays at its own version, where the old package has another", async () => {
    // Arrange
    const files: Files = {
      [FROM]: TIDIED,
      [A]: TIDY,
      [C]: packageIs("c", { dependencies: { tidy: "1.0.0" } }),
    };

    // Act
    const { report, left } = await movedWith(files, MOVES, C);

    // Assert
    expect(left).toHaveProperty("dependencies", { tidy: "1.0.0" });
    expect(report.packages).toStrictEqual([]);
  });

  it("is in its dependencies, where its code and a test both need it", async () => {
    // Arrange
    const files: Files = { [FROM]: TIDIED, "packages/a/tests/two.ts": TIDIED, [A]: TIDY };
    const moves = [...MOVES, { from: "packages/a/tests/two.ts", to: "packages/c/tests/two.ts" }];

    // Act
    const { left } = await movedWith(files, moves, C);

    // Assert
    expect(left).toHaveProperty("dependencies", { tidy: "1.2.3" });
    expect(left).not.toHaveProperty("devDependencies");
  });
});

describe("what a package comes to depend on, by its name", () => {
  it("is the whole of a name with a scope, and not what's asked for in it", async () => {
    // Arrange
    const files: Files = {
      [FROM]: 'import { tidy } from "@neat/tidy/deep";\nexport const one = tidy;\n',
      [A]: packageIs("a", { dependencies: { "@neat/tidy": "1.2.3" } }),
    };

    // Act
    const { left } = await movedWith(files, MOVES, C);

    // Assert
    expect(left).toHaveProperty("dependencies", { "@neat/tidy": "1.2.3" });
  });

  it("is never itself, where a test comes with what it tests, and has it by the index", async () => {
    // Arrange
    const files: Files = {
      [FROM]: ONE,
      "packages/a/src/index.ts": 'export { one } from "./one.ts";\n',
      "packages/a/tests/one.ts": 'import { one } from "a";\nexport const tried = one;\n',
    };
    const moves = [...MOVES, { from: "packages/a/tests/one.ts", to: "packages/c/tests/one.ts" }];

    // Act
    const { left, after } = await movedWith(files, moves, C);

    // Assert
    expect(after["packages/c/tests/one.ts"]).toContain('from "c"');
    expect(left).not.toHaveProperty("dependencies");
    expect(left).not.toHaveProperty("devDependencies");
  });

  it("is one of ours, as the workspace has it", async () => {
    // Arrange
    const files: Files = { [FROM]: ONE, "packages/a/src/use.ts": USE };

    // Act
    const { left } = await movedWith(files, MOVES, A);

    // Assert
    expect(left).toHaveProperty("dependencies", { c: "workspace:*" });
  });
});

const HERE = "workspace:*";

describe("what a package that's built comes to depend on (slice-078)", () => {
  it.each([
    { name: "dalbo", left: { dependencies: { tidy: "1.2.3" }, devDependencies: { b: HERE } } },
    { name: "dalbo-facts", left: { dependencies: { b: HERE, tidy: "1.2.3" } } },
  ])("is ours in devDependencies for dalbo alone, not another package: $name", async (each) => {
    // Arrange
    const files: Files = {
      "packages/b/src/index.ts": ONE,
      "packages/b/package.json": packageIs("b", {}),
      [FROM]:
        'import { one as ours } from "b";\nimport { tidy } from "tidy";\nexport const one = [ours, tidy];\n',
      [A]: packageIs("a", { dependencies: { b: HERE, tidy: "1.2.3" } }),
      [C]: packageIs(each.name, {}),
    };

    // Act
    const { left } = await movedWith(files, MOVES, C);

    // Assert
    expect(left).toMatchObject(each.left);
  });
});
