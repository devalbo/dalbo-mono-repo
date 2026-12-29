import { partMsSchema } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { comparedBy } from "#src/scenarioTimes/compared.ts";
import { landing, NONE, timed } from "./timedScene.ts";

/** Two runs beside each other: a scenario is named by its starts and its time with a core, and never by the clock (slice-031i, Design 7). */

const compare = comparedBy((was) => partMsSchema.parse(was + 100));
const told = (now: ReturnType<typeof timed>, was: ReturnType<typeof timed>) =>
  compare(landing(now), landing(was)).told;

describe("a scenario beside itself", () => {
  it("is named where dalbo is started more times, in whichever stretch", () => {
    // Arrange
    const was = timed("START-01", { settingUp: { ...NONE, starts: 2 } });
    const now = timed("START-01", {
      settingUp: { ...NONE, starts: 2 },
      clearingAway: { ...NONE, starts: 1 },
    });

    // Act
    const named = told(now, was);

    // Assert
    expect(named).toMatchObject([{ is: "more-starts", scenario: "START-01", starts: 3, were: 2 }]);
  });

  it.each([
    [600, []],
    [601, [{ is: "more-core", hadCore: 601, was: 500 }]],
  ])("with %i ms of a core and 500 before, is told past what's let by", (hadCore, expected) => {
    // Arrange
    const was = timed("START-01", { tested: { ...NONE, hadCore: 500 } });
    const now = timed("START-01", { tested: { ...NONE, hadCore } });

    // Act
    const named = told(now, was);

    // Assert
    expect(named).toMatchObject(expected);
  });

  it("isn't named for the clock's time, nor for fewer starts or less of a core", () => {
    // Arrange
    const was = timed("START-01", { tested: { ...NONE, ms: 100, starts: 3, hadCore: 900 } });
    const now = timed("START-01", { tested: { ...NONE, ms: 9000, starts: 2, hadCore: 100 } });

    // Act
    const named = told(now, was);

    // Assert
    expect(named).toStrictEqual([]);
  });
});

describe("a scenario that one run alone has", () => {
  it("is new or gone, each on its own stores, and never slower", () => {
    // Arrange
    const slow = { tested: { ...NONE, starts: 9, hadCore: 9000 } };
    const now = timed("START-01", { ranIn: "scenarios-on-sqlite-store", ...slow });

    // Act
    const named = told(now, timed("START-01"));

    // Assert
    expect(named).toMatchObject([
      { is: "new", ranIn: "scenarios-on-sqlite-store" },
      { is: "gone", ranIn: "scenarios-on-evolu-store" },
    ]);
  });
});

describe("how many times as long they took", () => {
  it("is the middle one's, so one that's far slower doesn't move it", () => {
    // Arrange
    const each = ["A", "B", "C"];
    const was = each.map((name) => timed(name, { tested: { ...NONE, ms: 1000 } }));
    const now = [1300, 90_000, 1200].map((ms, at) =>
      timed(String(each[at]), { tested: { ...NONE, ms } }),
    );

    // Act
    const { timesAsLong } = compare(landing(...now), landing(...was));

    // Assert
    expect(timesAsLong).toBe(1.3);
  });

  it("is 1 where no scenario is in both", () => {
    // Act
    const { timesAsLong } = compare(landing(), landing(timed("A")));

    // Assert
    expect(timesAsLong).toBe(1);
  });
});
