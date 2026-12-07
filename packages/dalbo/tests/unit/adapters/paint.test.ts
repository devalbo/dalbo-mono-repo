import { shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { colorWanted, paintFor } from "../../../src/adapters/paint.ts";

/** dalbo's words styled for a terminal (slice-002a1's plan, Design 3), with Node's styleText. */

const WORDS = shownWords("slice-003");

describe("paint", () => {
  it("colors on a terminal, unless NO_COLOR is set; never elsewhere", () => {
    expect(colorWanted(true, null)).toBe(true);
    expect(colorWanted(true, "1")).toBe(false);
    expect(colorWanted(false, null)).toBe(false);
  });

  it("styles each kind of words for a terminal when coloring", () => {
    const paint = paintFor(true);
    expect(paint("id", WORDS)).toBe("\u001B[1m\u001B[36mslice-003\u001B[39m\u001B[22m");
    expect(paint("free", WORDS)).toBe("\u001B[3mslice-003\u001B[23m");
    expect(paint("trouble", WORDS)).toBe("\u001B[35mslice-003\u001B[39m");
    expect(paint("command", WORDS)).toBe("\u001B[32mslice-003\u001B[39m");
    expect(paint("planned", WORDS)).toBe("\u001B[33mslice-003\u001B[39m");
    expect(paint("dropped", WORDS)).toBe("\u001B[90mslice-003\u001B[39m");
  });

  it("leaves words as they are when not coloring", () => {
    expect(paintFor(false)("id", WORDS)).toBe("slice-003");
  });
});
