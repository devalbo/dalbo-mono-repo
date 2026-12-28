import { shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { commandLine, lineBreak, message, optionName, value } from "@optique/core/message";
import { colorWanted, paintFor, sayFor, widthWanted } from "../../../src/adapters/paint.ts";
import { envValueSchema } from "../../../src/adapters/ports.ts";
import { terminalWidthSchema } from "../../../src/pages/views/view.contract.ts";

/** dalbo's words styled for a terminal (slice-002a1's plan, Design 3), with Node's styleText. */

const WORDS = shownWords("slice-003");

describe("paint", () => {
  it("colors on a terminal, unless NO_COLOR is set; never elsewhere", () => {
    // Act, Assert
    expect(colorWanted(true, null)).toBe(true);
    expect(colorWanted(true, envValueSchema.parse("1"))).toBe(false);
    expect(colorWanted(false, null)).toBe(false);
  });

  it("wraps messages to a terminal's width, and to none elsewhere", () => {
    // Act, Assert
    expect(widthWanted(true, 100)).toBe(100);
    expect(widthWanted(false, 100)).toBeNull();
  });

  it("has no width for a terminal that says it has no columns, or doesn't say", () => {
    // Act, Assert
    expect(widthWanted(true, 0)).toBeNull();
    expect(widthWanted(true, null)).toBeNull();
  });
});

describe("paint, each kind of words", () => {
  it("styles each kind of words for a terminal when coloring", () => {
    // Arrange
    const paint = paintFor(true);

    // Act, Assert
    expect({
      id: paint("id", WORDS),
      free: paint("free", WORDS),
      trouble: paint("trouble", WORDS),
      command: paint("command", WORDS),
      planned: paint("planned", WORDS),
      dropped: paint("dropped", WORDS),
      backlog: paint("backlog", WORDS),
    }).toEqual({
      id: "\u001B[1m\u001B[36mslice-003\u001B[39m\u001B[22m",
      free: "\u001B[3mslice-003\u001B[23m",
      trouble: "\u001B[35mslice-003\u001B[39m",
      command: "\u001B[32mslice-003\u001B[39m",
      planned: "\u001B[33mslice-003\u001B[39m",
      dropped: "\u001B[90mslice-003\u001B[39m",
      backlog: "\u001B[2mslice-003\u001B[22m",
    });
  });

  it("leaves words as they are when not coloring", () => {
    // Act, Assert
    expect(paintFor(false)("id", WORDS)).toBe("slice-003");
  });
});

/** A message with each kind of term dalbo styles, and a line break before what to do. */
const SAID = message`no slice ${value("slice-9")} for ${optionName("--onto")}${lineBreak()}run ${commandLine("dalbo slices")}`;

describe("say", () => {
  it("says a message plainly, values unquoted, when not coloring, and wraps only to a width", () => {
    // Act, Assert
    expect(sayFor(false, null)(SAID)).toBe("no slice slice-9 for --onto\nrun dalbo slices");
    expect(sayFor(false, terminalWidthSchema.parse(12))(SAID)).toBe(
      "no slice \nslice-9 for \n--onto\nrun \ndalbo slices",
    );
    expect(sayFor(false, null)(SAID, { within: "trouble" })).toBe(
      "no slice slice-9 for --onto\nrun dalbo slices",
    );
  });

  it("styles values, options and commands from paint's own table when coloring", () => {
    // Act, Assert
    expect(sayFor(true, null)(SAID)).toBe(
      "no slice \u001B[1mslice-9\u001B[0m for \u001B[36m--onto\u001B[0m\nrun \u001B[32mdalbo slices\u001B[0m",
    );
  });

  it("styles the whole as within says, put back after each term's own style", () => {
    // Act, Assert
    expect(sayFor(true, null)(message`no ${value("x")} here`, { within: "trouble" })).toBe(
      "\u001B[35mno \u001B[1mx\u001B[0m\u001B[35m here\u001B[39m",
    );
  });
});
