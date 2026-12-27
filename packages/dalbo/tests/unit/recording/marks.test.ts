import { shownWords } from "dalbo-brands";
import {
  argument,
  command,
  merge,
  multiple,
  object,
  option,
  optional,
  or,
  passThrough,
  string,
} from "@optique/core";
import type { Usage } from "@optique/core/usage";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { COMMANDS } from "../../../src/cli/commands.ts";
import { SLICE_GROUP } from "../../../src/cli/sliceCli.ts";
import { commandNameSchema } from "dalbo-facts";
import {
  checkMarked,
  conflictWords,
  positionalWords,
  leavesOf,
  markOf,
  OptionUnmarked,
  safe,
  termUnknownWords,
  termWordSchema,
  withheld,
  wordsOf,
} from "../../../src/recording/marks.ts";
import { recorded } from "../../../src/recording/recorded.ts";
import { WHY } from "../../../src/recording/why.ts";

const PASS = () => Promise.resolve(0);

describe("each option marked safe or withheld (slice-013a, Design 3, 10, 25)", () => {
  it("marks every word of every command dalbo has, --relay withheld and the rest safe", () => {
    for (const { name, parser } of COMMANDS) {
      expect(() => {
        checkMarked(name, parser);
      }).not.toThrow();
    }
    expect(markOf(termWordSchema.parse("--relay"))).toBe("withheld");
    expect(markOf(termWordSchema.parse("--author"))).toBe("safe");
    expect(markOf(termWordSchema.parse("SLICE"))).toBe("safe");
    expect(markOf(termWordSchema.parse("--never-declared"))).toBeNull();
  });

  it("throws at declaration, naming the command and each word, when one isn't marked", () => {
    const options = merge(
      object({ kept: safe(option("--kept-x", string())), bare: option("--bare-x") }),
      WHY,
    );
    expect(() => recorded(commandNameSchema.parse("try it"), options, PASS)).toThrow(
      new OptionUnmarked(commandNameSchema.parse("try it"), [termWordSchema.parse("--bare-x")]),
    );
  });

  it("refuses a word marked safe in one place and withheld in another", () => {
    safe(option("--twice-x", string()));
    expect(() => withheld("a relay address")(option("--twice-x", string()))).toThrow(
      conflictWords(termWordSchema.parse("--twice-x")),
    );
    expect(() => withheld("a relay address")(argument(string({ metavar: "SECRET_X" })))).toThrow(
      positionalWords(termWordSchema.parse("SECRET_X")),
    );
  });

  it("finds the words of every branch: optional, multiple, one of several, an argument", () => {
    const parser = or(
      command("one", object({ a: optional(option("--a-x", string())) })),
      command(
        "two",
        object({ b: multiple(option("--b-x", string())), c: argument(string({ metavar: "C_X" })) }),
      ),
    );
    expect(wordsOf(parser.usage)).toEqual(["--a-x", "--b-x", "C_X"]);
    expect(wordsOf(SLICE_GROUP.usage)).toContain("--plan-from");
  });
});

describe("one walk over a usage, for the marks and the reader (slice-012b, Design 2)", () => {
  it("gives each option and argument, in order, and nothing for a command, a literal or an ellipsis", () => {
    const parser = command(
      "walk",
      object({ a: option("--a-w", string()), b: argument(string({ metavar: "B_W" })) }),
    );
    expect(leavesOf(parser.usage).map((leaf) => leaf.type)).toEqual(["option", "argument"]);
    expect(leavesOf([{ type: "literal", value: "--" }, { type: "ellipsis" }])).toEqual([]);
  });

  it("refuses to load a command taking a passthrough, as the marks can't keep or withhold what it takes", () => {
    const options = merge(
      object({ rest: safe(option("--rest-w", string())), raw: passThrough() }),
      WHY,
    );
    expect(() => recorded(commandNameSchema.parse("pass it"), options, PASS)).toThrow(
      termUnknownWords(shownWords("passthrough")),
    );
  });

  it("refuses a kind of term Optique adds later, at load", () => {
    const later = z.custom<Usage>().parse([{ type: "later" }]);
    expect(() => leavesOf(later)).toThrow(termUnknownWords(shownWords('{"type":"later"}')));
  });
});
