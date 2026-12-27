import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { stressCasesIn, stressRowsIn } from "../../../stress/judging/cases.ts";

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
const inOrder = (cases: readonly { readonly id: string }[]) =>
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
`;
const README = `# Stress

| ID          | Tries       | What                                             |
| ----------- | ----------- | ------------------------------------------------ |
| STRESS-01   | 60          | two sends at once are both kept                  |
| STRESS-04b  | a step each | a writer killed partway leaves its write whole   |

STRESS-02 | 20 | isn't in the table.
`;
const CASES = [
  { id: "STRESS-01", tries: 60, title: "two sends at once are both kept" },
  {
    id: "STRESS-04b",
    tries: "a step each",
    title: "a writer killed partway leaves its write whole",
  },
];

describe("the stress README's table", () => {
  it("is the files' IDs, tries and titles", () => {
    const files = globSync("*.feature", { cwd: FOLDER });
    const cases = files.flatMap((file) => stressCasesIn(readFileSync(join(FOLDER, file), "utf8")));
    expect(cases.length).toBeGreaterThan(0);
    const rows = stressRowsIn(readFileSync(join(FOLDER, "README.md"), "utf8"));
    expect(inOrder(rows)).toEqual(inOrder(cases));
  });

  it("is read by its rows, and a file by its scenarios", () => {
    expect(stressRowsIn(README)).toEqual(CASES);
    expect(stressCasesIn(FEATURE)).toEqual(CASES);
  });

  it.each([
    ["a row left out", README.replace(/^\| STRESS-01 .*\n/mu, "")],
    [
      "a row for no case",
      README.replace(/^(?<row>\| STRESS-)01(?<rest>.*\n)/mu, "$&$<row>07$<rest>"),
    ],
    ["a row twice", README.replace(/^\| STRESS-01 .*\n/mu, "$&$&")],
    ["other tries", README.replace("60 ", "20 ")],
    ["other words", README.replace("both kept", "kept")],
  ])("isn't the files' with %s", (_name, readme) => {
    expect(readme).not.toBe(README);
    expect(inOrder(stressRowsIn(readme))).not.toEqual(CASES);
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
    expect(text).not.toBe(FEATURE);
    expect(() => stressCasesIn(text)).toThrow(/two sends at once/u);
  });
});
