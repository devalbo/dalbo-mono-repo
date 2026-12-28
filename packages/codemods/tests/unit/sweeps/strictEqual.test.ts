import { describe, expect, it } from "vitest";
import { codemodAskedSchema, type Saving } from "#src/codemod.contract.ts";
import { runCodemod } from "#src/run/runCodemod.ts";
import { madeRepo } from "#tests/unit/helpers/repo.ts";
import type { Text } from "#src/sweeps/code.ts";

const ASKED = codemodAskedSchema.parse({ codemod: "strict-equal", under: ["packages"] });
const FILE = "packages/one/tests/a.test.ts";
const WRITES: Saving = "writes";

/** What `lines` come to, with vitest's `expect` imported before them. */
const madeOf = async (lines: Text) => {
  const from = 'import { expect } from "vitest";\n';
  const repo = madeRepo([[FILE, `${from}${lines}\n`]], []);
  const report = await runCodemod(ASKED, WRITES, repo);
  return { report, text: repo.textOf(FILE).replace(from, "").trimEnd() };
};

describe("a toEqual on what expect gives", () => {
  it.each([
    ["alone", "expect(1).toEqual(1);", "expect(1).toStrictEqual(1);"],
    ["with a message", 'expect(1, "one").toEqual(1);', 'expect(1, "one").toStrictEqual(1);'],
    ["of a promise", "expect(p).resolves.toEqual(1);", "expect(p).resolves.toStrictEqual(1);"],
    ["asked again", "expect.poll(f).toEqual(1);", "expect.poll(f).toStrictEqual(1);"],
    ["over two lines", "expect(1)\n  .toEqual(1);", "expect(1)\n  .toStrictEqual(1);"],
  ])("is made strict, %s", async (_what, before, after) => {
    // Arrange, Act
    const { report, text } = await madeOf(before);

    // Assert
    expect(text).toBe(after);
    expect(report).toMatchObject({ changed: [{ file: FILE, places: 1 }], left: [] });
  });

  it.each([
    ["alone", "\nexpect(1).not.toEqual(2);"],
    ["of a promise", "\nexpect(p).resolves.not.toEqual(2);"],
  ])("is left after a .not, %s, and its line told", async (_what, lines) => {
    // Arrange, Act
    const { report, text } = await madeOf(lines);

    // Assert
    expect(text).toBe(lines);
    expect(report).toMatchObject({
      changed: [],
      left: [{ file: FILE, line: 3, left: { why: "negated" } }],
    });
  });

  it("is made strict where expect was handed to the test", async () => {
    // Arrange
    const repo = madeRepo([[FILE, "it('', ({ expect }) => { expect(1).toEqual(1); });\n"]], []);

    // Act
    await runCodemod(ASKED, WRITES, repo);

    // Assert
    expect(repo.textOf(FILE)).toContain("toStrictEqual(1)");
  });
});

describe("any other toEqual", () => {
  it.each([
    ["a function's of our own", "const expect = (n) => n;\nexpect(1).toEqual(1);"],
    ["another library's", 'import { expect } from "chai";\nexpect(1).toEqual(1);'],
    ["a thing's own", "shapes.toEqual(1);\nshapes().toEqual(1);\nshapes[0].toEqual(1);"],
    ["called by itself", "toEqual(1);"],
  ])("is let be: %s", async (_what, lines) => {
    // Arrange
    const repo = madeRepo([[FILE, lines]], []);

    // Act
    const report = await runCodemod(ASKED, WRITES, repo);

    // Assert
    expect(repo.textOf(FILE)).toBe(lines);
    expect(report).toMatchObject({ changed: [], left: [] });
  });
});
