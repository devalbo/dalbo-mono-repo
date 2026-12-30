import { freeText } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { exportPathSchema } from "#src/quick/quick.contract.ts";
import { valuesWritten } from "#src/quick/contract/valuesWritten.ts";

/** QUICK-01c (slice-031g): the half of a package's fingerprint that types don't show, what it exports by value. */

const one = () => 1;
const NONE = new Set<never>();
/** What a planted entry's schema takes, whose length, pattern and default the rows change. */
const TEXT = freeText("any words, in a schema made to be written out and never to read one");

/** Each a promise a package makes, before and after a change its types don't show. */
const CHANGES = {
  "a longest length": { before: () => TEXT.max(7), after: () => TEXT.max(8) },
  "a pattern": { before: () => TEXT.regex(/^cl-/u), after: () => TEXT.regex(/^cr-/u) },
  "a field": {
    before: () => z.object({ a: TEXT }),
    after: () => z.object({ a: TEXT, b: TEXT }),
  },
  "a field left out or not": {
    before: () => z.object({ a: TEXT }),
    after: () => z.object({ a: TEXT.optional() }),
  },
  "a word of a closed list": {
    before: () => z.enum(["a", "b"]),
    after: () => z.enum(["a", "b", "c"]),
  },
  "what's put in where it's left out": {
    before: () => TEXT.default(TEXT.parse("a")),
    after: () => TEXT.default(TEXT.parse("b")),
  },
  "what it's turned into": {
    before: () => z.enum(["a", "b"]).pipe(z.enum(["a"])),
    after: () => z.enum(["a", "b"]).pipe(z.enum(["b"])),
  },
  "other keys refused or not": {
    before: () => z.object({ a: TEXT }),
    after: () => z.strictObject({ a: TEXT }),
  },
  "a number": { before: () => 7, after: () => 8 },
  "a RegExp's flags": { before: () => /a/u, after: () => /a/iu },
};
type Change = (typeof CHANGES)[keyof typeof CHANGES];
type Value = ReturnType<Change["before"] | Change["after"]>;
/** Each place a value is met. */
const PLACES = {
  "by itself": (value: Value) => value,
  "in a table": (value: Value) => ({ one: 1, two: value }),
  "in a table's table": (value: Value) => ({ one: { two: value } }),
  "in a list": (value: Value) => [1, value],
  "in a Map": (value: Value) => new Map<"one", Value>([["one", value]]),
  "in a Set": (value: Value) => new Set([value]),
};

describe("what an entry exports by value", () => {
  describe.each(Object.entries(PLACES))("%s", (_where, put) => {
    it.each(Object.entries(CHANGES))("is other for %s", (_what, { before, after }) => {
      // Act
      const was = valuesWritten({ it: put(before()) }, NONE);

      // Assert
      expect(was.refused).toStrictEqual([]);

      // Act, Assert
      expect(valuesWritten({ it: put(before()) }, NONE)).toStrictEqual(was);
      expect(valuesWritten({ it: put(after()) }, NONE).text).not.toBe(was.text);
    });
  });

  it("is other for an export come, gone or named otherwise, a function too", () => {
    // Act
    const texts = [{}, { one }, { two: one }, { one, two: one }, { one: 1 }].map(
      (entry) => valuesWritten(entry, NONE).text,
    );

    // Assert
    expect(new Set(texts).size).toBe(texts.length);
  });
});

/** What has itself in it. */
interface Round {
  readonly again: Round;
}

describe("what an entry exports, by its keys, its order and what can't be written", () => {
  it("is other for a Map's key, and the same whatever order the exports are in", () => {
    // Act, Assert
    expect(valuesWritten({ it: new Map<"a", 1>([["a", 1]]) }, NONE).text).not.toBe(
      valuesWritten({ it: new Map<"b", 1>([["b", 1]]) }, NONE).text,
    );
    expect(valuesWritten({ a: 1, b: 2 }, NONE)).toStrictEqual(valuesWritten({ b: 2, a: 1 }, NONE));
  });

  it("refuses what it can't write, by where it is, but for what's named", () => {
    // Arrange
    class Table {
      readonly rows = 1;
    }
    const round: Round = {
      get again() {
        return round;
      },
    };
    const entry = { drawn: { facts: new Table() }, round, fine: 1 };
    const paths = ["drawn.facts", "round.again"].map((path) => exportPathSchema.parse(path));

    // Act, Assert
    expect(valuesWritten(entry, NONE).refused).toStrictEqual(paths);
    expect(valuesWritten(entry, new Set(paths)).refused).toStrictEqual([]);
    expect(valuesWritten(entry, new Set(paths.slice(0, 1))).refused).toStrictEqual(paths.slice(1));
  });
});
