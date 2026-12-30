import { agentSchema, factIdSchema, factTypeNameSchema } from "dalbo-facts";
import { type ParityGap, storeNamed, StoreParityError } from "dalbo-store-interface";
import { describe, expect, it } from "vitest";

/** What's thrown where stores that should hold the same facts don't (slice-003a3, Design 11). */

describe("stores that differ", () => {
  it("say how many facts, which each is, and every store that was compared", () => {
    // Arrange
    const id = factIdSchema.parse("a".repeat(22));
    const author = agentSchema.parse("agent-a");
    const gap: ParityGap = {
      type: factTypeNameSchema.parse("sliceAdded"),
      id,
      author,
      fact: { id, author },
      missingFrom: "evolu",
      copiedBy: "its-author",
    };
    const compared = [storeNamed("sqlite"), storeNamed("evolu")];

    // Act
    const error = new StoreParityError([gap], compared, []);

    // Assert
    expect(error).toMatchObject({ name: "StoreParityError", gaps: [gap], compared });
    expect(error.message).toBe("the stores differ: 1 facts held by one and not another");
  });
});
