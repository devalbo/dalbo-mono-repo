import { describe, expect, it } from "vitest";
import { judge } from "../../../src/workspace/judge.ts";
import { ABSENT, holding, NOT_READ, SECTIONS } from "./sections.ts";

/** What's in force (slice-043, CONFIG-03): the file and its backup, a row for each way they may be. */

const RIGHT = holding('{ "testWaiting": { "looks": 2 } }');
const OLDER = holding('{ "testWaiting": { "looks": 1 }, "testShowing": { "pages": false } }');
const WRONG = holding('{ "testWaiting": { "looks": 0 }, "testShowing": { "pages": true } }');
const NEWER = holding('{ "testNewer": {}, "testWaiting": { "look": 1 } }');
const judged = (...files: [typeof RIGHT, typeof RIGHT]) => {
  const { shown, inForce, keep } = judge(SECTIONS, ...files);
  const [looks, , , pages] = shown.settings.map(({ now }) => now);
  return { inForce, keep, problems: shown.problems.map(({ is }) => is), looks, pages };
};

describe("what's in force of the file and its backup", () => {
  it.each([
    ["with no backup", ABSENT, true],
    ["an older one", OLDER, true],
    ["one that isn't right", WRONG, true],
    ["one not read", NOT_READ, true],
    ["the same", RIGHT, false],
  ])("is a right file, kept but where the backup's the same: %s", (_case, backup, kept) => {
    expect(judged(RIGHT, backup)).toEqual({
      inForce: "file",
      keep: kept ? '{ "testWaiting": { "looks": 2 } }' : null,
      problems: [],
      looks: { shown: "2", from: "file" },
      pages: { shown: "true", from: "shipped" },
    });
  });

  it.each([
    ["wrong in one section", WRONG, "wrong"],
    ["gone", ABSENT, "gone"],
    ["not read", NOT_READ, "not-read"],
    ["not JSON", holding("{"), "not-json"],
  ])("is the whole of the backup, for a file that's %s", (_case, file, problem) => {
    expect(judged(file, OLDER)).toEqual({
      inForce: "backup",
      keep: null,
      problems: [problem],
      looks: { shown: "1", from: "backup" },
      pages: { shown: "false", from: "backup" },
    });
  });
});

describe("what's in force with no right file and no right backup", () => {
  it("is what's shipped with neither, and with a file of { }", () => {
    const shipped = { looks: { shown: "3", from: "shipped" }, problems: [] };
    expect(judged(ABSENT, ABSENT)).toMatchObject({ ...shipped, inForce: "shipped", keep: null });
    expect(judged(holding("{}"), ABSENT)).toMatchObject({
      ...shipped,
      inForce: "file",
      keep: "{}",
    });
  });

  it.each([
    ["wrong, with no backup", WRONG, ABSENT, ["wrong"]],
    ["wrong, with one wrong too", WRONG, NEWER, ["wrong"]],
    ["gone, with one wrong by this dalbo", ABSENT, NEWER, ["gone"]],
    ["gone, with one that can't be read", ABSENT, NOT_READ, ["gone"]],
    ["of names this dalbo doesn't know", NEWER, NEWER, ["not-known", "not-known"]],
  ])("is nothing, and never what's shipped: %s", (_case, file, backup, problems) => {
    expect(judged(file, backup)).toEqual({
      inForce: "nothing",
      keep: null,
      problems,
      looks: null,
      pages: null,
    });
  });
});

describe("a file that isn't JSON, or isn't sections by name", () => {
  it.each([
    ['{\n  "a": {\n    "b": 1\n    "c": 2\n  }\n}', "line 3: a comma is missing"],
    ['{\n  "a": [1 2]\n}', "line 2: a comma is missing"],
    ['{ "a": 1; }', "line 1: Expected ',' or '}' after property value in JSON at position 8"],
    ["{\n  a: 1 }", "line 1: Expected property name or '}' in JSON at position 4"],
    ["not JSON", "Unexpected token 'o', \"not JSON\" is not valid JSON"],
    ["", "Unexpected end of JSON input"],
    ["[]", "it isn't sections by name, in { }"],
  ])("%j says %s", (text, why) => {
    const [problem, ...others] = judge(SECTIONS, holding(text), ABSENT).shown.problems;
    expect([problem?.is, others]).toEqual(["not-json", []]);
    expect(problem).toHaveProperty("why", expect.stringContaining(why));
  });

  it("names a section with no name", () => {
    expect(judge(SECTIONS, holding('{ "": 1 }'), ABSENT).shown.problems).toEqual([
      { is: "not-known", found: '""' },
    ]);
  });
});
