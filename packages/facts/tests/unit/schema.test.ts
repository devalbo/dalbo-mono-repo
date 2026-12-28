import { describe, expect, it } from "vitest";
import { FACTS, factOfSchema } from "../../src/schema.ts";
import { sliceAddedFact } from "../../shared-test/rows/sliceFacts.ts";

const ANY_FACT = factOfSchema(FACTS);

describe("a fact checked by its kind's own schema (slice-003a2a)", () => {
  it("takes a fact its kind's schema takes", () => {
    // Act, Assert
    expect(ANY_FACT.safeParse(sliceAddedFact()).success).toBe(true);
  });

  it.each([
    ["no type", { sliceId: "slice-001" }],
    ["a type that isn't a kind", { ...sliceAddedFact(), type: "slice" }],
    ["a kind's type with another kind's fields", { ...sliceAddedFact(), type: "sliceStateSet" }],
    ["not an object", "sliceAdded"],
  ])("refuses %s", (_what, value) => {
    // Act, Assert
    expect(ANY_FACT.safeParse(value).success).toBe(false);
  });
});
