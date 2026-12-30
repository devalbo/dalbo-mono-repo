import { describe, expect, it } from "vitest";
import { movedWith, packageIs } from "#tests/helpers/onPackages.ts";

/** slice-064b, Design 5: which of a package's entries gives what has moved. */

const A = "packages/a/package.json";
const C = "packages/c/package.json";
const FROM = "packages/a/src/one.ts";
const ONE = "export const one = 1;\n";
const USE = 'import { one } from "./one.ts";\nexport const use = one;\n';
const TWO = packageIs("c", { exports: { ".": "./src/index.ts", "./made": "./src/made.ts" } });

describe("a package with two entries", () => {
  it("is asked by the one a file has gone to, and the main one doesn't give it", async () => {
    // Arrange
    const files = {
      [FROM]: ONE,
      "packages/a/src/use.ts": USE,
      "packages/c/src/index.ts": "export const other = 0;\n",
      [C]: TWO,
    };

    // Act
    const { report, after } = await movedWith(
      files,
      [{ from: FROM, to: "packages/c/src/made.ts" }],
      A,
    );

    // Assert
    const into = report.packages.find((each) => each.package === "packages/c");
    expect(into).toMatchObject({
      entries: [{ entry: "./made", file: "packages/c/src/made.ts" }],
      gives: [],
    });
    expect(after["packages/a/src/use.ts"]).toBe(USE.replace("./one.ts", "c/made"));
    expect(after["packages/c/src/index.ts"]).toBe("export const other = 0;\n");
  });

  it("is asked by its own name where the file has gone to the main one", async () => {
    // Arrange
    const files = {
      [FROM]: ONE,
      "packages/a/src/use.ts": USE,
      "packages/c/src/made.ts": "export const made = 0;\n",
      [C]: TWO,
    };

    // Act
    const { report, after } = await movedWith(
      files,
      [{ from: FROM, to: "packages/c/src/index.ts" }],
      A,
    );

    // Assert
    const into = report.packages.find((each) => each.package === "packages/c");
    expect(into).toMatchObject({
      entries: [{ entry: ".", file: "packages/c/src/index.ts" }],
      gives: [],
    });
    expect(after["packages/a/src/use.ts"]).toBe(USE.replace("./one.ts", "c"));
  });

  it("keeps an entry whose file moves within the package, at its new place", async () => {
    // Arrange
    const files = { "packages/c/src/made.ts": ONE, [C]: TWO };

    // Act
    const { left } = await movedWith(
      files,
      [{ from: "packages/c/src/made.ts", to: "packages/c/src/deep/made.ts" }],
      C,
    );

    // Assert
    expect(left).toHaveProperty("exports", {
      ".": "./src/index.ts",
      "./made": "./src/deep/made.ts",
    });
  });
});

describe("a package with one entry", () => {
  it("has a new one for what's in its shared-test, which that alone gives", async () => {
    // Arrange
    const files = {
      [FROM]: ONE,
      "packages/a/tests/use.test.ts": USE.replace("./one.ts", "#src/one.ts"),
      "packages/c/src/index.ts": "export const other = 0;\n",
    };

    // Act
    const { left, after } = await movedWith(
      files,
      [{ from: FROM, to: "packages/c/shared-test/one.ts" }],
      C,
    );

    // Assert
    expect(left).toHaveProperty("exports", {
      ".": "./src/index.ts",
      "./shared-test": "./shared-test/index.ts",
    });
    expect(after["packages/c/shared-test/index.ts"]).toBe('export { one } from "./one.ts";\n');
    expect(after["packages/a/tests/use.test.ts"]).toBe(USE.replace("./one.ts", "c/shared-test"));
  });
});
