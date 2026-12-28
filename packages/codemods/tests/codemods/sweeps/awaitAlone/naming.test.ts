import { describe, expect, it } from "vitest";
import { swept, sweptIn } from "./swept.ts";

/**
 * The name await-alone gives a moved `await`'s `const` (src/codemods/sweeps/awaitAlone/naming.ts):
 * for what it holds, and never one in reach.
 */

/** Each await's operand, and the name its const takes. */
const NAMED = [
  {
    what: "a method's call, its verb a participle",
    operand: 'store.create("Ada")',
    name: "created",
  },
  { what: "a call, its verb dropped", operand: "createProfile()", name: "profile" },
  {
    what: "a call, its prepositions dropped",
    operand: "auditSourceOf(game)",
    name: "auditSource",
  },
  { what: "a call's call", operand: "makeAuditBy(x)(source)", name: "audited" },
  { what: "a finder's call", operand: 'screen.findByRole("button")', name: "found" },
  { what: "a call of what has no name", operand: "fns[0]()", name: "awaited" },
  { what: "a call in parentheses", operand: "(load())", name: "loaded" },
  { what: "a property", operand: "page.ready", name: "ready" },
  { what: "a new", operand: "new Promise<number>(go)", name: "promise" },
  { what: "anything else", operand: "(a ?? b)", name: "awaited" },
  { what: "a name in capitals and words", operand: "URLText()", name: "urlText" },
  { what: "a name in capitals alone", operand: "URL()", name: "url" },
  { what: "a reserved word", operand: "store.delete()", name: "awaitedDelete" },
];

/** Each way the file around `f` declares `loaded`. */
const FILE_SCOPE = [
  { what: "a default import", declared: 'import loaded from "./l.ts";' },
  { what: "a namespace import", declared: 'import * as loaded from "./l.ts";' },
  { what: "a named import", declared: 'import { loaded } from "./l.ts";' },
  { what: "an import renamed", declared: 'import { other as loaded } from "./l.ts";' },
  { what: "a function", declared: "function loaded() {}" },
  { what: "a class", declared: "class loaded {}" },
  { what: "a destructured const", declared: "const { a: [loaded] } = x;" },
];

/** Each scope around an await that declares `loaded`, written as `f`'s value. */
const OUTER_SCOPES = [
  { what: "a parameter", outer: "(loaded: number) => async () => [await load()]" },
  {
    what: "a loop's",
    outer: "() => {\n  for (const loaded of xs) {\n    use(async () => [await load()]);\n  }\n}",
  },
  {
    what: "a counting loop's",
    outer:
      "() => {\n  for (let loaded = 0; loaded < 1; loaded += 1) {\n    use(async () => [await load()]);\n  }\n}",
  },
  {
    what: "a catch's",
    outer:
      "() => {\n  try {\n    use();\n  } catch (loaded) {\n    use(async () => [await load()]);\n  }\n}",
  },
  {
    what: "a catch's with no binding, and a loop over a name",
    outer:
      "() => {\n  try {\n    use();\n  } catch {\n    for (x of xs) {\n      use(async () => [await loaded()]);\n    }\n  }\n}",
  },
];

/** A file declaring `loaded` as `declared`, and `f` awaiting `load()`, as await-alone leaves it. */
const around = (declared: string): string =>
  swept(`${declared}\nexport const f = async () => [await load()];\n`, "").flat;

describe("await-alone, naming a const for what it holds", () => {
  it.each(NAMED)("names $what", ({ operand, name }) => {
    // Act
    const { flat } = sweptIn(`  return [await ${operand}];`);

    // Assert
    expect(flat).toContain(`const ${name} = await `);
  });

  it("names one by the key it was the value of, a quoted key by what it holds", () => {
    // Act
    const { flat } = sweptIn('  return { "a-b": await load(), c: [await one()] };');

    // Assert
    expect(flat).toContain('return { "a-b": loaded, c: [awaitedOne] };');
  });

  it("gives each of the same name awaited before it, then a number", () => {
    // Act
    const { flat } = sweptIn("  return g(await load(), await load(), await load(), await load());");

    // Assert
    expect(flat).toContain("return g(loaded, awaitedLoaded, awaitedLoaded2, awaitedLoaded3);");
  });

  it("gives a name read where it is awaited before it", () => {
    // Act
    const { flat } = sweptIn("  return [await ready];");

    // Assert
    expect(flat).toContain("const awaitedReady = await ready;");
  });
});

describe("await-alone, never a name in reach", () => {
  it.each(FILE_SCOPE)("passes over one in the file: $what", ({ declared }) => {
    // Act, Assert
    expect(around(declared)).toContain("const awaitedLoaded = await load();");
  });

  it.each(OUTER_SCOPES)("passes over one in a scope around it: $what", ({ outer }) => {
    // Act
    const { flat } = swept(`export const f = ${outer};\n`, "");

    // Assert
    expect(flat).toMatch(/const awaitedLoaded = await load(?:ed)?\(\);/u);
  });

  it("takes a name only a member has: a property, a method, a type's part", () => {
    // Act
    const { flat } = sweptIn(
      "  const o = { loaded: 1, m() {} };\n  type T = ns.loaded;\n  return [o.loaded, await load()];",
    );

    // Assert
    expect(flat).toContain("const loaded = await load();");
  });

  it("takes no name used at the file's top, outside any function", () => {
    // Act
    const { flat } = swept("const loaded = 1;\nexport const x = [loaded, await load()];\n", "");

    // Assert
    expect(flat).toContain("const awaitedLoaded = await load();");
  });
});
