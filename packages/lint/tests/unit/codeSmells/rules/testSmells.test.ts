/** From bfg-mono-repo's tooling/scripts/tests/ratchets/codeSmells/testSmells.test.ts at 7ce6e0de0. */
import { type Allowed, named, problemWith, type Refused } from "#tests/helpers/problemWith.ts";
import { smelly } from "#tests/helpers/smelly.ts";
import { describe, expect, it } from "vitest";
import { aaaCrowdedRule, noAaaRule } from "#src/codeSmells/rules/testSmells.ts";

/**
 * code-smells' rules for tests (src/codeSmells/rules/testSmells.ts): a section comment with no
 * blank line before it, unless it opens its block, and a test with no section comment; neither
 * counts outside tests.
 */

const TEST_FILE = "/repo/p/tests/a.test.ts";
const SOURCE_FILE = "/repo/p/src/a.ts";

/** A test, its body's lines given, the sections spaced. */
const SPACED = [
  'it("adds", () => {',
  "  // Arrange",
  "  const a = 1;",
  "",
  "  // Act",
  "  const sum = a + 1;",
  "",
  "  // Assert",
  "  expect(sum).toBe(2);",
  "});",
].join("\n");

/** The same test, its sections crowded. */
const CROWDED = SPACED.replaceAll("\n\n", "\n");

const AAA_CROWDED_ALLOWED: readonly Allowed[] = [
  { name: "sections spaced, the first opening its block", code: SPACED, filename: TEST_FILE },
  { name: "sections crowded outside tests", code: CROWDED, filename: SOURCE_FILE },
  {
    name: "a comment that names no section",
    code: 'it("a", () => {\n  const a = 1;\n  // Actually\n  // Assertive\n});',
    filename: TEST_FILE,
  },
  {
    name: "a block comment",
    code: 'it("a", () => {\n  const a = 1;\n  /* Act */\n});',
    filename: TEST_FILE,
  },
];

const AAA_CROWDED_REFUSED: readonly Refused[] = [
  smelly("Act and Assert crowded", CROWDED, 2, TEST_FILE),
  smelly(
    "a joined one crowded",
    'it("a", () => {\n  const a = 1;\n  // Act, Assert\n});',
    1,
    TEST_FILE,
  ),
];

describe("aaa-crowded", () => {
  it.each(named(AAA_CROWDED_ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(aaaCrowdedRule, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(AAA_CROWDED_REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(aaaCrowdedRule, each);

    // Assert
    expect(problem).toBeNull();
  });
});

const NO_AAA_ALLOWED: readonly Allowed[] = [
  { name: "a test with its sections", code: SPACED, filename: TEST_FILE },
  {
    name: "a test with one section, joined",
    code: 'test.only("a", () => {\n  // Act, Assert\n  expect(1).toBe(1);\n});',
    filename: TEST_FILE,
  },
  {
    name: "a test of a table",
    code: 'it.each([1])("a %d", (n) => {\n  // Assert\n  expect(n).toBe(1);\n});',
    filename: TEST_FILE,
  },
  {
    name: "a test with none outside tests",
    code: 'it("a", () => {\n  expect(1).toBe(1);\n});',
    filename: SOURCE_FILE,
  },
  { name: "a test to do", code: 'it.todo("a");', filename: TEST_FILE },
  {
    name: "Playwright's group, step and hook, and another call",
    code: 'test.describe("a", () => {});\ntest.step("b", () => {});\ntest.beforeEach(() => {});\nrun(() => {});\nx.y(() => {});\nmake()(() => {});',
    filename: TEST_FILE,
  },
  {
    name: "a section comment outside the test",
    code: '// Arrange\nit("a", () => {\n  // Assert\n  expect(1).toBe(1);\n});',
    filename: TEST_FILE,
  },
];

const NO_AAA_REFUSED: readonly Refused[] = [
  smelly("a test with none", 'it("a", () => {\n  expect(1).toBe(1);\n});', 1, TEST_FILE),
  smelly(
    "a skipped test of a table, a function expression",
    'test.skip.each([1])("a", function (n) {\n  expect(n).toBe(1);\n});',
    1,
    TEST_FILE,
  ),
  smelly(
    "a test whose sections are its neighbour's",
    'it("a", () => {\n  expect(1).toBe(1);\n});\nit("b", () => {\n  // Assert\n  expect(1).toBe(1);\n});',
    1,
    TEST_FILE,
  ),
];

describe("no-aaa", () => {
  it.each(named(NO_AAA_ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(noAaaRule, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(NO_AAA_REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(noAaaRule, each);

    // Assert
    expect(problem).toBeNull();
  });
});
