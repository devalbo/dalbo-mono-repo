import { describe, expect, it } from "vitest";
import { codemodReportSchema } from "#src/codemod.contract.ts";
import { awaitAlone, became, FAR, TOP } from "#tests/helpers/cases.ts";
import { type Given, laidOut, ONE, ranOn, type Source } from "#tests/helpers/onFiles.ts";

/** slice-064a, Design 8: an `await` inside something else is given a line and a name of its own, or left, and never a bad name. */

const ASKED = awaitAlone(FAR);
const SET_UP =
  "declare const cli: (word: string) => Promise<number>;\ndeclare const put: (a: unknown, b: unknown) => void;\ndeclare const on: boolean;\n";
const GIVEN: Given = {
  names: [{ called: "cli", gives: "ran" }],
  pure: [{ called: "tidy", definedIn: { is: "package", package: "tidy" }, why: "it only trims" }],
};
const inside = (body: Source): Source => `${SET_UP}export const one = async () => { ${body} };`;

describe("an await inside something else", () => {
  it.each<[what: Source, before: Source, after: Source]>([
    ["an argument", 'put(await cli("a"), 1);', 'const ran = await cli("a"); put(ran, 1);'],
    [
      "after a pure function's answer",
      'put(tidy("a"), await cli("a"));',
      'const ran = await cli("a"); put(tidy("a"), ran);',
    ],
    [
      "what's returned",
      'return { n: await cli("a") };',
      'const ran = await cli("a"); return { n: ran };',
    ],
  ])("has a line and its given name: %s", async (_what, before, after) => {
    // Act
    const { source, left, changed } = await became(ASKED, inside(before), GIVEN);

    // Assert
    expect(source).toBe(laidOut(inside(after)));
    expect(left).toStrictEqual([]);
    expect(changed).toStrictEqual([1]);
  });

  it.each<Source>([
    'const n = await cli("a"); put(n, 1);',
    'await cli("a");',
    'return await cli("a");',
  ])("is as it was where it stands alone: %s", async (body) => {
    // Act
    const found = await became(ASKED, inside(body), GIVEN);

    // Assert
    expect(found).toStrictEqual({ source: laidOut(inside(body)), left: [], changed: [] });
  });
});

describe("one left, as it would run sooner, or where it mightn't have", () => {
  it.each<[what: Source, body: Source]>([
    ["after a call nobody says is pure", 'const next = () => 1; put(next(), await cli("a"));'],
    ["on one side of &&", 'put(on && (await cli("a")), 1);'],
    ["on one side of a choice", 'put(on ? await cli("a") : 0, 1);'],
    ["on the right of ??", 'const n: number | null = null; put(n ?? (await cli("a")), 1);'],
    ["in what a loop asks each time", 'while ((await cli("a")) > 0) put(1, 1);'],
    ["after a field that's read", 'const box = { n: 1 }; put(box.n, await cli("a"));'],
    ["after a let that's read", 'let n = 1; n += 1; put(n, await cli("a"));'],
    ["after a ?.", 'const box: { put?: typeof put } = {}; box.put?.(await cli("a"), 1);'],
    ["after a let by its name alone", 'let n = 1; n += 1; put({ n, m: await cli("a") }, 1);'],
    ["after a list that's spread", 'const l = [1]; put([...l, await cli("a")], 1);'],
    [
      "a default, asked only where there's none",
      'const box: { m?: number } = {}; const { m = await cli("a") } = box; put(m, 1);',
    ],
    ["a default in a list", 'const l: number[] = []; const [m = await cli("a")] = l; put(m, 1);'],
    ["after another const of its statement", 'const a = "a", b = [await cli(a)]; put(b, 1);'],
    [
      "in an else's question",
      'if (on) { put(1, 1); } else if ((await cli("a")) > 0) { put(2, 2); }',
    ],
  ])("%s", async (_what, body) => {
    // Act
    const { source, left } = await became(ASKED, inside(body), GIVEN);

    // Assert
    expect(source).toBe(laidOut(inside(body)));
    expect(left).toMatchObject([{ why: "order" }]);
  });
});

describe("one left, by what its neighbours are", () => {
  it("is so after an await that stays where it is, or the second would run first", async () => {
    // Arrange
    const body = 'const other = () => Promise.resolve(1); put(await other(), await cli("a"));';

    // Act
    const { source, left } = await became(ASKED, inside(body), GIVEN);

    // Assert
    expect(source).toBe(laidOut(inside(body)));
    expect(left).toMatchObject([{ why: "no-name", called: "other" }, { why: "order" }]);
  });

  it("is so of two functions of one name, but for the pure one's calls", async () => {
    // Arrange
    const body =
      'put(tidy("a"), await cli("a")); { const tidy = () => cli("b"); put(tidy(), await cli("c")); }';

    // Act
    const { source, left, changed } = await became(ASKED, inside(body), GIVEN);

    // Assert
    const moved = 'const ran = await cli("a"); put(tidy("a"), ran);';

    expect(source).toBe(laidOut(inside(body.replace('put(tidy("a"), await cli("a"));', moved))));
    expect(left).toMatchObject([{ why: "order" }]);
    expect(changed).toStrictEqual([1]);
  });
});

describe("one after an if with no braces", () => {
  it("is given them, or is left, and never runs where the if is no", async () => {
    // Arrange
    const body = 'if (on) put(await cli("a"), 1);';
    const braced = 'if (on) { const ran = await cli("a"); put(ran, 1); }';

    // Act
    const { source } = await became(ASKED, inside(body), GIVEN);

    // Assert
    expect([body, braced].map((each) => laidOut(inside(each)))).toContain(source);
  });
});

describe("one left for want of a good name", () => {
  it.each<[what: Source, body: Source, given: Given]>([
    [
      "its function's own, a noun, and no row gives one",
      'put(await cli("a"), 1);',
      { names: [], pure: [] },
    ],
    ["the name given is a const's there", 'const ran = 1; put(await cli("a"), ran);', GIVEN],
    [
      "the name given is a function's, used in it",
      'const ran = () => 1; put(await cli("a"), 1); ran();',
      GIVEN,
    ],
  ])("%s", async (_what, body, given) => {
    // Act
    const { source, left } = await became(ASKED, inside(body), given);

    // Assert
    expect(source).toBe(laidOut(inside(body)));
    expect(left).toStrictEqual([{ why: "no-name", called: "cli" }]);
  });

  it("is the second of two that would share it: no number is ever added", async () => {
    // Arrange
    const body = 'put(await cli("a"), 1); put(await cli("b"), 2);';

    // Act
    const { source, left } = await became(ASKED, inside(body), GIVEN);

    // Assert
    expect(source).not.toMatch(/awaited|ran\d/u);
    expect(left).toStrictEqual([{ why: "no-name", called: "cli" }]);
  });
});

describe("what a run says besides", () => {
  it("is each name it gave, by the function, and how many times", async () => {
    // Arrange
    const twice = `${inside('put(await cli("a"), 1);')}\nexport const two = async () => { put(await cli("b"), 1); };`;

    // Act
    const { answer } = await ranOn({ files: { [ONE]: TOP + twice }, asked: ASKED, given: GIVEN });

    // Assert
    expect(answer).toMatchObject({ names: [{ called: "cli", given: "ran", times: 2 }] });
  });

  it("is each function and file that would be long, counted once changed", async () => {
    // Arrange
    const long = `import { expect } from "vitest";
declare const cli: (word: string) => Promise<number>;
declare const put: (a: unknown) => void;

export const one = async () => {
  // A comment counts, and so does a blank line.

  put(await cli("a"));
};
void expect;
`;
    const asked = awaitAlone({
      longestFunction: { most: 9, tellFrom: 6 },
      longestFile: { most: 99, tellFrom: 11 },
    });

    // Act
    const { answer } = await ranOn({
      files: { [ONE]: long },
      asked,
      saving: "only-says",
      given: GIVEN,
    });

    // Assert
    const { grown } = codemodReportSchema.parse(answer);
    expect(grown).toContainEqual({ file: ONE, functionAt: 5, lines: 6 });
    expect(grown).toContainEqual({ file: ONE, functionAt: null, lines: 11 });
  });
});
