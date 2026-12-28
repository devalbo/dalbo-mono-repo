import { describe, expect, it } from "vitest";
import { askedOf, became } from "#tests/helpers/cases.ts";
import { type Given, laidOut, type Source } from "#tests/helpers/onFiles.ts";

/** slice-064a, Design 6: `expect(await x).toBe(1)` becomes `await expect(x).resolves.toBe(1)`, but where that could mean something else. */

const ASKED = askedOf("expect-resolves");
const SET_UP =
  "declare const got: () => Promise<number>;\ndeclare const said: (n: number) => number;\ndeclare const box: { n: number };\n";
const PURE: Given = {
  names: [],
  pure: [
    { called: "tidy", definedIn: { is: "package", package: "tidy" }, why: "it only trims" },
    {
      called: "said",
      definedIn: { is: "file", file: "packages/a/tests/one.test.ts" },
      why: "it only adds",
    },
  ],
};

describe("an awaited value given to expect", () => {
  it.each<[what: Source, before: Source, after: Source]>([
    ["plain", "expect(await got()).toBe(1);", "await expect(got()).resolves.toBe(1);"],
    ["after .not", "expect(await got()).not.toBe(1);", "await expect(got()).resolves.not.toBe(1);"],
    [
      "over more than one line",
      "expect(\n  await got(),\n)\n  .not\n  .toBe(1);",
      "await expect(got()).resolves.not.toBe(1);",
    ],
    [
      "with a message",
      'expect(await got(), "how many").toBe(1);',
      'await expect(got(), "how many").resolves.toBe(1);',
    ],
    [
      "beside a const",
      "const one = 1; expect(await got()).toBe(one);",
      "const one = 1; await expect(got()).resolves.toBe(one);",
    ],
    [
      "with a pure function's answer",
      'expect(await got()).toBe(tidy(" 1"));',
      'await expect(got()).resolves.toBe(tidy(" 1"));',
    ],
  ])("is given as its promise: %s", async (_what, before, after) => {
    // Act
    const { source, left, changed } = await became(ASKED, SET_UP + before, PURE);

    // Assert
    expect(source).toBe(laidOut(SET_UP + after));
    expect(left).toStrictEqual([]);
    expect(changed).toStrictEqual([1]);
  });
});

describe("one left for a person, as something would be worked out sooner", () => {
  it.each<[what: Source, body: Source]>([
    ["the argument awaits", "expect(await got()).toBe(await got());"],
    [
      "the argument calls what nobody says is pure",
      "declare const next: () => number; expect(await got()).toBe(next());",
    ],
    ["the argument reads a field", "expect(await got()).toBe(box.n);"],
    ["the argument is a let", "let n = 1; n += 1; expect(await got()).toBe(n);"],
    [
      "the message calls",
      "declare const words: () => string; expect(await got(), words()).toBe(1);",
    ],
    ["the message is a let", 'let m = "a"; m += "b"; expect(await got(), m).toBe(1);'],
    [
      "the argument has a let by its name alone",
      "let n = 1; n += 1; expect(await got()).toEqual({ n });",
    ],
    ["the argument spreads a list", "const l = [1]; expect(await got()).toEqual([...l]);"],
    ["the argument spreads an object", "expect(await got()).toEqual({ ...box });"],
    ["it's deep in the argument", "expect(await got()).toEqual({ a: [box.n] });"],
  ])("%s", async (_what, body) => {
    // Act
    const { source, left, changed } = await became(ASKED, SET_UP + body, PURE);

    // Assert
    expect(source).toBe(laidOut(SET_UP + body));
    expect(left).toMatchObject([{ why: "order" }]);
    expect(changed).toStrictEqual([]);
  });

  it("is so of a function by a pure one's name, defined elsewhere", async () => {
    // Arrange
    const body =
      'const own = { tidy: (text: string) => text }; { const { tidy } = own; expect(await got()).toBe(tidy("a")); }';

    // Act
    const { source, left } = await became(ASKED, SET_UP + body, PURE);

    // Assert
    expect(source).toBe(laidOut(SET_UP + body));
    expect(left).toMatchObject([{ why: "order" }]);
  });
});

describe("one left, as what's awaited isn't always a promise", () => {
  it.each<[what: Source, type: Source]>([
    ["never one", "number"],
    ["one or a plain value", "number | Promise<number>"],
    ["anything", "any"],
  ])("%s", async (_what, type) => {
    // Arrange
    const body = `declare const maybe: () => ${type}; expect(await maybe()).toBe(1);`;

    // Act
    const { source, left } = await became(ASKED, body);

    // Assert
    expect(source).toBe(laidOut(body));
    expect(left).toStrictEqual([{ why: "not-always-a-promise" }]);
  });
});

describe("what isn't one of these", () => {
  it.each<Source>([
    "await expect.poll(async () => await got()).toBe(1);",
    "await expect(got()).resolves.toBe(1);",
    "const n = await got(); expect(n).toBe(1);",
  ])("is as it was, and isn't told of: %s", async (body) => {
    // Act
    const found = await became(ASKED, SET_UP + body);

    // Assert
    expect(found).toStrictEqual({ source: laidOut(SET_UP + body), left: [], changed: [] });
  });

  it("is so of an expect that isn't Vitest's", async () => {
    // Arrange
    const body =
      "{ const expect = (n: number) => ({ toBe: (m: number) => n === m }); expect(await got()).toBe(1); }";

    // Act
    const found = await became(ASKED, SET_UP + body);

    // Assert
    expect(found).toStrictEqual({ source: laidOut(SET_UP + body), left: [], changed: [] });
  });
});
