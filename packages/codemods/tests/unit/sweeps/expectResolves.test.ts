import { describe, expect, it } from "vitest";
import { codemodAskedSchema, type Saving } from "#src/codemod.contract.ts";
import { runCodemod } from "#src/run/runCodemod.ts";
import { madeRepo, type Written } from "#tests/unit/helpers/repo.ts";
import type { Text } from "#src/sweeps/code.ts";

const ASKED = codemodAskedSchema.parse({ codemod: "expect-resolves", under: ["packages"] });
const FILE = "packages/one/tests/a.test.ts";
const SAID = "packages/one/tests/said.ts";
const WRITES: Saving = "writes";

const HEAD = `import { expect } from "vitest";
import { shown } from "words";
import { count, said } from "./said.ts";
declare const p: () => Promise<number>;
declare const either: number | Promise<number>;
declare const plain: number;
declare const Text: any;
declare const kind: "a" | undefined;
declare const marked: string & { readonly mark: true };
declare const box: { readonly n: number };
const one = 1;
const many = [1];
let moving = 1;
const own = (n: number) => n;
function named() {}
`;
/** Where a line under test is: after the head, and the line its function begins on. */
const TESTED_LINE = HEAD.split("\n").length + 1;

const PURE = {
  names: [],
  pure: [
    { called: "said", definedIn: { is: "file", file: SAID }, why: "it adds" },
    { called: "shown", definedIn: { is: "package", package: "words" }, why: "it adds" },
  ],
};

/** What `line`, in an async function, comes to. */
const madeOf = async (line: Text, more: readonly Written[]) => {
  const before = `${HEAD}export const t = async () => {\n  `;
  const repo = madeRepo(
    [
      [FILE, `${before}${line}\n};\n`],
      [SAID, "export const said = (n: number) => n;\nexport let count = 1;\n"],
      ["codemods.json", JSON.stringify(PURE)],
      ...more,
    ],
    [],
  );
  const report = await runCodemod(ASKED, WRITES, repo);
  return {
    report,
    text: repo
      .textOf(FILE)
      .slice(before.length)
      .replace(/\n\};\n$/u, ""),
  };
};

describe("an await given to expect", () => {
  it.each([
    ["alone", "expect(await p()).toBe(1);", "await expect(p()).resolves.toBe(1);"],
    ["after a .not", "expect(await p()).not.toBe(1);", "await expect(p()).resolves.not.toBe(1);"],
    [
      "with a message",
      'expect(await p(), "m").toBe(1);',
      'await expect(p(), "m").resolves.toBe(1);',
    ],
    ["softly", "expect.soft(await p()).toBe(1);", "await expect.soft(p()).resolves.toBe(1);"],
    ["in brackets", "expect((await p())).toBe(1);", "await expect((p())).resolves.toBe(1);"],
    [
      "over more than one line",
      "expect(\n    await p(),\n  )\n    .toBe(1);",
      "await expect(\n    p(),\n  ).resolves\n    .toBe(1);",
    ],
    ["awaited already", "await expect(await p()).toBe(1);", "await expect(p()).resolves.toBe(1);"],
    [
      "with an await in what's called",
      "expect(await own(await p()).then()).toBe(1);",
      "expect(await own(await p()).then()).toBe(1);",
    ],
  ])("goes before it, %s", async (_what, before, after) => {
    // Arrange, Act
    const { text } = await madeOf(before, []);

    // Assert
    expect(text).toBe(after);
  });

  it.each([
    ["a const", "one"],
    ["a const by its name alone", "{ one }"],
    ["words with what can't change", `\`\${one} \${said(1)} \${kind} \${marked}\``],
    ["a function by its name", "named"],
    ["a function, not called yet", "(n: number) => own(n)"],
    ["a pure function of a file", "said(one)"],
    ["a pure function of a package", "shown(1)"],
    ["what expect gives for a matcher", "expect.any(Number)"],
  ])("goes before it where the matcher is given %s", async (_what, given) => {
    // Arrange, Act
    const { text } = await madeOf(`expect(await p()).toBe(${given});`, []);

    // Assert
    expect(text).toBe(`await expect(p()).resolves.toBe(${given});`);
  });
});

describe("an await that's left where it is", () => {
  it.each([
    ["a call that isn't pure", "own(1)", "own(1)"],
    ["an await", "await p()", "await p()"],
    ["a new", "new Set()", "new Set()"],
    ["a field that's read", "box.n", "box.n"],
    ["a place in a list", "[1][0]", "[1][0]"],
    ["a let", "moving", "moving"],
    ["a let by its name alone", "{ moving }", "moving"],
    ["a let of another file", "count", "count"],
    ["all of a list", "[...many]", "...many"],
    ["all of an object", "{ ...box }", "...box"],
    ["whether a field's there", "'n' in box", "'n' in box"],
    ["an object in words", `\`\${box}\``, "box"],
    ["an assignment", "(moving = 2)", "moving = 2"],
    ["a step before", "++moving", "++moving"],
    ["a step after", "moving++", "moving++"],
    ["one in a pure one's own", "said(own(1))", "own(1)"],
  ])("as the matcher is given %s, which it would run before", async (_what, given, before) => {
    // Arrange
    const line = `expect(await p()).toBe(${given});`;

    // Act
    const { report, text } = await madeOf(line, []);

    // Assert
    expect(text).toBe(line);
    expect(report).toMatchObject({
      changed: [],
      left: [{ file: FILE, line: TESTED_LINE, left: { why: "order", before } }],
    });
  });
});

describe("an await that's left for its message, its type, or a name that's another's", () => {
  it("as its message is made by a call", async () => {
    // Arrange, Act
    const { report } = await madeOf("expect(await p(), String(own(1))).toBe(1);", []);

    // Assert
    expect(report).toMatchObject({ left: [{ left: { why: "order", before: "String(own(1))" } }] });
  });

  it.each([
    ["a plain value", "plain"],
    ["one that may be either", "either"],
    ["one of no known type", "unknown"],
  ])("as it's %s, and not always a promise", async (_what, value) => {
    // Arrange, Act
    const { report } = await madeOf(`expect(await ${value}).toBe(1);`, []);

    // Assert
    expect(report).toMatchObject({
      changed: [],
      left: [{ left: { why: "not-always-a-promise" } }],
    });
  });

  it("as the function is another's by a pure one's name", async () => {
    // Arrange
    const other = "packages/one/tests/b.test.ts";
    const text = `import { expect } from "vitest";
const said = (n: number) => n;
export const t = async () => { expect(await Promise.resolve(1)).toBe(said(1)); };
`;

    // Act
    const { report } = await madeOf("expect(await p()).toBe(said(1));", [[other, text]]);

    // Assert
    expect(report).toMatchObject({
      changed: [{ file: FILE, places: 1 }],
      left: [{ file: other, left: { why: "order", before: "said(1)" } }],
    });
  });
});

describe("what isn't an await given to expect", () => {
  it.each([
    ["no await", "expect(1).toBe(1);"],
    ["resolved already", "await expect(await p()).resolves.toBe(1);"],
    ["nothing given", "expect().toBe(1);"],
    ["polled", "await expect.poll(async () => await p()).toBe(1);"],
  ])("is let be, and not told of: %s", async (_what, line) => {
    // Arrange, Act
    const { report, text } = await madeOf(line, []);

    // Assert
    expect(text).toBe(line);
    expect(report).toMatchObject({ changed: [], left: [] });
  });
});
