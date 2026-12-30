import { parseSync, Visitor } from "vite";
import { describe, expect, it } from "vitest";
import plugin from "#src/partRules/partRulesPlugin.ts";
import type { Words } from "#tests/helpers/written.ts";
import { BY_NAME, LET_BY, NOT_TOLD } from "./ways.ts";

/** The rule itself, in this process, where coverage sees it (slice-063): found.test.ts has the lint run it. */

const saidOf = (text: Words) => {
  const said: Words[] = [];
  const { Program: whole, ...rule } = plugin.rules["what-it-uses"].create({
    report: ({ message }) => {
      said.push(message);
    },
  });
  const { program, comments } = parseSync("a.ts", text);
  // The lint gives a file's comments with it, and this parser beside it.
  whole({ type: "Program", comments });
  new Visitor(rule).visit(program);
  return said;
};

describe("the rule", () => {
  it("is found by the name the check looks for", () => {
    // Assert
    expect([plugin.meta.name, Object.keys(plugin.rules)]).toStrictEqual([
      "parts",
      ["what-it-uses", "store-named"],
    ]);
  });

  it.each([...BY_NAME, ...NOT_TOLD])("says something of %s", (text, { length }) => {
    // Act
    const said = saidOf(text).filter((one) => one !== "used: node:module");

    // Assert
    expect(said).toHaveLength(length);
  });

  it.each(LET_BY)("says only what's imported of %s", (text) => {
    // Act
    const kept = saidOf(text).filter((said) => !/^(?:used|passed-on): /u.test(said));

    // Assert
    expect(kept).toStrictEqual([]);
  });

  it("says each package a string names, and each as it's written", () => {
    // Act, Assert
    expect(saidOf('const a = "dalbo-store-json/dalbo-store-evolu"; import "b/c";')).toStrictEqual([
      "named: dalbo-store-evolu",
      "named: dalbo-store-json",
      "used: b/c",
    ]);
  });
});
