import { type HeldStore, JSONL_FS } from "dalbo-facts";
import { type OwnWrites, storeNamed, writesToOf } from "dalbo-store-interface";
import { describe, expect, it } from "vitest";

/** How far a write goes, of all the stores a workspace has (slice-062e, Design 1). */

const TRIO: readonly HeldStore[] = ["sqlite", "evolu", JSONL_FS];

describe("how far a write goes", () => {
  it("is each store it's into, and what it lacks of the workspace's", () => {
    // Arrange
    const alone: OwnWrites = { stores: [storeNamed("sqlite")], pages: false };
    const pair: OwnWrites = { stores: [storeNamed("evolu"), storeNamed(JSONL_FS)], pages: true };

    // Act, Assert
    expect(writesToOf(alone, TRIO)).toStrictEqual({
      ...alone,
      lacks: [{ shown: "evolu" }, { shown: JSONL_FS }],
    });
    expect(writesToOf(pair, ["evolu", JSONL_FS])).toStrictEqual({ ...pair, lacks: [] });
  });
});
