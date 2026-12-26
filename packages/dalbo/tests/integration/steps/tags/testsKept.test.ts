import { parseGherkin } from "quickpickle";
import { describe, expect, it } from "vitest";
import { changedTestsKept, testFileSchema, testFileTextSchema } from "dalbo-vitest-preset";

/** A real feature's scenarios as `pnpm quick` compares them, by quickpickle's own parser (slice-047f, Design 3). */

const FILE = testFileSchema.parse("docs/dalbo/features/small.feature");
const FEATURE = testFileTextSchema.parse(`@slice:047f
Feature: small

  Background:
    Given it passes

  @store-setup:each
  Scenario: plain
    Given it passes

  Rule: a rule

    Scenario Outline: row <n>
      Given <n> passes

      Examples: the first
        | n |
        | 1 |
        | 2 |

      Examples: the second
        | n |
        | 3 |
`);
const NONE = testFileTextSchema.parse("");
/** The feature with `was` in it written as `now`: a fault in the test where it isn't there. */
const changedTo = (was: RegExp, now: typeof FEATURE) => {
  const text = testFileTextSchema.parse(FEATURE.replace(was, now));
  if (text === FEATURE) throw new Error(`the feature has no ${String(was)}`);
  return text;
};
const said = (now: typeof FEATURE) => {
  const { lines, exit } = changedTestsKept([{ file: FILE, was: FEATURE, now }], (text) =>
    parseGherkin(text, false),
  );
  return { text: lines.join("\n"), exit };
};

describe("a feature changed on a branch", () => {
  it("passes where nothing of its scenarios is", () => {
    // Arrange
    const now = changedTo(/Background:\n.*\n/u, NONE);

    // Act
    const { exit } = said(now);

    // Assert
    expect(exit).toBe(0);
  });

  it.each([
    { how: "a row of the first Examples", was: /\| 2 \|\n/u, name: "row <n>" },
    { how: "a row of the last", was: /\| 3 \|\n/u, name: "row <n>" },
    { how: "a scenario", was: /Scenario: plain\n.*\n/u, name: "plain" },
  ])("passes, names it, and asks last for why, with one fewer: $how", ({ was, name }) => {
    // Arrange
    const now = changedTo(was, NONE);

    // Act
    const { text, exit } = said(now);

    // Assert
    expect(exit).toBe(0);
    expect(text).toMatch(/say in the hand-off why each went: [^\n]*$/u);
    expect(text).toContain(name);
  });
});

describe("a feature with as many scenarios", () => {
  it("passes, and names it as weaker, where it's on fewer stores", () => {
    // Arrange
    const now = changedTo(
      /@store-setup:each/u,
      testFileTextSchema.parse("@store-setup:sqlite-only"),
    );

    // Act
    const { text, exit } = said(now);

    // Assert
    expect(exit).toBe(0);
    expect(text).toMatch(/plain.*each.*sqlite-only/u);
  });

  it("ends 2 where it doesn't parse", () => {
    // Arrange
    const now = changedTo(/Feature: small/u, testFileTextSchema.parse("Nonsense"));

    // Act
    const { text, exit } = said(now);

    // Assert
    expect(exit).toBe(2);
    expect(text).toContain(FILE);
  });
});
