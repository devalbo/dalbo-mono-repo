import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parseGherkin } from "quickpickle";
import { describe, expect, it } from "vitest";

/**
 * No scenario is marked as expected to fail (slice-031a): its tags, read as Gherkin reads them, so
 * the same words in prose, a comment or a doc string are fine. A test's own mark is refused by the
 * run (`dalbo-vitest-preset`, `expectedFailures.ts`); this finds a scenario that isn't run, too.
 */

const FEATURES = join(
  import.meta.dirname,
  "..",
  "..",
  "..",
  "..",
  "..",
  "docs",
  "dalbo",
  "features",
);

/** Ours, `@fails-<store>` and `@expect:<reason>` among them, and quickpickle's own others. */
const MARK = /^@(?:fails(?:$|[-:])|expect:|failing$|should-fail$)/iu;

/** What carries tags in a feature: itself, a rule, a scenario, its examples. */
interface Tagged {
  readonly tags: readonly { readonly name: string; readonly location: { readonly line: number } }[];
}

/** The marks in a feature's text, each with its line. */
const marksIn = (text: string): readonly string[] => {
  const { feature } = parseGherkin(text, false);
  if (feature === undefined) return [];
  const children = feature.children.flatMap((child) => [child, ...(child.rule?.children ?? [])]);
  const scenarios = children.flatMap(({ scenario }) => (scenario === undefined ? [] : [scenario]));
  const rules = feature.children.flatMap(({ rule }) => (rule === undefined ? [] : [rule]));
  const tagged: readonly Tagged[] = [
    feature,
    ...rules,
    ...scenarios,
    ...scenarios.flatMap(({ examples }) => examples),
  ];
  return tagged
    .flatMap(({ tags }) => tags)
    .filter(({ name }) => MARK.test(name))
    .map(({ name, location }) => `${location.line}: ${name}`);
};

/** A feature of one scenario, `tags` over it, `more` in it. */
const featureOf = (tags: string, more = ""): string =>
  `Feature: planted\n\n  ${tags}\n  Scenario: one\n    Given a thing\n${more}`;

describe("a scenario marked as expected to fail", () => {
  it("isn't in any feature", () => {
    const files = globSync("**/*.feature", { cwd: FEATURES });
    expect(files.length).toBeGreaterThan(20);
    expect(
      files.flatMap((file) =>
        marksIn(readFileSync(join(FEATURES, file), "utf8")).map((mark) => `${file}:${mark}`),
      ),
    ).toEqual([]);
  });

  it.each(["@fails", "@fails-sqlite", "@fails-with:X", "@expect:X", "@failing", "@should-fail"])(
    "is found by its tag, %s, beside others, unrun too",
    (mark) => {
      expect(marksIn(featureOf(`@ONE-01 @e2e ${mark}`))).toEqual([`3: ${mark}`]);
    },
  );

  it("is found on the feature, a rule, a rule's scenario and its examples", () => {
    const text = `@fails
Feature: planted
  @fails
  Rule: one
    @fails
    Scenario Outline: two
      Given <a>
      @fails
      Examples:
        | a |
        | b |
`;
    expect(marksIn(text)).toEqual(["1: @fails", "3: @fails", "5: @fails", "8: @fails"]);
  });

  it("isn't found in prose, a comment, a doc string, or a tag that only starts so", () => {
    const more =
      '    # @fails until then\n    Then it prints:\n      """\n      @fails\n      """\n';
    const prose =
      "Feature: planted\n  Once marked @fails, and @expect:X.\n\n  Scenario: one\n    Given a\n";
    expect(marksIn(featureOf("@failsafe @expected", more))).toEqual([]);
    expect(marksIn(prose)).toEqual([]);
  });
});
