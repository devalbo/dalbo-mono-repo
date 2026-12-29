import { describe, expect, it } from "vitest";
import { toldBeside } from "#src/scenarioTimes/told/toldBeside.ts";
import { landing, landingWith, NONE, timed } from "#tests/unit/scenarioTimes/timedScene.ts";

/** What's said of two runs beside each other (slice-031i, Design 7). */

const START = "docs/dalbo/features/start.feature";
const ON_EVOLU = "scenarios-on-evolu-store";
type Landing = ReturnType<typeof landing>;
const besideEachOther = (was: Landing, now: Landing) => toldBeside(now, was);
const took = (ms: typeof NONE.ms) => ({ tested: { ...NONE, ms, ownWork: ms } });

describe("the scenarios that two runs differ by", () => {
  it.each([
    {
      what: "started more times",
      was: landing(timed("A", { tested: { ...NONE, starts: 3 } })),
      now: landing(timed("A", { tested: { ...NONE, starts: 4 } })),
      says: "A, scenarios-on-evolu-store: programs started 4, where it was 3",
    },
    { what: "new", was: landing(), now: landing(timed("A")), says: `A, ${ON_EVOLU}: new` },
    { what: "gone", was: landing(timed("A")), now: landing(), says: `A, ${ON_EVOLU}: gone` },
  ])("has a line for one that's $what", ({ was, now, says }) => {
    // Act
    const lines = besideEachOther(was, now);

    // Assert
    expect(lines[1]).toBe(`${START}: ${says}`);
  });
});

describe("how much longer the scenarios took", () => {
  it.each([
    ["longer", 1300, "1.3"],
    ["less", 900, "0.9"],
    ["as long, to a tenth", 1040, "1.0"],
  ])("is the middle one's, with no scenario told of, where it took %s", (_what, ms, times) => {
    // Arrange
    const now = landing(timed("A", took(ms)));

    // Act
    const lines = besideEachOther(landing(timed("A", took(1000))), now);

    // Assert
    expect(lines.slice(1, 3)).toStrictEqual([
      "no scenario starts dalbo more times, is new or is gone",
      `the middle scenario took ${times} times as long; the load was 4 to 11, with 9 workers, where it was 4 to 11, with 9 workers`,
    ]);
  });
});

describe("two runs' times by the clock", () => {
  it("are said by part and feature, from what to what, those that didn't move left out", () => {
    // Arrange
    const was = landing(
      timed("A", { tested: { ...NONE, ms: 3000, starting: 2000, ending: 1000 } }),
    );
    const now = landing(
      timed("A", { tested: { ...NONE, ms: 5000, starting: 4000, ending: 1000 } }),
    );

    // Act
    const lines = besideEachOther(was, now);

    // Assert
    expect(lines.slice(3)).toStrictEqual([
      "",
      "by part:",
      "     2.0 s ->     4.0 s  starting: Node, and our code loaded",
      "",
      "by feature:",
      `     3.0 s ->     5.0 s  ${START}`,
    ]);
  });
});

describe("two runs' commands", () => {
  it("are said the same way, in the order they were kept, and one that either hasn't", () => {
    // Arrange
    const none = { times: 0, ms: 0 };
    const was = landingWith({
      commands: [{ command: "init", times: 1, ms: 9000, inSettingUp: none }],
    });
    const now = landingWith({
      commands: [
        { command: "init", times: 1, ms: 8000, inSettingUp: none },
        { command: "slices", times: 1, ms: 4000, inSettingUp: none },
      ],
    });

    // Act
    const lines = besideEachOther(was, now);

    // Assert
    expect(lines.slice(3)).toStrictEqual([
      "",
      "by dalbo's command:",
      "     9.0 s ->     8.0 s  init",
      "     0.0 s ->     4.0 s  slices",
    ]);
  });
});

describe("how busy the computer was", () => {
  it("is said of each run, as it began and as it ended, with its workers", () => {
    // Arrange
    const now = landingWith({ ranWith: { loadAsItBegan: 30.6, loadAsItEnded: 8, workers: 13 } });

    // Act
    const lines = besideEachOther(landing(), now);

    // Assert
    expect(lines[2]).toBe(
      "the middle scenario took 1.0 times as long; the load was 31 to 8, with 13 workers, where it was 4 to 11, with 9 workers",
    );
  });
});
