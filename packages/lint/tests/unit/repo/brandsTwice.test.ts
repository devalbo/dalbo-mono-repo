import { repoPathSchema } from "dalbo-limits";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import {
  brandNameWrittenSchema,
  brandPlaceSchema,
  brandTwiceSchema,
} from "#src/repo/brandNames.contract.ts";
import { brandsTwice } from "#src/repo/brandNames.ts";

/** The names two files define (slice-047c, Design 1). By cl-rv1, from the contract. */

const FACTS = "packages/facts/src/basics/paths.ts";
const PRESET = "packages/vitest-preset/src/quick/quick.contract.ts";
const DALBO = "packages/dalbo/tests/unit/paths.test.ts";

/** Definitions, each as its name, its file and its line. */
const foundSchema = z
  .array(z.tuple([brandNameWrittenSchema, repoPathSchema, brandPlaceSchema.shape.line]))
  .transform((rows) => rows.map(([name, file, line]) => ({ name, at: { file, line } })));

describe("the names two files define", () => {
  it("are none where each is in one file, one twice in its own among them", () => {
    // Act
    const twice = brandsTwice(
      foundSchema.parse([
        ["RegistryTestClash", FACTS, 4],
        ["RegistryTestClash", FACTS, 9],
        ["FileText", FACTS, 11],
        ["FileTexts", PRESET, 11],
      ]),
    );

    // Assert
    expect(twice).toStrictEqual([]);
  });
});

describe("the names two files define, said", () => {
  it("are given by name, each with every place, by file and then by line as a number", () => {
    // Act
    const twice = brandsTwice(
      foundSchema.parse([
        ["PackageFolder", PRESET, 3],
        ["FileText", PRESET, 47],
        ["FileText", FACTS, 100],
        ["Alone", FACTS, 1],
        ["FileText", FACTS, 11],
        ["FileText", DALBO, 2],
        ["PackageFolder", FACTS, 8],
      ]),
    );

    // Assert
    expect(twice).toStrictEqual([
      {
        name: "FileText",
        places: [
          { file: DALBO, line: 2 },
          { file: FACTS, line: 11 },
          { file: FACTS, line: 100 },
          { file: PRESET, line: 47 },
        ],
      },
      {
        name: "PackageFolder",
        places: [
          { file: FACTS, line: 8 },
          { file: PRESET, line: 3 },
        ],
      },
    ]);
  });

  it("are told apart by the case of a letter, as the registry tells them", () => {
    // Act, Assert
    expect(
      brandsTwice(
        foundSchema.parse([
          ["FileText", FACTS, 1],
          ["Filetext", PRESET, 1],
        ]),
      ),
    ).toStrictEqual([]);
  });
});

describe("a name in two files, as the contract has it", () => {
  it.each([
    { places: "two files", second: { file: PRESET, line: 2 }, taken: true },
    { places: "two lines of one", second: { file: FACTS, line: 2 }, taken: false },
  ])("is $places: $taken", ({ second, taken }) => {
    // Act
    const { success } = brandTwiceSchema.safeParse({
      name: "FileText",
      places: [{ file: FACTS, line: 1 }, second],
    });

    // Assert
    expect(success).toBe(taken);
  });
});
