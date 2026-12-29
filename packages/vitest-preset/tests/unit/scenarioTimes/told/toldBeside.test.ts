import { describe, expect, it } from "vitest";
import { toldBeside } from "#src/scenarioTimes/told/toldBeside.ts";
import { landing, landingWith, NONE, timed } from "#tests/unit/scenarioTimes/timedScene.ts";

/** What's said of two runs beside each other (slice-031i, Design 7). */

const START = "docs/dalbo/features/start.feature";
const ON_EVOLU = "scenarios-on-evolu-store";
type Landing = ReturnType<typeof landing>;
const besideEachOther = (was: Landing, now: Landing) => toldBeside(now, was);
const took = (ms: typeof NONE.ms) => ({ tested: { ...NONE, ms, ownWork: ms } });
const withCore = (ms: typeof NONE.ms) => ({ tested: { ...NONE, ms, ownWork: ms, hadCore: ms } });

describe("the scenarios that two runs name", () => {
  it.each([
    {
      what: "started more",
      was: landing(timed("A", { tested: { ...NONE, starts: 3 } })),
      now: landing(timed("A", { tested: { ...NONE, starts: 4 } })),
      says: "A, scenarios-on-evolu-store: programs started 4, where it was 3",
    },
    {
      what: "had a core for longer",
      was: landing(timed("A", withCore(1000))),
      now: landing(timed("A", withCore(2100))),
      says: "A, scenarios-on-evolu-store: 2.1 s with a core, where it was 1.0 s",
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

describe("how much longer every scenario took", () => {
  it("is said beside no scenario's name where none starts more or has a core for longer", () => {
    // Act
    const lines = besideEachOther(landing(timed("A", took(1000))), landing(timed("A", took(1300))));

    // Assert
    expect(lines.slice(1, 3)).toStrictEqual([
      "no scenario starts more, has a core for longer, is new or is gone",
      "every scenario took 1.3 times as long: a busier computer, or slower code",
    ]);
  });

  it.each([
    ["less", 900, "0.9"],
    ["as long, to a tenth", 1040, "1.0"],
  ])("is said to be none where the middle one took %s", (_what, ms, times) => {
    // Arrange
    const now = landing(timed("A", took(ms)));

    // Act
    const lines = besideEachOther(landing(timed("A", took(1000))), now);

    // Assert
    expect(lines[2]).toBe(`the middle scenario took ${times} times as long`);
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

describe("two runs' commands and steps", () => {
  it("are said the same way, the one that moved most first, and one that either hasn't", () => {
    // Arrange
    const none = { times: 0, ms: 0 };
    const was = landingWith({
      commands: [{ command: "init", times: 1, ms: 9000, inSettingUp: none }],
      steps: [{ step: "I run it", times: 1, ms: 500 }],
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
      "     0.0 s ->     4.0 s  slices",
      "     9.0 s ->     8.0 s  init",
      "",
      "by step:",
      "     0.5 s ->     0.0 s  I run it",
    ]);
  });
});

describe("what moved least of two runs", () => {
  it.each([
    [20, "     0.0 s ->     0.1 s  s19"],
    [23, "and 3 that moved less"],
  ])("are twenty of each at most, with how many more moved: %i", (count, last) => {
    // Arrange
    const steps = Array.from({ length: count }, (_one, at) => ({
      step: `s${at}`,
      times: 1,
      ms: 100,
    }));

    // Act
    const lines = besideEachOther(landing(), landingWith({ steps }));

    // Assert
    expect(lines.filter((line) => line.includes("->"))).toHaveLength(20);
    expect(lines.at(-1)).toBe(last);
  });
});
