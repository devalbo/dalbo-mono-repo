import { describe, expect, it, vi } from "vitest";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { passedIn, smallPackage } from "./smallRun.ts";

// Its tests start programs (slice-031h).
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

/** A feature's scenarios as Vitest has them: their tags, and their own lines (slice-031f, TAG-06). */

const FEATURE = `# @slice:999 isn't a tag, in a comment
@slice:012d
Feature: small

  Background:
    Given it passes

  @test-id:AB-01
  Scenario: plain
    Given it passes with:
      """
      @slice:998
      Scenario: not one, in a doc string
      """

  @store-setup:none
  Rule: a rule

    @command:label @test-phase:check+
    Scenario Outline: row <n>
      Given <n> passes

      @test-id:AB-02
      Examples: the first
        | n |
        | 1 |
        | 2 |

      @test-id:AB-03 @blocked-by:slice-002e
      Examples: the second
        | n |
        | 3 |

    Scenario: last
      Given it passes
`;
const small = smallPackage({ "a/features/small.feature": FEATURE });
const lineOf = (words: Parameters<typeof FEATURE.includes>[0]) =>
  FEATURE.split("\n").findIndex((line) => line.includes(words)) + 1;

describe("a feature's scenarios", () => {
  it("each have the tags of all they're under, an Outline's rows their own Examples'", async () => {
    // Act
    const tests = await small.ran([], "check");

    // Assert
    const under = ["slice:012d", "store-setup:none"];
    const outline = [...under, "command:label", "test-phase:check+"];
    expect(tests.map(({ status, tags }) => ({ status, tags }))).toStrictEqual([
      { status: "passed", tags: ["slice:012d", "test-id:AB-01"] },
      { status: "passed", tags: [...outline, "test-id:AB-02"] },
      { status: "passed", tags: [...outline, "test-id:AB-02"] },
      { status: "skipped", tags: [...outline, "test-id:AB-03", "blocked-by:slice-002e"] },
      { status: "passed", tags: under },
    ]);
  });

  it.each([
    ["Scenario: plain", ["Scenario: plain"]],
    ["Scenario: last", ["Scenario: last"]],
  ])("is run alone by its file and line: %s", async (words, titles) => {
    // Act
    const tests = await small.ran([`features/small.feature:${lineOf(words)}`], "check");

    // Assert
    expect(passedIn(tests)).toStrictEqual(titles);
  });
});

describe("a feature's scenarios, by a Rule's line or an Outline's", () => {
  it("are all a Rule's by the Rule's own line, and never by another's", async () => {
    // Act
    const tests = await small.ran([`features/small.feature:${lineOf("Rule: a rule")}`], "check");

    // Assert
    expect(passedIn(tests)).toStrictEqual([
      "Scenario Outline: row 1",
      "Scenario Outline: row 2",
      "Scenario Outline: row 3",
      "Scenario: last",
    ]);
  });

  it("is run by its line though a tag would skip it, an Outline's rows all together", async () => {
    // Act
    const tests = await small.ran(
      [`features/small.feature:${lineOf("Scenario Outline")}`],
      "check",
    );

    // Assert
    expect(passedIn(tests)).toStrictEqual(
      ["1", "2", "3"].map((row) => `Scenario Outline: row ${row}`),
    );
  });
});
