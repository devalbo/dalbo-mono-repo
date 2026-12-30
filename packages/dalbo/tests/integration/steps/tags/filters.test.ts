import { describe, expect, it, vi } from "vitest";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { passedIn, smallPackage, type SmallTest } from "./smallRun.ts";

// Its tests start programs (slice-031h).
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

/** The filters of slice-031f's Design 10, and what each run skips, on small files of both kinds (TAG-07). */

const test = (title: SmallTest["title"], ...tags: SmallTest["tags"]) =>
  `it("${title}", { tags: ${JSON.stringify(tags)} }, () => {});\n`;
const small = smallPackage({
  "a/tests/a.test.ts": [
    `import { describe, it } from "vitest";\nimport { shared } from "../../b/shared-test/shared.ts";\n`,
    test("of 012d", "slice:012d", "slice:033"),
    test("of 012", "slice:012"),
    test("daily", "test-phase:daily+"),
    test("by hand", "test-phase:by-hand"),
    test("stress", "test-type:stress"),
    test("blocked by an item", "blocked-by:item-12"),
    `it("untagged", () => {});\n`,
    `shared();\n`,
  ].join(""),
  "b/shared-test/shared.ts": `import { it } from "vitest";
export const shared = () => {
  ${test("shared", "test-id:C-ONE")}  ${test("shared, daily", "test-id:C-TWO", "test-phase:daily+")}};
`,
  "a/features/a.feature": `Feature: a
  @slice:012d @test-id:TX-02
  Scenario: tx
    Given it passes
  @test-id:TX-02b
  Scenario: tx, again
    Given it passes
  @test-id:TX-03 @blocked-by:slice-002e
  Scenario: needs git
    Given it fails
`,
});

describe("a filter", () => {
  it.each([
    ["slice:012d", ["Scenario: tx", "of 012d"]],
    ["test-id:TX-02*", ["Scenario: tx", "Scenario: tx, again"]],
    ["slice:012d && !test-id:TX-02", ["of 012d"]],
  ])("runs what it names and no more: %s", async (filter, titles) => {
    // Act, Assert
    const outcome = await small.ran([`--tagsFilter=${filter}`], "check");
    expect(passedIn(outcome)).toStrictEqual(titles);
  });

  it.each([
    ["blocked-by:*", ["Scenario: needs git", "blocked by an item"]],
    [
      "test-phase:daily+ || test-phase:by-hand || blocked-by:*",
      ["Scenario: needs git", "blocked by an item", "by hand", "daily"],
    ],
  ])(
    "lists what's skipped, but for a shared test's, which a run can't tell apart: %s",
    async (filter, titles) => {
      // Act, Assert
      await expect(small.listed(filter)).resolves.toStrictEqual(titles);
    },
  );
});

describe("a run", () => {
  const always = ["Scenario: tx", "Scenario: tx, again", "of 012", "of 012d", "shared", "untagged"];

  it("leaves out what's daily, by hand, stress or blocked, in a check, a shared test's too", async () => {
    // Act, Assert
    const outcome = await small.ran([], "check");
    expect(passedIn(outcome)).toStrictEqual(always);
  });

  it("leaves out what's by hand or blocked, in a daily", async () => {
    // Act, Assert
    const outcome = await small.ran([], "daily");
    expect(passedIn(outcome)).toStrictEqual(
      [...always, "daily", "shared, daily", "stress"].toSorted(),
    );
  });
});
