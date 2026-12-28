import { UNNAMED } from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";
import { envValueSchema } from "#src/adapters/ports.ts";
import { timedOn } from "#src/adapters/timings/timedOn.ts";

/** What `DALBO_TIMINGS` asks for, the timings themselves always taken (slice-033d, Design 13). */

describe("DALBO_TIMINGS (slice-033d, Design 13)", () => {
  it.each([
    ["unset, says nothing", null, false, false],
    ["1, says what it did", "1", true, false],
    ["holds, says each hold and the load too", "holds", true, true],
  ])("%s", (_what, asked, says, holds) => {
    // Arrange
    const timed = timedOn(envValueSchema.nullable().parse(asked));

    // Act
    const said = timed.watched(UNNAMED, { inTest: false, limitMs: null }).said.report();

    // Assert
    expect(said !== null).toBe(says);
    expect(/\n {2}load \d+\.\d, \d+ cores\n/u.test(String(said))).toBe(holds);
  });
});
