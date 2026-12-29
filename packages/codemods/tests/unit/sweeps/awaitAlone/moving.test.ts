import { describe, expect, it } from "vitest";
import { FILE, NOTHING, swept, sweptIn, sweptWith } from "#tests/unit/helpers/alone.ts";
import type { Text } from "#src/sweeps/code.ts";

/** Each await that doesn't stand alone, moved to a const before its statement, or first in its arrow (slice-064a, Design 8). */

type Row = readonly [what: Text, body: Text, made: Text];

/** Each await that moves, and what it comes to. */
const MOVED: readonly Row[] = [
  [
    "from a call's argument",
    "const x = g(await load());",
    "const loaded = await load(); const x = g(loaded);",
  ],
  [
    "from a property, its key written short",
    "return { hash: await chainLink(1) };",
    "const hash = await chainLink(1); return { hash };",
  ],
  [
    "from what a let is given",
    "let x = 1;\n  x = await load();",
    "let x = 1; const loaded = await load(); x = loaded;",
  ],
  [
    "from what a field is given",
    "box.n = await load();",
    "const loaded = await load(); box.n = loaded;",
  ],
  [
    "where its statement begins with it",
    "await load() + 1;",
    "const loaded = await load(); loaded + 1;",
  ],
  ["from a let", "let a = await load();", "const loaded = await load(); let a = loaded;"],
  ["from a var", "var a = await load();", "const loaded = await load(); var a = loaded;"],
  [
    "from what a loop begins with",
    "for (const i = await load(); ok; ) {}",
    "const loaded = await load(); for (const i = loaded; ok; ) {}",
  ],
  [
    "from what's thrown",
    "throw new Error(await load());",
    "const loaded = await load(); throw new Error(loaded);",
  ],
  [
    "from a loop's list",
    "for (const x of g(await load())) { use(x); }",
    "const loaded = await load(); for (const x of g(loaded)) { use(x); }",
  ],
  [
    "from the names a loop goes over",
    "for (const x in await load()) { use(x); }",
    "const loaded = await load(); for (const x in loaded) { use(x); }",
  ],
  [
    "from where a loop starts",
    "for (let i = g(await start()); i < 3; i += 1) { use(i); }",
    "const started = await start(); for (let i = g(started); i < 3; i += 1) { use(i); }",
  ],
  [
    "from an if's question",
    "if (await load()) { use(); }",
    "const loaded = await load(); if (loaded) { use(); }",
  ],
  [
    "from a switch's question",
    "switch (await load()) { default: }",
    "const loaded = await load(); switch (loaded) { default: }",
  ],
  [
    "with one inside it, the inner first",
    "return g(await write(await load()));",
    "const loaded = await load(); const written = await write(loaded); return g(written);",
  ],
  [
    "with one after it",
    "return g(await load(), await write());",
    "const loaded = await load(); const written = await write(); return g(loaded, written);",
  ],
  [
    "under the comment on its statement",
    "// Arrange\n  const x = g(await load());",
    "// Arrange const loaded = await load(); const x = g(loaded);",
  ],
  [
    "where it's what a statement begins with",
    "(await load()) + 1;",
    "const loaded = await load(); (loaded) + 1;",
  ],
  [
    "with an arrow in it that has one of its own",
    "return g(await run(async () => [await load()]));",
    "const ran = await run(async () => { const loaded = await load(); return [loaded]; }); return g(ran);",
  ],
];

describe("an await that moves", () => {
  it.each(MOVED)("goes before its statement, %s", async (_what, body, made) => {
    // Arrange, Act
    const { flat, report } = await sweptIn(body);

    // Assert
    expect(flat).toContain(made);
    expect(report).toMatchObject({ left: [] });
  });

  it("goes first in an arrow that's an expression, made a block", async () => {
    // Arrange, Act
    const { flat } = await swept("export const f = async (k: number) => g(await boxKeyOf(k));\n");

    // Assert
    expect(flat).toBe(
      "export const f = async (k: number) => { const boxKey = await boxKeyOf(k); return g(boxKey); }; ",
    );
  });
});

describe("an await at the top of its file", () => {
  it("moves to after the imports, the line between them and its statement kept", async () => {
    // Arrange, Act
    const { text } = await swept('import { f, load } from "./b.ts";\n\nf(await load());\n');

    // Assert
    expect(text).toBe(
      'import { f, load } from "./b.ts";\n\nconst loaded = await load();\nf(loaded);\n',
    );
  });
});

describe("an await that stands alone", () => {
  it.each([
    ["a const's whole value", "const a = await load();"],
    ["one in brackets, cast", "const a = (await load()) as number;"],
    ["a using's whole value", "using a = await load();"],
    ["an await using's whole value", "await using a = await load();"],
    ["a statement", "await load();"],
    ["what's returned", "return await load();"],
    ["an arrow's body", "return async () => await load();"],
  ])("is let be: %s", async (_what, body) => {
    // Arrange, Act
    const { flat, report } = await sweptIn(body);

    // Assert
    expect(flat).toContain(body);
    expect(report).toMatchObject({ changed: [], left: [] });
  });
});

describe("a list taken apart only to name its items", () => {
  it("is a const for each, counted by its awaits", async () => {
    // Arrange, Act
    const { flat, report } = await sweptIn("const [a, b] = [await load(), two()];");

    // Assert
    expect(flat).toContain("{ const a = await load(); const b = two(); }");
    expect(report).toMatchObject({ changed: [{ file: FILE, places: 1 }], names: [] });
  });

  it.each([
    ["a type written", "const [a, b]: [number, number] = [await load(), 2];"],
    ["a rest", "const [a, ...b] = [await load(), 2];"],
    ["a hole", "const [, b] = [await load(), 2];"],
    ["a default", "const [a = 0, b] = [await load(), 2];"],
    ["a name in a name", "const [{ a }, b] = [await load(), 2];"],
    ["a spread", "const [a, b] = [await load(), ...more];"],
    ["more items than names", "const [a] = [await load(), 2];"],
    ["a let", "let [a, b] = [await load(), 2];"],
    ["two declared", "const [a, b] = [await load(), 2], c = 3;"],
    ["a comment in its list", "const [a, b] = [await load(), /* why */ 2];"],
    ["a comment in its names", "const [a /* why */, b] = [await load(), 2];"],
  ])("is kept whole with %s, and its await moves", async (_what, line) => {
    // Arrange, Act
    const { flat } = await sweptIn(line);

    // Assert
    expect(flat).toContain(
      `const loaded = await load(); ${line.replace("await load()", "loaded")}`,
    );
  });
});

describe("a list with more to it than its names and items", () => {
  it("is taken apart with the comments that are before it, or in an item", async () => {
    // Arrange, Act
    const { flat } = await sweptIn("/* one */ const [a, b] = [await load(), g(/* two */)];");

    // Assert
    expect(flat).toContain("{ /* one */ const a = await load(); const b = g(/* two */); }");
  });

  it("is kept whole where it's exported, and its await moves", async () => {
    // Arrange, Act
    const { text } = await swept("export const [a, b] = [await load(), 2];\n");

    // Assert
    expect(text).toBe("const loaded = await load();\nexport const [a, b] = [loaded, 2];\n");
  });

  it("is let be with no await in it", async () => {
    // Arrange, Act
    const { report } = await sweptIn("const [a, b] = [1, 2];");

    // Assert
    expect(report).toMatchObject({ changed: [], left: [] });
  });
});

describe("what's grown long", () => {
  const source =
    "export const f = async () => {\n  use(await load());\n};\n\nexport const g = () => {\n  use();\n  use();\n  use();\n};\n";

  it("is each function and file that a move makes that long, by where it begins now", async () => {
    // Arrange, Act
    const { report } = await sweptWith(source, { ...NOTHING, function: 4, file: 10 });

    // Assert
    expect(report).toMatchObject({
      grown: [
        { file: FILE, functionAt: 1, lines: 4 },
        { file: FILE, functionAt: null, lines: 10 },
      ],
    });
  });

  it("is nothing where they're still shorter", async () => {
    // Arrange, Act
    const { report } = await sweptWith(source, { ...NOTHING, function: 5, file: 11 });

    // Assert
    expect(report).toMatchObject({ grown: [] });
  });
});
