import { describe, expect, it } from "vitest";
import { NotBuilt, notBuilt } from "#src/index.ts";

describe("a stub's body", () => {
  it("throws, naming what isn't built", () => {
    // Act, Assert
    expect(() => notBuilt("readLocksUsage")).toThrow(NotBuilt);
    expect(() => notBuilt("readLocksUsage")).toThrow("not built yet: readLocksUsage");
  });

  it("says its own name, as a run's output shows it", () => {
    // Assert
    expect(new NotBuilt("readLocksUsage").name).toBe("NotBuilt");
  });
});
