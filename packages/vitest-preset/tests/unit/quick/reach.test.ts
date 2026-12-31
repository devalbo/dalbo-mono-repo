import { describe, expect, it } from "vitest";
import { changedPathSchema } from "#src/quick/quick.contract.ts";
import { reachWith } from "#src/quick/reach.ts";

/** QUICK-03 (slice-031g): what a changed file is to the quick run, each row of the contract's table. */

const NAMED = "docs/dalbo/slice-lifecycle.md";
const reachOf = reachWith((path) => String(path) === NAMED);

describe("a changed file", () => {
  it.each([
    ["package", "packages/dalbo-facts/src/a.ts"],
    ["package", "packages/dalbo/bin/dalbo.ts"],
    ["package", "packages/facts/shared-test/index.ts"],
    ["package", "packages/dalbo/tests/unit/a.test.ts"],
    ["package", "packages/dalbo/tests/helpers/a.ts"],
    ["package", NAMED],
    ["test", "packages/dalbo/tests/property/a.test.ts"],
    ["test", "packages/dalbo/tests/integration/pairs/a.test.ts"],
    ["test", "packages/store-tests/tests/integration/a.test.ts"],
    ["test", "docs/dalbo/features/slices.feature"],
    ["document", "docs/requirements.md"],
    ["document", "README.md"],
    ["document", "packages/dalbo/README.md"],
    ["not-looked-at", "packages/dalbo/tests/integration/steps/steps.ts"],
    ["not-looked-at", "packages/dalbo/tests/stress/stress.ts"],
    ["not-looked-at", "docs/dalbo/features/stress/stress.feature"],
    ["not-looked-at", "docs/dalbo/features/e2e/kept-up-with.feature"],
    ["not-looked-at", "docs/dalbo/features/texts/help.txt"],
    ["not-looked-at", "packages/dalbo/moon.yml"],
    ["not-looked-at", "pnpm-lock.yaml"],
    ["not-looked-at", "oxlint.config.ts"],
  ])("is %s: %s", (reach, path) => {
    // Act, Assert
    expect(reachOf(changedPathSchema.parse(path))).toBe(reach);
  });
});
