import { describe, expect, it } from "vitest";
import { CommitFailed } from "#src/stores/commitFailed.ts";
import { StoreWriteError, thrownSchema, whyOf } from "dalbo-facts";

/** A write a store didn't take: which store, why, and who holds the facts all the same. */

describe("why something failed", () => {
  it("is an error's message, or what was thrown", () => {
    // Act, Assert
    expect([whyOf(new Error("disk full")), whyOf("stopped"), whyOf(7)]).toStrictEqual([
      "disk full",
      "stopped",
      "7",
    ]);
  });
});

describe("what was thrown", () => {
  it("is itself where it's an error, and the cause of one where it isn't", () => {
    // Arrange
    const thrown = new Error("disk full");

    // Act, Assert
    expect(thrownSchema.parse(thrown)).toBe(thrown);
    expect(thrownSchema.parse(7)).toMatchObject({ message: "7", cause: 7 });
  });
});

describe("a write a store didn't take", () => {
  it("names the store and why, keeps what was thrown, and says who holds the facts", () => {
    // Arrange
    const thrown = new Error("disk full");

    // Act
    const error = new StoreWriteError("evolu", thrown, ["sqlite"]);

    // Assert
    expect(error).toMatchObject({
      name: "StoreWriteError",
      message: "evolu didn't take them (disk full)",
      cause: thrown,
      store: "evolu",
      heldBy: ["sqlite"],
    });

    // Act, Assert
    expect(new StoreWriteError("evolu", thrown, []).heldBy).toStrictEqual([]);
  });

  it("is SQLite's own when its COMMIT failed, held by none", () => {
    // Act
    const error = new CommitFailed(new Error("disk full"));

    // Assert
    expect(error).toBeInstanceOf(StoreWriteError);
    expect(error).toMatchObject({
      name: "CommitFailed",
      message: "sqlite didn't take them (disk full)",
      store: "sqlite",
      heldBy: [],
    });
  });
});
