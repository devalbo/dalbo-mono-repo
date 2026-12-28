import { describe, expect, it } from "vitest";
import { z } from "zod";
import { exportPathSchema } from "#src/quick/quick.contract.ts";
import { valuesWritten } from "#src/quick/contract/valuesWritten.ts";

/** QUICK-01c (slice-031g): the half of a package's fingerprint that types don't show, what it exports by value. */

const one = () => 1;
const NONE = new Set<never>();
const written = (entry: object) => valuesWritten(entry, NONE);

/** Each a promise a package makes, before and after a change its types don't show. */
const CHANGES: readonly (readonly [what: unknown, before: () => unknown, after: () => unknown])[] =
  [
    ["a longest length", () => z.string().max(7), () => z.string().max(8)],
    ["a pattern", () => z.string().regex(/^cl-/u), () => z.string().regex(/^cr-/u)],
    [
      "a field",
      () => z.object({ a: z.string() }),
      () => z.object({ a: z.string(), b: z.string() }),
    ],
    [
      "a field left out or not",
      () => z.object({ a: z.string() }),
      () => z.object({ a: z.string().optional() }),
    ],
    ["a word of a closed list", () => z.enum(["a", "b"]), () => z.enum(["a", "b", "c"])],
    [
      "what's put in where it's left out",
      () => z.string().default("a"),
      () => z.string().default("b"),
    ],
    [
      "what it's turned into",
      () => z.string().pipe(z.string().max(7)),
      () => z.string().pipe(z.string().max(8)),
    ],
    [
      "other keys refused or not",
      () => z.object({ a: z.string() }),
      () => z.strictObject({ a: z.string() }),
    ],
    ["a number", () => 7, () => 8],
    ["a RegExp's flags", () => /a/u, () => /a/iu],
  ];
/** Each place a value is met. */
const PLACES: readonly (readonly [where: unknown, put: (value: unknown) => unknown])[] = [
  ["by itself", (value) => value],
  ["in a table", (value) => ({ one: 1, two: value })],
  ["in a table's table", (value) => ({ one: { two: value } })],
  ["in a list", (value) => [1, value]],
  ["in a Map", (value) => new Map([["one", value]])],
  ["in a Set", (value) => new Set([value])],
];

describe("what an entry exports by value", () => {
  describe.each(PLACES)("%s", (_where, put) => {
    it.each(CHANGES)("is other for %s", (_what, before, after) => {
      // Act
      const was = written({ it: put(before()) });

      // Assert
      expect(was.refused).toEqual([]);

      // Act, Assert
      expect(written({ it: put(before()) })).toEqual(was);
      expect(written({ it: put(after()) }).text).not.toBe(was.text);
    });
  });

  it("is other for an export come, gone or named otherwise, a function too", () => {
    // Act
    const texts = [{}, { one }, { two: one }, { one, two: one }, { one: 1 }].map(
      (entry) => written(entry).text,
    );

    // Assert
    expect(new Set(texts).size).toBe(texts.length);
  });
});

describe("what an entry exports, by its keys, its order and what can't be written", () => {
  it("is other for a Map's key, and the same whatever order the exports are in", () => {
    // Act, Assert
    expect(written({ it: new Map([["a", 1]]) }).text).not.toBe(
      written({ it: new Map([["b", 1]]) }).text,
    );
    expect(written({ a: 1, b: 2 })).toEqual(written({ b: 2, a: 1 }));
  });

  it("refuses what it can't write, by where it is, but for what's named", () => {
    // Arrange
    class Table {
      readonly rows = 1;
    }
    const round: { again?: unknown } = {};
    round.again = round;
    const entry = { drawn: { facts: new Table() }, round, fine: 1 };
    const paths = ["drawn.facts", "round.again"].map((path) => exportPathSchema.parse(path));

    // Act, Assert
    expect(written(entry).refused).toEqual(paths);
    expect(valuesWritten(entry, new Set(paths)).refused).toEqual([]);
    expect(valuesWritten(entry, new Set(paths.slice(0, 1))).refused).toEqual(paths.slice(1));
  });
});
