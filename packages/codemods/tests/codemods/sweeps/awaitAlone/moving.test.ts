import { describe, expect, it } from "vitest";
import { swept, sweptIn } from "./swept.ts";

/**
 * await-alone (src/codemods/sweeps/awaitAlone.ts): each `await` that doesn't stand alone moved into
 * a `const` before its statement, or first in its arrow's body; one already alone left as it is.
 */

/** Each place an await is moved from, and what it's made. */
const MOVED = [
  {
    what: "a call's argument, into a const before its statement",
    body: "  const x = g(await load());\n  return x;",
    made: "const loaded = await load(); const x = g(loaded);",
  },
  {
    what: "a property's value, the key written short",
    body: "  return { hash: await chainLink(1) };",
    made: "const hash = await chainLink(1); return { hash };",
  },
  {
    what: "a let's value",
    body: "  let a = await load();\n  return a;",
    made: "const loaded = await load(); let a = loaded;",
  },
  {
    what: "a thrown value",
    body: "  throw new Error(await load());",
    made: "const loaded = await load(); throw new Error(loaded);",
  },
  {
    what: "a loop's list, before the loop",
    body: "  for (const x of g(await list())) {\n    use(x);\n  }",
    made: "const awaitedList = await list(); for (const x of g(awaitedList)) {",
  },
  {
    what: "a loop's first value, before the loop",
    body: "  for (let i = g(await start()); i < 3; i += 1) {\n    use(i);\n  }",
    made: "const started = await start(); for (let i = g(started); i < 3; i += 1) {",
  },
  {
    what: "an await inside another, the inner first",
    body: "  return g(await outer(await inner()));",
    made: "const awaitedInner = await inner(); const awaitedOuter = await outer(awaitedInner); return g(awaitedOuter);",
  },
  {
    what: "after a comment leading its statement, the comment kept above",
    body: "  // Arrange\n  const x = g(await load());\n  return x;",
    made: "// Arrange const loaded = await load(); const x = g(loaded);",
  },
];

/** Awaits that already stand alone, each left as it is. */
const ALONE = [
  { what: "a const's whole value", body: "  const a = await load();\n  return a;" },
  {
    what: "a const's value in parentheses, cast",
    body: "  const a = (await load()) as number;\n  return a;",
  },
  { what: "a statement of its own", body: "  await load();" },
  { what: "a return's value", body: "  return await load();" },
];

/** Lists taken apart that aren't only naming their items, each kept whole. */
const LISTS_KEPT = [
  { what: "a type written", line: "const [a, b]: [number, number] = [await one(), 2];" },
  { what: "a rest", line: "const [a, ...b] = [await one(), 2];" },
  { what: "a hole", line: "const [, b] = [await one(), 2];" },
  { what: "a default", line: "const [a = 0, b] = [await one(), 2];" },
  { what: "a spread", line: "const [a, b] = [await one(), ...more];" },
  { what: "a let", line: "let [a, b] = [await one(), 2];" },
  { what: "two declarations", line: "const [a, b] = [await one(), 2], c = 3;" },
];

describe("await-alone, moving an await", () => {
  it.each(MOVED)("moves $what", ({ body, made }) => {
    // Act
    const { flat, notes } = sweptIn(body);

    // Assert
    expect({ made: flat.includes(made), notes }).toStrictEqual({ made: true, notes: [] });
  });

  it("makes an arrow's expression body a block, the const first", () => {
    // Act
    const { flat } = swept("export const f = async (k: number) => g(await boxKeyOf(k));\n", "");

    // Assert
    expect(flat).toContain(
      "async (k: number) => { const boxKey = await boxKeyOf(k); return g(boxKey); }",
    );
  });

  it("leaves a line after the imports before a const it puts at the file's top", () => {
    // Act
    const { text } = swept('import { g } from "./g.ts";\nexport const x = g(await load());\n', "");

    // Assert
    expect(text).toContain('from "./g.ts";\n\nconst loaded = await load();');
  });

  it.each(ALONE)("leaves $what as it is", ({ body }) => {
    // Act
    const { flat, notes } = sweptIn(body);

    // Assert
    expect({ kept: flat.includes(body.replaceAll(/\s+/gu, " ").trim()), notes }).toStrictEqual({
      kept: true,
      notes: [],
    });
  });
});

describe("await-alone, a list taken apart only to name its items", () => {
  it("writes one const for each name, so each await stands alone", () => {
    // Act
    const { flat } = sweptIn("  const [a, b] = [await one(), two()];\n  return [a, b];");

    // Assert
    expect(flat).toContain("const a = await one(); const b = two(); return [a, b];");
  });

  it.each(LISTS_KEPT)("leaves the list whole, with $what, moving its await", ({ line }) => {
    // Act
    const { flat } = sweptIn(`  ${line}\n  return a;`);

    // Assert
    expect(flat).toContain("const awaitedOne = await one();");
  });

  it("leaves a list holding no await as it is", () => {
    // Act
    const { flat } = sweptIn("  const [a, b] = [1, 2];\n  return [a, b];");

    // Assert
    expect(flat).toContain("const [a, b] = [1, 2];");
  });
});
