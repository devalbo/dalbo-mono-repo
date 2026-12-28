import { describe, expect, it } from "vitest";
import { shownWords } from "dalbo-brands";
import { fileTextSchema, repoPathSchema } from "dalbo-limits";
import { byName } from "#src/imports/byName.ts";

const FILE = repoPathSchema.parse("packages/a/src/deep/x.ts");
const named = (text: Parameters<typeof fileTextSchema.parse>[0]) =>
  byName(FILE, fileTextSchema.parse(text));

describe("an import that leaves its folder", () => {
  it.each([
    ["an import by ../", 'import { a } from "../a.ts";', 'import { a } from "#src/a.ts";'],
    ["a type alone", 'import type { A } from "../a.ts";', 'import type { A } from "#src/a.ts";'],
    ["one for what it does", 'import "../../tests/b.ts";', 'import "#tests/b.ts";'],
    [
      "a subfolder's",
      'import { c } from "./more/c.ts";',
      'import { c } from "#src/deep/more/c.ts";',
    ],
    ["a re-export", 'export { d } from "../d.ts";', 'export { d } from "#src/d.ts";'],
    ["a re-export of all", 'export * from "../../bin/e.ts";', 'export * from "#bin/e.ts";'],
    [
      "an import()",
      'const f = await import("../../shared-test/f.ts");',
      'const f = await import("#shared-test/f.ts");',
    ],
    ["a type's import()", 'type G = import("../g.ts").G;', 'type G = import("#src/g.ts").G;'],
    ["in single quotes", "import { h } from '../h.ts';", 'import { h } from "#src/h.ts";'],
    [
      "after letters that take two units",
      'const i = "🐟é"; import "../i.ts";',
      'const i = "🐟é"; import "#src/i.ts";',
    ],
  ])("is by its package's name for it: %s", (_what, before, after) => {
    // Act
    const done = named(before);

    // Assert
    expect(done).toStrictEqual({ text: after, written: 1, left: [] });
  });

  it("is each of them, and nothing else in the file", () => {
    // Act
    const done = named('import "../a.ts";\n// "../a.ts"\nimport "node:fs";\nimport "../b.ts";\n');

    // Assert
    expect(done).toStrictEqual({
      text: 'import "#src/a.ts";\n// "../a.ts"\nimport "node:fs";\nimport "#src/b.ts";\n',
      written: 2,
      left: [],
    });
  });
});

describe("what's let be", () => {
  it.each([
    ["one in its folder", 'import "./y.ts";'],
    ["one by name", 'import "#src/a.ts";'],
    ["a package", 'import "zod";'],
    ["a string", 'const a = "../a.ts";'],
    ["a vi.mock's", 'vi.mock("../a.ts");'],
    ["an import() of what isn't a string", "await import(a);"],
    ["an import() of a number", "await import(1);"],
    ["what a file has of its own", "export const a = 1;"],
  ])("is as it was, and nothing's said: %s", (_what, text) => {
    // Act
    const done = named(text);

    // Assert
    expect(done).toStrictEqual({ text, written: 0, left: [] });
  });

  it.each([
    ["another package's", "../../../b/src/a.ts"],
    ["the root's", "../../../../oxlint.config.ts"],
    ["in a folder with no name", "../../lib/a.ts"],
    ["not a .ts", "../a.json"],
  ])("is told of where it has no name: %s", (_what, path) => {
    // Arrange
    const text = `import "${path}";`;

    // Act
    const done = named(text);

    // Assert
    expect(done).toStrictEqual({ text, written: 0, left: [shownWords(path)] });
  });
});

describe("a file read again, or not at all", () => {
  it("has none to write the second time", () => {
    // Arrange
    const once = named('import "../a.ts";');

    // Act
    const twice = named(once?.text);

    // Assert
    expect(twice).toStrictEqual({ text: once?.text, written: 0, left: [] });
  });

  it("is null where it doesn't parse", () => {
    // Act
    const done = named('<<<<<<< HEAD\nimport "../a.ts";');

    // Assert
    expect(done).toBeNull();
  });
});
