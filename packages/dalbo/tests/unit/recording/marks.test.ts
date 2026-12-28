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
import { describe, expect, it } from "vitest";
import { PASSED } from "#src/cli/args.ts";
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

const passes = () => Promise.resolve(PASSED);

/** Options kept, or taking an argument, as the commands below declare them. */
const TWICE = option("--twice-x", string());
const KEPT = option("--kept-x", string());
const SECRET = argument(string({ metavar: "SECRET_X" }));
const A = option("--a-x", string());
const C = argument(string({ metavar: "C_X" }));
const WALKED = option("--a-w", string());
const B = argument(string({ metavar: "B_W" }));
const MANY = multiple(option("--b-x", string()));
const REST = option("--rest-w", string());

describe("each option marked safe or withheld (slice-013a, Design 3, 10, 25)", () => {
  it("marks every word of every command dalbo has, --relay withheld and the rest safe", () => {
    // Act, Assert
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
    // Arrange
    const options = merge(object({ kept: safe(KEPT), bare: option("--bare-x") }), WHY);

    // Act, Assert
    expect(() => recorded(commandNameSchema.parse("try it"), options, passes)).toThrow(
      new OptionUnmarked(commandNameSchema.parse("try it"), [termWordSchema.parse("--bare-x")]),
    );
  });

  it("refuses a word marked safe in one place and withheld in another", () => {
    // Arrange
    safe(TWICE);

    // Act, Assert
    expect(() => withheld("a relay address")(TWICE)).toThrow(
      conflictWords(termWordSchema.parse("--twice-x")),
    );
    expect(() => withheld("a relay address")(SECRET)).toThrow(
      positionalWords(termWordSchema.parse("SECRET_X")),
    );
  });

  it("finds the words of every branch: optional, multiple, one of several, an argument", () => {
    // Arrange
    const one = command("one", object({ a: optional(A) }));
    const parser = or(one, command("two", object({ b: MANY, c: C })));

    // Act, Assert
    expect(wordsOf(parser.usage)).toEqual(["--a-x", "--b-x", "C_X"]);
    expect(wordsOf(SLICE_GROUP.usage)).toContain("--plan-from");
  });
});

describe("one walk over a usage, for the marks and the reader (slice-012b, Design 2)", () => {
  it("gives each option and argument, in order, and nothing for a command, a literal or an ellipsis", () => {
    // Arrange
    const parser = command("walk", object({ a: WALKED, b: B }));

    // Act
    const leaves = leavesOf(parser.usage);

    // Assert
    expect(leaves.map((leaf) => leaf.type)).toEqual(["option", "argument"]);

    // Act, Assert
    expect(leavesOf([{ type: "literal", value: "--" }, { type: "ellipsis" }])).toEqual([]);
  });

  it("refuses to load a command taking a passthrough, as the marks can't keep or withhold what it takes", () => {
    // Arrange
    const options = merge(object({ rest: safe(REST), raw: passThrough() }), WHY);

    // Act, Assert
    expect(() => recorded(commandNameSchema.parse("pass it"), options, passes)).toThrow(
      termUnknownWords(shownWords("passthrough")),
    );
  });
});
