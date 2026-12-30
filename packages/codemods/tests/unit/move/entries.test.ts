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
  it.each([
    {
      entry: "./made",
      file: "packages/c/src/made.ts",
      by: "c/made",
      other: "packages/c/src/index.ts",
    },
    { entry: ".", file: "packages/c/src/index.ts", by: "c", other: "packages/c/src/made.ts" },
  ])(
    "is asked by $entry where a file has gone to it, and the other doesn't give it",
    async (to) => {
      // Arrange
      const there = "export const other = 0;\n";
      const files = { [FROM]: ONE, "packages/a/src/use.ts": USE, [to.other]: there, [C]: TWO };

      // Act
      const { report, after } = await movedWith(files, [{ from: FROM, to: to.file }], A);

      // Assert
      const into = report.packages.find((each) => each.package === "packages/c");
      expect(into).toMatchObject({ entries: [{ entry: to.entry, file: to.file }], gives: [] });
      expect(after["packages/a/src/use.ts"]).toBe(USE.replace("./one.ts", to.by));
      expect(after[to.other]).toBe(there);
    },
  );
});

describe("an entry whose file moves within its package", () => {
  it("is kept, at its new place", async () => {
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
