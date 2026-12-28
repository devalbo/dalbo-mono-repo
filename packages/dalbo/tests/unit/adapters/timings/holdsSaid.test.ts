import type { z } from "zod";
import { describe, expect, it } from "vitest";
import { withHolds } from "#src/adapters/timings/holdsSaid.ts";
import { NO_TIMINGS, timingOn } from "#src/adapters/timings/timings.ts";
import { computerSchema, holdSchema } from "#src/recording/trouble/trouble.contract.ts";
import { stepping } from "./given.ts";

/** Each hold by itself under dalbo's timings, as a stress try is looked into by (slice-033d, Design 13). */

const computer = () =>
  computerSchema.pick({ load: true, cores: true }).parse({ load: 7.25, cores: 14 });
const STEP = { step: "sqlite write", inside: null, times: 1, ms: 4, ended: true, through: null };

/** The folder's lock had for 20 ms, these done in it. */
const heldWith =
  (...steps: z.input<typeof holdSchema>["steps"]) =>
  () => [
    holdSchema.parse({
      lock: "folder",
      since: "2026-12-28T04:00:00.000Z",
      ms: 20,
      ended: true,
      waitedInsideMs: 2,
      steps,
      inNoStepMs: 3,
    }),
  ];

describe("dalbo's timings with each hold (slice-033d)", () => {
  it("are what they were, a line a hold by its steps, and the load", () => {
    // Arrange
    const { timings } = timingOn(stepping());
    const holds = heldWith(STEP, {
      step: "evolu keep",
      inside: "sqlite keepHeld",
      times: 2,
      ms: 11,
      through: 40,
      ended: true,
    });

    // Act
    const said = withHolds(timings, { holds, computer }).report();

    // Assert
    expect(said?.split("\n")).toStrictEqual([
      "dalbo: timings, in ms, 2.0 in all:",
      "  one hold of folder 20: sqlite write 4, evolu keep in sqlite keepHeld ×2 through 40 11, waiting for another lock 2, in no step 3",
      "  load 7.3, 14 cores",
    ]);
  });

  it("are none where none were asked for", () => {
    // Act, Assert
    expect(withHolds(NO_TIMINGS, { holds: heldWith(STEP), computer }).report()).toBeNull();
  });
});
