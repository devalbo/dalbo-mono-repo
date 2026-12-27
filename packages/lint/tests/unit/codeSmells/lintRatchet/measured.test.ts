import { describe, expect, it } from "vitest";
import { z } from "zod";
import {
  configPrintedSchema,
  errorsIn,
  measuredIn,
  optionsIn,
} from "#src/codeSmells/lintRatchet/measured.ts";
import { lintRuleNameSchema } from "#src/lintCounts/lintCounts.contract.ts";

/** What the counts are measured by, and what the check has as an error, by oxlint's own reading of each config (src/codeSmells/lintRatchet/measured.ts). */

/** A config as oxlint prints it, JSON. */
type Printed = z.input<typeof configPrintedSchema>;
const printed = (config: Printed) => configPrintedSchema.parse(config);

const [PARAMS, CYCLE, ALT, THROW] = [
  "eslint/max-params",
  "import/no-cycle",
  "jsx-a11y/alt-text",
  "unwritable/no-throw",
].map((name) => lintRuleNameSchema.parse(name));
const ruleIn = (config: Printed, rule: typeof PARAMS) =>
  rule === undefined ? undefined : measuredIn(printed(config)).designRules[rule];

const TESTS = ["**/tests/**"];
const FIXTURES = "/packages/*/fixtures";
const MOST_3 = { max: 3 };
/** As the dailies' has them: one everywhere, one with its options, one in source alone. */
const DAILY_HAS = {
  rules: { "import/no-cycle": "warn", "jsx_a11y/alt-text": ["warn", { img: ["Image"] }] },
  overrides: [
    { files: ["**/*"], excludeFiles: TESTS, rules: { "max-params": ["warn", MOST_3] } },
    { files: ["**/*"], rules: null },
  ],
  ignorePatterns: ["dist", FIXTURES],
};
const DAILY = JSON.stringify(DAILY_HAS);

describe("measuredIn", () => {
  it("has a rule on everywhere by its options, or null, under its full name", () => {
    // Act
    const [cycle, alt] = [ruleIn(DAILY, CYCLE), ruleIn(DAILY, ALT)];

    // Assert
    expect(cycle).toBeNull();
    expect(alt).toStrictEqual([{ img: ["Image"] }]);
  });

  it("has one set in some places by each of them, so an override that loosens one is a difference", () => {
    // Arrange
    const off = { files: ["packages/dalbo/**"], rules: { "import/no-cycle": "allow" } };

    // Act
    const [params, cycle] = [
      ruleIn(DAILY, PARAMS),
      ruleIn(JSON.stringify({ ...DAILY_HAS, overrides: [...DAILY_HAS.overrides, off] }), CYCLE),
    ];

    // Assert
    expect(params).toStrictEqual([
      { on: true, options: [MOST_3], files: ["**/*"], excludeFiles: TESTS },
    ]);
    expect(cycle).toStrictEqual([
      { on: true, options: [], files: [], excludeFiles: [] },
      { on: false, options: [], files: ["packages/dalbo/**"], excludeFiles: [] },
    ]);
  });
});

describe("measuredIn, of what isn't on", () => {
  it("says one turned off, or never set, as neither of those", () => {
    // Act
    const [off, never] = [
      ruleIn('{ "rules": { "import/no-cycle": "allow" } }', CYCLE),
      ruleIn("{}", CYCLE),
    ];

    // Assert
    expect(off).toStrictEqual([{ on: false, options: [], files: [], excludeFiles: [] }]);
    expect(never).toStrictEqual([]);
  });

  it("has each pattern left out, a rule's own too, once and in byte order", () => {
    // Act
    const { leftOut, countedBySmell } = measuredIn(printed(DAILY));

    // Assert
    expect(leftOut).toStrictEqual(["**/tests/**", FIXTURES, "dist"]);
    expect(countedBySmell).toStrictEqual({ "closed-sets/no-unexplained-as-const": "as-const" });
  });
});

/** A rule's options in a config, as the second run takes them. */
const optionsOf = (config: Printed, name: Printed) =>
  optionsIn(printed(config), lintRuleNameSchema.parse(name));
/** The config, one block more in it. */
const dailyAnd = (block: Printed) =>
  JSON.stringify({ ...DAILY_HAS, overrides: [...DAILY_HAS.overrides, JSON.parse(block)] });

describe("optionsIn", () => {
  it("has a rule's options, where it's off somewhere too, or none", () => {
    // Arrange
    const some = dailyAnd('{ "files": ["bin/**"], "rules": { "max-params": "allow" } }');

    // Act
    const [params, cycle, never] = [
      optionsOf(some, "eslint/max-params"),
      optionsOf(some, "import/no-cycle"),
      optionsOf("{}", "import/no-cycle"),
    ];

    // Assert
    expect([params, cycle, never]).toStrictEqual([[MOST_3], [], []]);
  });

  it("throws where it's set two ways: there'd be no telling which find is by which", () => {
    // Arrange
    const both = dailyAnd(
      '{ "files": ["bin/**"], "rules": { "max-params": ["warn", { "max": 4 }] } }',
    );

    // Act
    const reading = () => optionsOf(both, "eslint/max-params");

    // Assert
    expect(reading).toThrow("a rule with finds for later is set more than one way");
  });
});

/** The check's config, its one block for the rule read in source alone changed by `block`. */
const errorsWith = (block: Printed) =>
  errorsIn(
    printed(
      JSON.stringify({
        rules: { "import/no-cycle": "deny" },
        overrides: [
          {
            files: ["**/*"],
            excludeFiles: ["packages/*/fixtures/**", ...TESTS],
            ...z.looseObject({}).parse(JSON.parse(block)),
          },
        ],
      }),
    ),
    printed(DAILY),
  );

describe("errorsIn", () => {
  it("has each design rule that's an error at the dailies' settings, wherever they read it", () => {
    // Act
    const errors = errorsWith('{ "rules": { "max-params": ["deny", { "max": 3 }] } }');

    // Assert
    expect(errors.toSorted()).toStrictEqual([PARAMS, CYCLE]);
  });

  it.each([
    ["at a looser number", '{ "rules": { "max-params": ["deny", { "max": 4 }] } }'],
    ["as a warning", '{ "rules": { "max-params": ["warn", { "max": 3 }] } }'],
    [
      "in some files alone",
      '{ "files": ["bin/**"], "rules": { "max-params": ["deny", { "max": 3 }] } }',
    ],
    [
      "with a folder more left out",
      '{ "excludeFiles": ["packages/dalbo/**"], "rules": { "max-params": ["deny", { "max": 3 }] } }',
    ],
  ])("hasn't one held %s", (_what, block) => {
    // Act
    const errors = errorsWith(block);

    // Assert
    expect(errors).toStrictEqual([CYCLE]);
  });

  it("hasn't one turned off again for some files, nor one the dailies don't read", () => {
    // Arrange
    const check = JSON.stringify({
      rules: { "import/no-cycle": "deny", "unwritable/no-throw": "deny" },
      overrides: [{ files: ["packages/dalbo/**"], rules: { "import/no-cycle": "allow" } }],
    });

    // Act
    const errors = errorsIn(printed(check), printed(DAILY));

    // Assert
    expect(errors).not.toContain(THROW);
    expect(errors).toStrictEqual([]);
  });
});
