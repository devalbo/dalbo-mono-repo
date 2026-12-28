import { globSync, type PathLike, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileTextSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { type StressCase, stressCasesIn, stressRowsIn } from "#tests/stress/judging/cases.ts";

/** DAILY-04 (slice-031e): the stress README's table is the files' IDs, tries and titles, so neither says what isn't so. */

const FOLDER = join(
  import.meta.dirname,
  "..",
  "..",
  "..",
  "..",
  "..",
  "..",
  "docs/dalbo/features/stress",
);
const textOf = (file: PathLike) =>
  fileTextSchema.parse(readFileSync(join(FOLDER, String(file)), "utf8"));
const inOrder = (cases: readonly Pick<StressCase, "id">[]) =>
  cases.toSorted((a, b) => (a.id < b.id ? -1 : 1));

const FEATURE = `@slice:031e
Feature: Sends at once

  # @test-id:STRESS-09
  @test-id:STRESS-01
  Scenario: two sends at once are both kept
    Given a store with a slice in it
    When two dalbos send at once, 60 times
    Then each time both are kept

  Rule: a writer killed

    @store-setup:all-together
    @test-id:STRESS-04b @flaky:load
    Scenario: a writer killed partway leaves its write whole
      When a dalbo is killed partway, before each of its steps in turn
      Then each time the slice is there whole

  @test-id:STRESS-06
  Scenario: ten at a full store are none refused
    When ten work at once, as many times as the setting
    Then each time all are kept
`;
const README = `# Stress

| ID          | Tries       | What                                             |
| ----------- | ----------- | ------------------------------------------------ |
| STRESS-01   | 60          | two sends at once are both kept                  |
| STRESS-04b  | a step each | a writer killed partway leaves its write whole   |
| STRESS-06   | the setting | ten at a full store are none refused             |

STRESS-02 | 20 | isn't in the table.
`;
const CASES = [
  { id: "STRESS-01", tries: 60, title: "two sends at once are both kept" },
  {
    id: "STRESS-04b",
    tries: "a step each",
    title: "a writer killed partway leaves its write whole",
  },
  { id: "STRESS-06", tries: "the setting", title: "ten at a full store are none refused" },
];

describe("the stress README's table", () => {
  it("is the files' IDs, tries and titles", () => {
    // Arrange
    const files = globSync("*.feature", { cwd: FOLDER });

    // Act
    const cases = files.flatMap((file) => stressCasesIn(textOf(file)));

    // Assert
    expect(cases.length).toBeGreaterThan(0);

    // Act
    const rows = stressRowsIn(textOf("README.md"));

    // Assert
    expect(inOrder(rows)).toStrictEqual(inOrder(cases));
  });

  it("is read by its rows, and a file by its scenarios", () => {
    // Act, Assert
    expect(stressRowsIn(fileTextSchema.parse(README))).toStrictEqual(CASES);
    expect(stressCasesIn(fileTextSchema.parse(FEATURE))).toStrictEqual(CASES);
  });

  it.each([
    ["a row left out", README.replace(/^\| STRESS-01 .*\n/mu, "")],
    [
      "a row for no case",
      README.replace(/^(?<row>\| STRESS-)01(?<rest>.*\n)/mu, "$&$<row>07$<rest>"),
    ],
    ["a row twice", README.replace(/^\| STRESS-01 .*\n/mu, "$&$&")],
    ["other tries", README.replace("60 ", "20 ")],
    ["a number where it's the setting", README.replace("the setting", "20         ")],
    ["other words", README.replace("both kept", "kept")],
  ])("isn't the files' with %s", (_name, readme) => {
    // Assert
    expect(readme).not.toBe(README);

    // Act, Assert
    expect(inOrder(stressRowsIn(fileTextSchema.parse(readme)))).not.toStrictEqual(CASES);
  });
});

describe("a stress case that can't be listed", () => {
  it.each([
    ["no tries in its words", FEATURE.replace(", 60 times", "")],
    ["no ID", FEATURE.replace("  @test-id:STRESS-01\n", "")],
    [
      "an ID that isn't a stress case's",
      FEATURE.replace("  @test-id:STRESS-01", "  @test-id:TX-01"),
    ],
  ])("is said, not left out: %s", (_name, text) => {
    // Assert
    expect(text).not.toBe(FEATURE);

    // Act, Assert
    expect(() => stressCasesIn(fileTextSchema.parse(text))).toThrow(/two sends at once/u);
  });
});
