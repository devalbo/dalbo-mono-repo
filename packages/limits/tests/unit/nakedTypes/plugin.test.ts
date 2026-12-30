import { parseSync, Visitor } from "vite";
import { describe, expect, it } from "vitest";
import plugin from "#src/nakedTypes/nakedTypesPlugin.ts";
import type { Words } from "#tests/helpers/written.ts";

/** The rule itself, in this process, where coverage sees it (slice-038b): found.test.ts has the lint run it. */

const saidOf = (text: Words) => {
  const said: Words[] = [];
  const rule = plugin.rules["no-naked-types"].create({
    report: ({ message }) => {
      said.push(message);
    },
  });
  new Visitor(rule).visit(parseSync("a.ts", text).program);
  return said;
};
const STRING = "a naked string: give it its brand";
const NUMBER = "a naked number: give it its brand";

describe("the rule", () => {
  it("is found by the name the check looks for", () => {
    // Assert
    expect([plugin.meta.name, Object.keys(plugin.rules)]).toStrictEqual([
      "brands",
      ["no-naked-types"],
    ]);
  });

  it.each([
    ["type A = [string, number];", [STRING, NUMBER]],
    ["type A = [String, Number];", [STRING, NUMBER]],
    ["type A = ReturnType<typeof String>;", [STRING]],
    ["type A = ReturnType<() => Brand>;", []],
    ["type A = ReturnType<typeof z.String>;", []],
    ["type A = ReturnType;", []],
    ["type A = z.String;", []],
    ["type A = Brand<Other>;", []],
    ["type A = (typeof KINDS)[number];", []],
    ["type A = B[number][number];", []],
    ["type A = string[][number];", [STRING]],
    ["type A = B[string];", [STRING]],
    ["type A = [number];", [NUMBER]],
    ["type A = B[number | string];", [NUMBER, STRING]],
    ["type A = { [b: number]: C };", [NUMBER]],
  ])("says of %s what it finds", (text, said) => {
    // Act, Assert
    expect(saidOf(text)).toStrictEqual(said);
  });
});
