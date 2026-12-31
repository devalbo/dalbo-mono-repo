import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { tagFaults } from "dalbo-vitest-preset";
import { tagsForVitest } from "#src/tags/forVitest.ts";
import { type Tagged, testRunSchema, type writtenTagSchema } from "#src/tags/tags.contract.ts";
import { carrying, commandsOf, filesOf } from "#tests/helpers/tagged.ts";

/** slice-041, the tags' check: `not-built:` is for a scenario or its `Examples`, one at most, never beside a `blocked-by:`. By cl-rv1, who doesn't build it. */

const FEATURE = "docs/dalbo/features/a.feature";
const TAG = "not-built:item-404";
const OTHER = "not-built:slice-020";
const faultsIn = (files: Parameters<typeof filesOf>[0]) =>
  tagFaults(filesOf(files), commandsOf("next"), []).map(({ line, tag }) => ({ line, tag }));

type Tag = z.input<typeof writtenTagSchema>;
type Tags = Readonly<
  Partial<Record<Extract<Tagged["on"], "feature" | "scenario" | "examples">, readonly Tag[]>>
>;
/** A feature at line 1, a scenario at 3 and its `Examples` at 8, each with its tags. */
const tagged = ({ feature, scenario, examples }: Tags) => ({
  [FEATURE]: [
    carrying("feature", 1, feature ?? [], []),
    carrying("scenario", 3, scenario ?? [], [1]),
    carrying("examples", 8, examples ?? [], [1, 3]),
  ],
});

describe("not-built:, where it may be", () => {
  it.each([
    ["a scenario", tagged({ scenario: [TAG, "slice:041", "test-id:NB-01"] })],
    ["an Examples", tagged({ examples: [TAG] })],
    ["a slice as well as an item", tagged({ scenario: [OTHER] })],
  ])("is right on %s", (_on, files) => {
    // Act
    const faults = faultsIn(files);

    // Assert
    expect(faults).toStrictEqual([]);
  });

  it("is right on two Examples of one scenario, each its own", () => {
    // Arrange
    const files = {
      [FEATURE]: [
        carrying("feature", 1, [], []),
        carrying("scenario", 3, [], [1]),
        carrying("examples", 8, [TAG], [1, 3]),
        carrying("examples", 12, [OTHER], [1, 3]),
      ],
    };

    // Act
    const faults = faultsIn(files);

    // Assert
    expect(faults).toStrictEqual([]);
  });
});

describe("not-built:, refused", () => {
  it.each(["not-built:020", "not-built:", "not-built:item-0", "not-built:jujutsu"])(
    "where it names no slice or item: %s",
    (tag) => {
      // Arrange
      const files = tagged({ scenario: [tag] });

      // Act
      const faults = faultsIn(files);

      // Assert
      expect(faults).toStrictEqual([{ line: 3, tag }]);
    },
  );

  it.each([
    ["two on a scenario", tagged({ scenario: [TAG, OTHER] }), 3],
    [
      "one on a scenario and one on its Examples",
      tagged({ scenario: [TAG], examples: [OTHER] }),
      8,
    ],
  ])("%s", (_name, files, line) => {
    // Act
    const faults = faultsIn(files);

    // Assert
    expect(faults).toStrictEqual([{ line, tag: OTHER }]);
  });
});

describe("not-built:, refused on what isn't a scenario", () => {
  it("on a feature, whose every scenario would have it", () => {
    // Arrange
    const files = tagged({ feature: [TAG] });

    // Act
    const faults = faultsIn(files);

    // Assert
    expect(faults).toStrictEqual([{ line: 1, tag: TAG }]);
  });

  it.each([
    ["an it", `it("a", { tags: ["${TAG}"] }, () => {});`],
    ["a describe", `describe("a", { tags: ["${TAG}"] }, () => { it("b", () => {}); });`],
  ])("on %s of a TypeScript test", (_name, text) => {
    // Arrange
    const files = { "packages/a/tests/integration/a.test.ts": text };

    // Act
    const faults = faultsIn(files);

    // Assert
    expect(faults).toStrictEqual([{ line: 1, tag: TAG }]);
  });
});

describe("not-built: beside a blocked-by:, which is never run", () => {
  // Which of the two is named is the build's to say.
  it.each([
    ["the tag first", tagged({ scenario: [TAG, "blocked-by:slice-002e"] })],
    ["the tag second", tagged({ scenario: ["blocked-by:slice-002e", TAG] })],
    ["the tag on the Examples", tagged({ scenario: ["blocked-by:slice-002e"], examples: [TAG] })],
    ["the tag on the scenario", tagged({ scenario: [TAG], examples: ["blocked-by:slice-002e"] })],
  ])("is refused: %s", (_name, files) => {
    // Act
    const faults = tagFaults(filesOf(files), commandsOf("next"), []);

    // Assert
    expect(faults.map(({ code, also }) => ({ code, also }))).toStrictEqual([
      { code: "NOT_BUILT_AND_BLOCKED", also: { file: FEATURE, line: 3 } },
    ]);
  });
});

describe("not-built:, as Vitest is told of it", () => {
  it.each(testRunSchema.options)("isn't skipped, in a %s", (run) => {
    // Arrange
    const files = filesOf(tagged({ scenario: [TAG], examples: ["blocked-by:slice-002e"] }));

    // Act
    const told = tagsForVitest(files.values(), run).filter(({ name }) =>
      /^(?:not|blocked)/u.test(name),
    );

    // Assert
    expect(told).toStrictEqual([{ name: "blocked-by:slice-002e", skip: true }, { name: TAG }]);
  });
});
