import { describe, expect, it } from "vitest";
import { NOTHING, swept, sweptIn, sweptWith } from "#tests/unit/helpers/alone.ts";
import type { Text } from "#src/sweeps/code.ts";

/** What a moved await is called: for what it holds, and never a name that's taken, `awaited…` or a number (slice-064a, Design 8). */

const RAN = [{ called: "cli", gives: "ran" }];

type Row = readonly Text[];

/** What's awaited, and its const's name. */
const NAMED: readonly Row[] = [
  ["a verb alone", 'store.create("Ada")', "created"],
  ["a verb before it", "createProfile()", "profile"],
  ["a preposition after it", "auditSourceOf(game)", "auditSource"],
  ["two of them", "rowsOfIn(game)", "rows"],
  ["a call's call", "makeAuditBy(x)(source)", "audited"],
  ["a finder", 'screen.findByRole("button")', "found"],
  ["a call in brackets", "(load())", "loaded"],
  ["a property", "page.ready", "ready"],
  ["a new", "new Promise<number>(go)", "promise"],
  ["capitals and a word", "URLText()", "urlText"],
  ["capitals alone", "URL()", "url"],
];

describe("the name of a moved await", () => {
  it.each(NAMED)("is what it holds, from %s", async (_what, operand, name) => {
    // Arrange, Act
    const { flat } = await sweptIn(`return [await ${operand}];`);

    // Assert
    expect(flat).toContain(`const ${name} = await `);
  });

  it("is what codemods.json gives, before the key it's the value of", async () => {
    // Arrange, Act
    const { flat, report } = await sweptWith(
      "export const f = async () => ({ exit: await cli() });\n",
      { ...NOTHING, names: RAN },
    );

    // Assert
    expect(flat).toContain("const ran = await cli(); return ({ exit: ran });");
    expect(report).toMatchObject({ names: [{ called: "cli", given: "ran", times: 1 }] });
  });

  it("is the next best where the best is taken", async () => {
    // Arrange, Act
    const { flat } = await sweptWith(
      "export const f = async (ran: number) => ({ exit: await cli(ran) });\n",
      { ...NOTHING, names: RAN },
    );

    // Assert
    expect(flat).toContain("const exit = await cli(ran);");
  });
});

describe("the name of a moved await, by its key and in the report", () => {
  it("is what it holds where its key is in quotes", async () => {
    // Arrange, Act
    const { flat } = await sweptIn('return { "a-b": await load() };');

    // Assert
    expect(flat).toContain('return { "a-b": loaded };');
  });

  it("is counted by function, the most given first", async () => {
    // Arrange, Act
    const { report } = await swept(
      "const a = async () => [await write()];\nconst b = async () => [await load()];\nconst c = async () => [await load()];\nconst d = async () => [await page.ready];\n",
    );

    // Assert
    expect(report).toMatchObject({
      names: [
        { called: "load", given: "loaded", times: 2 },
        { called: "write", given: "written", times: 1 },
        { called: null, given: "ready", times: 1 },
      ],
    });
  });
});

/** A file that has `loaded` already. */
const AROUND: readonly Row[] = [
  ["an import", 'import loaded from "./l.ts";\nexport const f = async () => [await load()];\n'],
  [
    "one renamed",
    'import { a as loaded } from "./l.ts";\nexport const f = async () => [await load()];\n',
  ],
  ["a function", "function loaded() {}\nexport const f = async () => [await load()];\n"],
  ["a class", "class loaded {}\nexport const f = async () => [await load()];\n"],
  [
    "a name in a name",
    "const { a: [loaded] } = x;\nexport const f = async () => [await load()];\n",
  ],
  ["what a function's given", "export const f = (loaded: number) => async () => [await load()];\n"],
  ["a loop's", "for (const loaded of xs) { use(async () => [await load()]); }\n"],
  ["a catch's", "try { use(); } catch (loaded) { use(async () => [await load()]); }\n"],
  ["the file's own, at its top", "const loaded = 1;\nexport const x = [loaded, await load()];\n"],
];

describe("an await left for want of a name", () => {
  it.each([
    ["it's called what it gives", "return [await cli()];", "cli"],
    ["what's called has no name", "return [await fns[0]()];", null],
    ["it's no call and no name", "return [await (a ?? b)];", null],
    ["its name is what's awaited", "return [await ready];", null],
    ["it would be a word of the language's", "return [await store.delete()];", "delete"],
    ["it would be undefined", "return [await getUndefined()];", "getUndefined"],
  ])("as %s", async (_what, body, called) => {
    // Arrange, Act
    const { flat, report } = await sweptIn(body);

    // Assert
    expect(flat).toContain(body);
    expect(report).toMatchObject({ changed: [], left: [{ left: { why: "no-name", called } }] });
  });

  it("as another in its function has it, or one around it", async () => {
    // Arrange, Act
    const { report } = await sweptIn(
      "use(await load());\n  use(await load());\n  use(async () => [await load()]);",
    );

    // Assert
    expect(report).toMatchObject({
      changed: [{ places: 1 }],
      left: [
        { line: 3, left: { why: "no-name", called: "load" } },
        { line: 4, left: { why: "no-name", called: "load" } },
      ],
    });
  });
});

describe("a name that's in reach", () => {
  it.each(AROUND)("isn't given, declared around it: %s", async (_what, source) => {
    // Arrange, Act
    const { report } = await swept(source);

    // Assert
    expect(report).toMatchObject({ changed: [], left: [{ left: { why: "no-name" } }] });
  });

  it("isn't given, had by the one inside it, which moves first", async () => {
    // Arrange, Act
    const { flat, report } = await sweptIn("return [await await load()];");

    // Assert
    expect(flat).toContain("const loaded = await load(); return [await loaded];");
    expect(report).toMatchObject({ left: [{ left: { why: "no-name", called: null } }] });
  });

  it("is given where only a member has it: a property, a method or a type's part", async () => {
    // Arrange, Act
    const { flat } = await sweptIn(
      "const o = { loaded: 1 };\n  class C { loaded() {} }\n  type T = ns.loaded;\n  return [await load(), o.loaded];",
    );

    // Assert
    expect(flat).toContain("const loaded = await load();");
  });
});
