import { describe, expect, it } from "vitest";
import { stepsInto } from "#src/adapters/timings/steps.ts";
import { stepping } from "./given.ts";

/** Each step timed, and the one it was done in (slice-033d, Design 4): Evolu's write in SQLite's, which is held round it. */

const NONE = (): Promise<void> => Promise.resolve();

describe("a step timed (slice-033d)", () => {
  it("is said to be done in the nearest of those round it, and in none once they're over", async () => {
    // Arrange
    const steps = stepsInto(stepping(), new Map());

    // Act
    await steps.within("exclusive", () =>
      steps.within("sqlite writeHeld", () => steps.time("evolu write", NONE)),
    );
    await steps.time("evolu close", NONE);

    // Assert
    expect(steps.take()).toMatchObject([
      { step: "evolu write", inside: "sqlite writeHeld" },
      { step: "evolu close", inside: null },
    ]);
  });
});
