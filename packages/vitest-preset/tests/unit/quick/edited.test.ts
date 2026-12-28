import { describe, expect, it } from "vitest";
import { editedTests } from "../../../src/quick/edited.ts";
import { type ChangedFile, changedFileSchema } from "../../../src/quick/quick.contract.ts";
import { spansIn } from "../../../src/quick/spans.ts";
import {
  type Tagged,
  taggedInSchema,
  testFileTextSchema,
} from "../../../src/tags/tags.contract.ts";

/** QUICK-02 (slice-031g): which edited tests are run by themselves, by the lines that changed. */

const FEATURE = "docs/dalbo/features/a.feature";
const TEXT = testFileTextSchema.parse(
  [
    "@command:a",
    "Feature: a",
    "  Words.",
    "  Background:",
    "    Given a store",
    "",
    "  @test-id:A-01",
    "  Scenario: one",
    "    When I run it",
    "",
    "  @store-setup:none",
    "  Rule: r",
    "    @blocked-by:slice-002e",
    "    Scenario: two",
    "      When I run it",
    "    Scenario Outline: three",
    "      When I run <it>",
    "      Examples:",
    "        | it |",
    "        | a  |",
  ].join("\n"),
);
const node = (on: Tagged["on"], line: unknown, tags: object, under: readonly unknown[]) => ({
  file: FEATURE,
  line,
  on,
  tags: Object.entries(tags).map(([tag, at]: readonly unknown[]) => ({ tag, line: at })),
  under,
});
const outline = (tags: object) =>
  taggedInSchema.parse({
    is: "read",
    notRead: [],
    tagged: [
      node("feature", 2, { "command:a": 1 }, []),
      node("scenario", 8, { "test-id:A-01": 7 }, [2]),
      node("rule", 12, { "store-setup:none": 11 }, [2]),
      node("scenario", 14, { "blocked-by:slice-002e": 13 }, [2, 12]),
      node("scenario", 16, {}, [2, 12]),
      node("examples", 18, tags, [2, 12, 16]),
    ],
  });
const SPANS = spansIn(TEXT, outline({}));

const changed = (path: unknown, lines: unknown): ChangedFile =>
  changedFileSchema.parse({ path, lines });
const edited = (...files: readonly ChangedFile[]) => editedTests(files, () => SPANS);
const WHOLE = [{ is: "feature", path: FEATURE }];
const scenarios = (...at: readonly unknown[]) => [{ is: "scenarios", path: FEATURE, at }];

describe("an edited feature", () => {
  it.each([
    ["a step", 9, scenarios(8)],
    ["its tag", 7, scenarios(8)],
    ["an Outline's row", 20, scenarios(16)],
    ["one that's blocked", 15, []],
    ["the Feature's words", 3, []],
    ["the Background", 5, WHOLE],
    ["the Feature's tag", 1, WHOLE],
    ["a Rule's tag", 11, WHOLE],
  ])("is run by its scenarios' own lines, or whole: %s", (_what, line, runs) => {
    // Act, Assert
    expect(edited(changed(FEATURE, [line]))).toEqual(runs);
  });

  it("is run once for each scenario, however many of its lines changed", () => {
    // Act, Assert
    expect(edited(changed(FEATURE, [8, 9, 16, 17]))).toEqual(scenarios(8, 16));
  });

  it("is run whole when it's new, and not at all when it's deleted", () => {
    // Act, Assert
    expect(edited(changed(FEATURE, "all"))).toEqual(WHOLE);
    expect(edited(changed(FEATURE, "deleted"))).toEqual([]);
  });

  it("is run whole where it doesn't parse, so what's wrong is said", () => {
    // Arrange
    const broken = spansIn(TEXT, taggedInSchema.parse({ is: "does-not-parse", line: 3 }));

    // Act, Assert
    expect(editedTests([changed(FEATURE, [15])], () => broken)).toEqual(WHOLE);
  });

  it("never runs an Outline with rows that are blocked, as its line would run them too", () => {
    // Arrange
    const blocked = spansIn(TEXT, outline({ "test-phase:by-hand": 17 }));

    // Act, Assert
    expect(editedTests([changed(FEATURE, [20])], () => blocked)).toEqual([]);
  });
});

describe("an edited test in TypeScript", () => {
  it("is run by its file, by its kind", () => {
    // Arrange
    const paths = ["property", "integration"].map(
      (kind) => [kind, `packages/dalbo/tests/${kind}/a.test.ts`] as const,
    );

    // Act, Assert
    expect(edited(...paths.map(([, path]) => changed(path, [1])))).toEqual(
      paths.map(([kind, path]) => ({ is: "file", kind, path })),
    );
  });

  it("isn't run by itself as a unit test, a helper or a step, nor when it's deleted", () => {
    // Arrange
    const others = ["tests/unit/a.test.ts", "tests/helpers/a.ts", "tests/integration/steps/a.ts"];

    // Act, Assert
    expect(edited(...others.map((path) => changed(`packages/dalbo/${path}`, "all")))).toEqual([]);
    expect(edited(changed("packages/dalbo/tests/integration/pairs/a.test.ts", "deleted"))).toEqual(
      [],
    );
  });
});
