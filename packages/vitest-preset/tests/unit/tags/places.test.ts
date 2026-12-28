import { describe, expect, it } from "vitest";
import { typeByFolder } from "../../../src/tags/places.ts";
import { fileAt } from "../../helpers/tagged.ts";

describe("the type a test's folder gives", () => {
  it.each([
    ["packages/a/tests/unit/seams/b.test.ts", "unit"],
    ["packages/a/tests/helpers/b.ts", "unit"],
    ["packages/a/tests/integration/deep/b.test.ts", "integration"],
    ["packages/a/tests/integration/stress/b.test.ts", "integration"],
    ["packages/a/tests/property/b.test.ts", "property"],
    ["packages/a/tests/seams/b.test.ts", "integration"],
    ["packages/a/tests/e2e/b.test.ts", "e2e"],
    ["packages/a/tests/stress/b.test.ts", "stress"],
    ["packages/a/shared-test/unit/b.ts", "shared"],
    ["docs/dalbo/features/label.feature", "integration"],
    ["docs/dalbo/features/e2e/label.feature", "e2e"],
    ["docs/dalbo/features/stress/label.feature", "stress"],
  ])("%s: %s", (file, type) => {
    // Act, Assert
    expect(typeByFolder(fileAt(file))).toBe(type);
  });
});
