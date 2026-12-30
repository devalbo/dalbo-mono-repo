import { describe, expect, it } from "vitest";
import { formatUsage } from "@optique/core/usage";
import { COMMANDS, ROOT, USAGE } from "#src/cli/commands.ts";

/** Each command the usage names: the words after `dalbo` before the first option or argument. */
const namedInUsage = () => {
  const names = USAGE.split("\n").flatMap((line) => {
    const name = /^\s+(?:\S+=\S+ )?dalbo (?<name>[a-z][a-z ]*?)(?= [<[(-]|$)/u.exec(line)?.groups
      ?.name;
    return name === undefined ? [] : [name];
  });
  return [...new Set(names)];
};

describe("every command, declared once (slice-013a, Design 1)", () => {
  it("declares each command the usage names, and no other", () => {
    // Act
    const declared = COMMANDS.map((each) => String(each.name));

    // Assert
    expect(new Set(declared).size).toBe(declared.length);
    expect(declared.toSorted()).toStrictEqual(namedInUsage().toSorted());
  });

  it("reads each declared command through the one parser, and no other (slice-016a, step 5)", () => {
    // Act
    const lines = formatUsage("dalbo", ROOT.usage, { expandCommands: true }).split("\n");
    const read = lines.map(
      (line) => /^dalbo (?<name>[a-z][a-z ]*?)(?= [[(A-Z-]|$)/u.exec(line)?.groups?.name,
    );

    // Assert
    expect(read.map(String).toSorted((one, other) => one.localeCompare(other))).toStrictEqual(
      COMMANDS.map((each) => String(each.name)).toSorted((one, other) => one.localeCompare(other)),
    );
  });
});
