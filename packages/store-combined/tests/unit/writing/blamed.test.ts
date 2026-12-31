import { type HeldStore, JSONL_FS } from "dalbo-facts";
import { sliceAddedFact } from "dalbo-facts/shared-test";
import { devParityStore } from "dalbo-store-combined";
import { describe, expect, it } from "vitest";
import { combining, togetherBy } from "#tests/helpers/together.ts";

/** Which store a failure is said to be, where none of them has said so itself (slice-062f). */

const failingAtTheLock = (over: readonly HeldStore[]) => {
  const { parts } = togetherBy({}, over, combining());
  const { takenBack } = parts;
  const failing = takenBack && {
    ...takenBack,
    locking: () => Promise.reject(new Error("disk full")),
  };
  return devParityStore({ ...parts, takenBack: failing }, combining());
};

describe("a failure as the first lock is taken", () => {
  it("is never said to be a store's that isn't there", async () => {
    // Arrange
    const together = failingAtTheLock(["evolu", JSONL_FS]);

    // Act
    const written = together.write([sliceAddedFact({})]);

    // Assert
    await expect(written).rejects.toMatchObject({ store: JSONL_FS, heldBy: [] });
  });

  it("is the held store's where there is one", async () => {
    // Arrange
    const together = failingAtTheLock(["sqlite", "evolu", JSONL_FS]);

    // Act
    const written = together.write([sliceAddedFact({})]);

    // Assert
    await expect(written).rejects.toMatchObject({ store: "sqlite", heldBy: [] });
  });
});
