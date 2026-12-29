import { describe, expect, it } from "vitest";
import { FILE, NOTHING, sweptIn, sweptWith } from "#tests/unit/helpers/alone.ts";
import type { Text } from "#src/sweeps/code.ts";

/** Where an await is left, since moved it would run before what it runs after now, or when it mightn't have (slice-064a, Design 8). */

const PURE = [{ called: "g", definedIn: { is: "file", file: FILE }, why: "it adds" }];

type Row = readonly [what: Text, body: Text, before: Text];

/** Each await that's left, and what it would run before. */
const LEFT: readonly Row[] = [
  ["a ??= decides it", "running ??= await load();", "running"],
  ["an ||= decides it", "done ||= await load();", "done"],
  ["an && decides it", "f(ok && (await load()));", "ok"],
  ["a choice decides it", "f(ok ? await load() : 0);", "ok"],
  ["an optional call decides it", "page?.show(await load());", "page?.show"],
  ["an optional place decides it", "f(page?.[await load()]);", "page"],
  ["a call is before it", "f(g(), await load());", "g()"],
  ["a call is before it in a list", "f([g()], await load());", "g()"],
  ["a new is before it, over lines", "f(new Map([\n  [1, 2],\n]), await load());", "new Map(["],
  ["a field is read before it", "f(box.n, await load());", "box.n"],
  ["a let is read before it", "let i = 1;\n  f(i, await load());", "i"],
  ["a let is added to", "let i = 1;\n  i += await load();", "i"],
  ["a step is before it", "f(i++, await load());", "i++"],
  [
    "an object is put into words before it, by a sum",
    'const seen = [1];\n  f("x" + seen, await load());',
    "seen",
  ],
  [
    "an object is put into words before it, by a sum it begins",
    'const seen = [1];\n  f(seen + "x", await load());',
    "seen",
  ],
  ["an assignment is before it", "f((i = 2), await load());", "i = 2"],
  ["a list is spread before it", "f(...[1], await load());", "...[1]"],
  ["it's what a missing field is given", "const { m = await load() } = box;", "box"],
  ["it's what a missing item is given", "const [m = await load()] = box;", "box"],
  ["it's the name of the field that's taken", "const { [await load()]: m } = box;", "box"],
  ["it's given in a list that's assigned", "[m.n = await load()] = box;", "box"],
  ["it's given in an object that's assigned", "({ m = await load() } = box);", "box"],
  [
    "it's given in what a loop takes apart",
    "for (const { m = await load() } of box) {}",
    "{ m = await load() }",
  ],
  ["it's in a later const of one statement", "const a = 1, b = [await load(a)];", "a = 1"],
  ["a branch has no braces", "if (ok) f(await load());", "if (ok) f(await load());"],
  ["a loop has no braces", "while (ok) f(await load());", "while (ok) f(await load());"],
  [
    "it's an else if's",
    "if (ok) {} else if (await load()) {}",
    "if (ok) {} else if (await load()) {}",
  ],
  ["it's a while's question", "while (await load()) {}", "while (await load()) {}"],
  ["it's a loop's step", "for (;; g(await load())) {}", "for (;; g(await load())) {}"],
  [
    "it's in a switch's case",
    "switch (1) { default: g(await load()); }",
    "default: g(await load());",
  ],
  ["it's a field's value", "class C { n = [await load()]; }", "n = [await load()];"],
  [
    "it's what a function is given",
    "function h(a = [await load()]) {}",
    "function h(a = [await load()]) {}",
  ],
];

describe("an await that's left where it is, for what it would run before", () => {
  it.each(LEFT)("as %s", async (_what, body, before) => {
    // Arrange, Act
    const { flat, report } = await sweptIn(body);

    // Assert
    expect(flat).toContain(body.replaceAll(/\s+/gu, " "));
    expect(report).toMatchObject({ changed: [], left: [{ left: { why: "order", before } }] });
  });

  it("as another await of its statement stays, with its line", async () => {
    // Arrange, Act
    const { report } = await sweptIn("f(g(), await load(), await write());");

    // Assert
    expect(report).toMatchObject({
      changed: [],
      left: [
        { file: FILE, line: 2, left: { why: "order", before: "g()" } },
        { file: FILE, line: 2, left: { why: "order", before: "g()" } },
      ],
    });
  });
});

/** A parameter `n`, given something else in each of these. */
const REWRITTEN: readonly (readonly [what: Text, given: Text])[] = [
  ["added to", "n += 1;"],
  ["given another", "n = 2;"],
  ["given another in brackets", "(n) = 2;"],
  ["stepped after", "n++;"],
  ["stepped before", "--n;"],
  ["given a list's", "[n] = [2];"],
  ["given an object's", "({ a: n } = box);"],
  ["given an object's of its name", "({ n } = box);"],
  ["given the rest of a list", "[...n] = box;"],
  ["given the rest of an object", "({ ...n } = box);"],
  ["given each of a loop's", "for (n of box) {}"],
  ["given each name of a loop's", "for (n in box) {}"],
  ["given another by a function in it", "const add = () => { n += 1; };"],
];
/** `line` and a use of `n` before an await, in a function given `n`. */
const givenN = (line: Text): Text =>
  `export const f = async (n: number) => {\n  ${line}\n  use(n, await load());\n};\n`;

describe("an await after a parameter", () => {
  it.each(REWRITTEN)("is left where the parameter's %s", async (_what, given) => {
    // Arrange, Act
    const { flat, report } = await sweptWith(givenN(given), NOTHING);

    // Assert
    expect(flat).toContain("use(n, await load());");
    expect(report).toMatchObject({ left: [{ line: 3, left: { why: "order", before: "n" } }] });
  });

  it("is left where the parameter's taken out of what's given, and given another", async () => {
    // Arrange, Act
    const { flat } = await sweptWith(givenN("n = 2;").replace("n: number", "{ n }: Box"), NOTHING);

    // Assert
    expect(flat).toContain("use(n, await load());");
  });

  it.each([
    ["nothing gives it another", "use(-n);"],
    ["only something in it is changed", "n.count = 2;"],
    ["it's what another's given", "m = [n];"],
  ])("moves where %s", async (_what, line) => {
    // Arrange, Act
    const { flat } = await sweptWith(givenN(line), NOTHING);

    // Assert
    expect(flat).toContain("const loaded = await load(); use(n, loaded);");
  });
});

describe("an await that moves past what comes before it", () => {
  it.each([
    ["what's always there", "f((await load()) ?? 1);"],
    ["a sum's left side", "f(1 + (await load()));"],
    ["the choice it makes", "f((await load()) ? 1 : 2);"],
    ["a const", "const i = 1; f(-i, await load());"],
    ["a sum of words and a number", 'const i = 1; f("x" + i, await load());'],
    ["an object that's only compared", "const seen = [1]; f(seen !== null, await load());"],
    ["a function not called yet", "f(() => g(), function () { g(); }, await load());"],
  ])("as it's %s", async (_what, body) => {
    // Arrange, Act
    const { flat, report } = await sweptIn(body);

    // Assert
    expect(flat).toContain("const loaded = await load();");
    expect(report).toMatchObject({ left: [] });
  });

  it("as it's what expect was given, for its matcher", async () => {
    // Arrange
    const source =
      'import { expect } from "vitest";\nexport const f = async (x: number) => {\n  expect(x).not.toBe(await load());\n};\n';

    // Act
    const { flat } = await sweptWith(source, NOTHING);

    // Assert
    expect(flat).toContain("const loaded = await load(); expect(x).not.toBe(loaded);");
  });

  it("as it's a call codemods.json says is pure, and no other", async () => {
    // Arrange
    const source =
      "const g = () => 1;\nexport const f = async () => {\n  use(g(), await load());\n  use(h(), await load());\n};\n";

    // Act
    const { flat, report } = await sweptWith(source, { ...NOTHING, pure: PURE });

    // Assert
    expect(flat).toContain("const loaded = await load(); use(g(), loaded);");
    expect(report).toMatchObject({ left: [{ line: 4, left: { why: "order", before: "h()" } }] });
  });
});
