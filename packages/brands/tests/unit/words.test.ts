import { describe, expect, it } from "vitest";
import { z } from "zod";
import {
  BrandRegistry,
  branded,
  orNone,
  tableRow,
  sentence,
  withUnit,
  wordOf,
} from "#src/index.ts";

const registry = new BrandRegistry();
const name = branded("Name", z.string().regex(/^[a-z]+(?: [a-z]+)*$/u), registry).schema();
const whole = branded("Whole", z.int().min(0), registry).schema();
const ms = withUnit(wordOf(whole), "ms");

/** What each slot of `pattern` holds in `words`, none where they don't match. */
const slotsIn = (pattern: RegExp, words: Parameters<RegExp["exec"]>[0]) =>
  pattern.exec(words)?.slice(1) ?? [];

describe("words", () => {
  it("a brand's word, from its schema alone, both ways", () => {
    // Act, Assert
    expect(wordOf(name).parse("ab")).toBe("ab");
    expect(wordOf(whole).parse("61")).toBe(61);
    expect(z.encode(wordOf(whole), whole.parse(61))).toBe("61");
    for (const wrong of ["007", "x", "-1", "1.5", ""]) {
      expect(() => wordOf(whole).parse(wrong)).toThrow(z.ZodError);
    }
  });

  it("a sentence: its pattern, its data and its words, the same three ways", () => {
    // Arrange
    const line = sentence("{who…}'s (a+b) {lock} took {wait…}, {hold…}", {
      who: name,
      lock: z.enum(["folder", "sq.lite"]),
      wait: ms,
      hold: orNone(ms, "-"),
    });

    // Act, Assert
    for (const words of [
      "slice add's (a+b) sq.lite took 61 ms, -",
      "poll's (a+b) folder took 0 ms, 7 ms",
    ]) {
      expect(line.say(line.read(words))).toBe(words);
      expect(line.captured(slotsIn(line.pattern, words))).toStrictEqual(line.read(words));
    }
    expect(line.read("poll's (a+b) folder took 0 ms, -")).toStrictEqual({
      who: "poll",
      lock: "folder",
      wait: 0,
      hold: null,
    });
    expect(() => line.read("poll's (a+b) sqxlite took 0 ms, -")).toThrow("isn't");
    expect(() => line.read("Poll's (a+b) folder took 0 ms, -")).toThrow(z.ZodError);
    expect(() => line.read("poll's (a+b) folder took 0 s, -")).toThrow(z.ZodError);
  });
});

describe("a sentence's slots, and a row", () => {
  it("a sentence with no slots, and one whose slots and words differ", () => {
    // Arrange
    const still = sentence("nothing is staged", {});

    // Act, Assert
    expect(still.say(still.read("nothing is staged"))).toBe("nothing is staged");
    expect(() => sentence("{a} b", {})).toThrow("has slots a");
    expect(sentence("{who} is on", { who: name }).read("poll is on")).toStrictEqual({
      who: "poll",
    });
  });

  it("a row, however it's lined up", () => {
    // Arrange
    const cells = tableRow({ who: name, runs: wordOf(whole), hold: orNone(ms, "-") });

    // Act, Assert
    expect(cells.read("  slice add     12       -")).toStrictEqual({
      who: "slice add",
      runs: 12,
      hold: null,
    });
    expect(cells.say(cells.read("slice add   12   3 ms"))).toBe("slice add  12  3 ms");
    expect(() => cells.read("slice add  12")).toThrow("has 2 cells");
  });
});

describe("a sentence, or a row, that couldn't be read back", () => {
  it("never says what it couldn't read back", () => {
    // Arrange
    const text = branded("Text", z.string(), registry).schema();
    const two = sentence("{a…} on {b…}", { a: text, b: text });

    // Act, Assert
    expect(() => two.say({ a: text.parse("x on y"), b: text.parse("z") })).toThrow("other data");

    // Arrange
    const one = sentence("{a} is on", { a: text });

    // Act, Assert
    expect(() => one.say({ a: text.parse("x y") })).toThrow("isn't");

    // Arrange
    const cells = tableRow({ a: text, b: orNone(text, "-") });

    // Act, Assert
    expect(() => cells.say({ a: text.parse("x  y"), b: null })).toThrow("has 3 cells");
    expect(() => cells.say({ a: text.parse("x"), b: text.parse("-") })).toThrow("other data");
  });
});

describe("a sentence's words", () => {
  it("a sentence whose words are given in another order than its slots", () => {
    // Arrange
    const line = sentence("{who} took {wait…}", { wait: ms, who: name });
    const said = "poll took 12 ms";

    // Act
    const data = line.read(said);

    // Assert
    expect(data).toStrictEqual({ who: "poll", wait: 12 });
    expect(line.say(data)).toBe(said);
  });
});

describe("a word with its unit", () => {
  it("is refused without it, not read as what's left once its last letters are cut", () => {
    // Arrange
    const line = sentence("poll took {wait…}", { wait: ms });

    // Assert
    expect(line.read("poll took 6100 ms")).toStrictEqual({ wait: 6100 });
    expect(() => line.read("poll took 6100")).toThrow(z.ZodError);
    expect(() => ms.parse("61 kb")).toThrow(z.ZodError);
  });
});
