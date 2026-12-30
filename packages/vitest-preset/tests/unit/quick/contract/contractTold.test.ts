import { shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import {
  contractTold,
  type EntryLoaded,
  hashedOf,
  type TypesWritten,
  type UsedSum,
  whyOf,
} from "#src/quick/contract/contractTold.ts";
import { exportPathSchema, valuesTextSchema } from "#src/quick/quick.contract.ts";

/** What a package promises, told or not (slice-047g, Design 5): it never fails, and a change it can't rule out is another hash. */

const TYPES: TypesWritten = { is: "written", text: shownWords("export declare const a = 1;") };
const NO_TYPES: TypesWritten = {
  is: "refused",
  said: shownWords("\n  src/a.ts(3,1): error TS4023: no name\nand more\n"),
};
const SILENT: TypesWritten = { is: "refused", said: shownWords("") };
const loaded = (...refused: readonly ("a.b" | "c")[]): EntryLoaded => ({
  is: "loaded",
  values: {
    text: valuesTextSchema.parse("a = 1\n"),
    refused: refused.map((path) => exportPathSchema.parse(path)),
  },
});
const THREW: EntryLoaded = { is: "threw", said: shownWords("Error: no such file\n    at a.ts") };
const SOURCE = shownWords("a.ts: export const a = 1;");
const used = (sum: "one" | "two" | null): UsedSum => ({
  name: shownWords("dalbo-facts"),
  sum: sum === null ? null : shownWords(sum),
});

describe("a contract that can be told", () => {
  it("is its values and its types, and nothing of its source or of what it uses", () => {
    // Act
    const told = contractTold({
      types: TYPES,
      entry: loaded(),
      source: SOURCE,
      used: [used("one"), used(null)],
    });

    // Assert
    expect(told).toStrictEqual({ is: "written", text: "a = 1\nexport declare const a = 1;" });
    expect([hashedOf(told), whyOf(told)]).toStrictEqual(["a = 1\nexport declare const a = 1;", ""]);
  });
});

const hashed = (given: Parameters<typeof contractTold>[0]) => hashedOf(contractTold(given));

describe("a contract that can't", () => {
  it.each([
    [
      "its types refused",
      NO_TYPES,
      loaded(),
      "its types can't be written out: src/a.ts(3,1): error TS4023: no name",
    ],
    ["an export refused", TYPES, loaded("a.b", "c"), "can't write out a.b, c"],
    ["its entry throwing", TYPES, THREW, "its entry throws as it loads: Error: no such file"],
    [
      "both",
      SILENT,
      THREW,
      "its types can't be written out: it didn't say; its entry throws as it loads: Error: no such file",
    ],
  ])("says why, by one line: %s", (_what, types, entry, why) => {
    // Act
    const told = contractTold({ types, entry, source: SOURCE, used: [used("one")] });

    // Assert
    expect(told).toStrictEqual({ is: "cannot-tell", source: SOURCE, usedSums: ["one"], why });
    expect(whyOf(told)).toBe(why);
  });

  it("names a package it uses that has no sum, and goes by the rest", () => {
    // Act
    const told = contractTold({
      types: TYPES,
      entry: THREW,
      source: SOURCE,
      used: [used(null), used("two")],
    });

    // Assert
    expect(told).toMatchObject({ usedSums: ["two"] });
    expect(whyOf(told)).toContain("; dalbo-facts, which it uses, has no sum to go by");
  });
});

describe("the hash of a contract that can't be told", () => {
  it("is another when its source changes, or a package it uses does, and not for why", () => {
    // Arrange
    const first = hashed({ types: TYPES, entry: THREW, source: SOURCE, used: [used("one")] });

    // Act
    const changed = [
      hashed({ types: TYPES, entry: THREW, source: shownWords("other"), used: [used("one")] }),
      hashed({ types: TYPES, entry: THREW, source: SOURCE, used: [used("two")] }),
    ];

    // Assert
    expect(changed).not.toContain(first);
    expect(hashed({ types: NO_TYPES, entry: loaded(), source: SOURCE, used: [used("one")] })).toBe(
      first,
    );
  });
});
