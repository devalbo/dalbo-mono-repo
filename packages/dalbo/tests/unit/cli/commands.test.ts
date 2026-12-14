import { describe, expect, it } from "vitest";
import { cliWordSchema } from "../../../src/cli/args.ts";
import { COMMANDS, HANDLERS } from "../../../src/cli/commands.ts";
import { USAGE } from "../../../src/cli/sliceCli.ts";

/** Each command the usage names: the words after `dalbo` before the first option or argument. */
const namedInUsage = (): readonly string[] => {
  const names = USAGE.split("\n").flatMap((line) => {
    const name = /^\s+(?:\S+=\S+ )?dalbo ([a-z][a-z ]*?)(?= [<[(-]|$)/u.exec(line)?.[1];
    return name === undefined || name === "help" ? [] : [name];
  });
  return [...new Set(names)];
};

describe("every command, declared once (slice-013a, Design 1)", () => {
  it("declares each command the usage names, and no other", () => {
    const declared = COMMANDS.map((each) => String(each.name));
    expect(new Set(declared).size).toBe(declared.length);
    expect(declared.toSorted()).toEqual(namedInUsage().toSorted());
  });

  it("runs each declared command through the handler of its first word", () => {
    for (const { name } of COMMANDS) {
      const [first = ""] = name.split(" ");
      expect(HANDLERS.has(cliWordSchema.parse(first))).toBe(true);
    }
  });
});
