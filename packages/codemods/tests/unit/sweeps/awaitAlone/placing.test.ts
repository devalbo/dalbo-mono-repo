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

describe("an await that moves past what comes before it", () => {
  it.each([
    ["what's always there", "f((await load()) ?? 1);"],
    ["a sum's left side", "f(1 + (await load()));"],
    ["the choice it makes", "f((await load()) ? 1 : 2);"],
    ["a const", "const i = 1; f(-i, await load());"],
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
