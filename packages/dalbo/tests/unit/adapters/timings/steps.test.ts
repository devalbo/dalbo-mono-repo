import { describe, expect, it } from "vitest";
import { stepsInto } from "#src/adapters/timings/steps.ts";
import { stepping } from "./given.ts";

/** Each step timed, and the one it was done in (slice-033d, Design 4): Evolu's write in SQLite's, which is held round it. */

const work = () => Promise.resolve("done");

describe("a step timed (slice-033d)", () => {
  it("is said to be done in the nearest of those round it, and in none once they're over", async () => {
    // Arrange
    const kept = stepsInto(stepping(), new Map());
    const steps = kept.of("store");

    // Act
    await steps.within("exclusive", () =>
      steps.within("sqlite writeHeld", () => steps.time("evolu write", work)),
    );
    await steps.time("evolu close", work);

    // Assert
    expect(kept.take()).toMatchObject([
      { step: "evolu write", inside: "sqlite writeHeld" },
      { step: "evolu close", inside: null },
    ]);
  });
});
