import { maxMutationSize } from "@evolu/common";
import { fieldsOf, KIND_NAMES } from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";

/** The most bytes a field's value takes, as Evolu measures: three a character, sixteen a number. */
const mostBytesOf = ([name, json]: ReturnType<typeof fieldsOf>[number]) => {
  const longest =
    json.enum?.reduce((most, value) => Math.max(most, value.length), 0) ?? json.maxLength ?? 64;
  return name.length + (json.type === "string" ? longest * 3 : 16);
};

describe("the kinds' text (slice-003a2a, V5)", () => {
  it("fits Evolu's mutation at its longest, each kind's row with every field at its maximum", () => {
    // Act, Assert
    for (const kind of KIND_NAMES) {
      const bytes = fieldsOf(kind).reduce((sum, field) => sum + mostBytesOf(field), 0);
      expect(bytes, kind).toBeLessThan(maxMutationSize / 2);
    }
  });
});
