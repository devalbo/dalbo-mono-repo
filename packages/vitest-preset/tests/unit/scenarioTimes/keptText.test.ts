import { describe, expect, it } from "vitest";
import { keptText, keptTimes } from "#src/scenarioTimes/keptText.ts";
import { testFileTextSchema } from "dalbo-vitest-preset";
import { landing, landingWith, NONE, timed } from "./timedScene.ts";

/** What's kept for a landing, written and read back (slice-031i, Design 6). */

const TIMES = landing(
  timed('START-04 (a folder, "there")', {
    heldOnPurpose: true,
    settingUp: { ...NONE, ms: 1500, starting: 900, inStores: 600, starts: 2 },
    clearingAway: { ...NONE, ms: 7, notTold: 7 },
  }),
  timed("START-05"),
);

const TOTALS = landingWith({
  commands: [{ command: "init", times: 3, ms: 900, inSettingUp: { times: 2, ms: 600 } }],
  steps: [
    { step: 'a slice named "…"', times: 4, ms: 80 },
    { step: "I run it", times: 1, ms: 7 },
  ],
});

describe("a landing's times, kept", () => {
  it.each([
    ["with scenarios", TIMES],
    ["with none", landing()],
    ["with commands and steps", TOTALS],
  ])("read back as they were: %s", (_what, times) => {
    // Act
    const read = keptTimes(keptText(times));

    // Assert
    expect(read).toStrictEqual(times);
  });

  it("have a line a scenario, and each name of a number once", () => {
    // Act
    const text = keptText(TIMES);

    // Assert
    expect(text.split("\n").filter((line) => line.includes("start.feature"))).toHaveLength(2);
    expect(text.split("waitingForLocks")).toHaveLength(2);
  });

  it("go by the names kept with them, in whatever order those are", () => {
    // Arrange
    const swapped = keptText(TIMES).replace('["settingUp","tested"', '["tested","settingUp"');

    // Act
    const [first] = keptTimes(testFileTextSchema.parse(swapped)).scenarios;

    // Assert
    expect(first?.tested.ms).toBe(1500);
  });

  it("are refused where a list is short of a number", () => {
    // Arrange
    const short = keptText(TIMES).replace("[[1500,", "[[");

    // Act
    const reading = () => keptTimes(testFileTextSchema.parse(short));

    // Assert
    expect(reading).toThrow(/invalid/iu);
  });
});
