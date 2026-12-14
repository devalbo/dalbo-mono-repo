import { argument, command, multiple, object, option, optional, or, string } from "@optique/core";
import { describe, expect, it } from "vitest";
import { COMMANDS } from "../../../src/cli/commands.ts";
import { SLICE_GROUP } from "../../../src/cli/sliceCli.ts";
import { commandNameSchema } from "../../../src/facts/kinds/brands.ts";
import {
  checkMarked,
  conflictWords,
  positionalWords,
  markOf,
  OptionUnmarked,
  safe,
  withheld,
  wordsOf,
} from "../../../src/recording/marks.ts";
import { recorded } from "../../../src/recording/recorded.ts";

const PASS = () => Promise.resolve(0);

describe("each option marked safe or withheld (slice-013a, Design 3, 10, 25)", () => {
  it("marks every word of every command dalbo has, --relay withheld and the rest safe", () => {
    for (const { name, parser } of COMMANDS) {
      expect(() => {
        checkMarked(name, parser);
      }).not.toThrow();
    }
    expect(markOf("--relay")).toBe("withheld");
    expect(markOf("--author")).toBe("safe");
    expect(markOf("SLICE")).toBe("safe");
    expect(markOf("--never-declared")).toBeNull();
  });

  it("throws at declaration, naming the command and each word, when one isn't marked", () => {
    const options = object({ kept: safe(option("--kept-x", string())), bare: option("--bare-x") });
    expect(() => recorded(commandNameSchema.parse("try it"), options, PASS)).toThrow(
      new OptionUnmarked("try it", ["--bare-x"]),
    );
  });

  it("refuses a word marked safe in one place and withheld in another", () => {
    safe(option("--twice-x", string()));
    expect(() => withheld(option("--twice-x", string()))).toThrow(conflictWords("--twice-x"));
    expect(() => withheld(argument(string({ metavar: "SECRET_X" })))).toThrow(
      positionalWords("SECRET_X"),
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
