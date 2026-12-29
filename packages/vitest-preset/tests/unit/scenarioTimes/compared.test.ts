import { describe, expect, it } from "vitest";
import { compared } from "#src/scenarioTimes/compared.ts";
import { landing, NONE, timed } from "./timedScene.ts";

/** Two runs beside each other: a scenario is told of for its starts, and never for a time (slice-031i, Design 7). */

const told = (now: ReturnType<typeof timed>, was: ReturnType<typeof timed>) =>
  compared(landing(now), landing(was)).told;

describe("a scenario beside itself", () => {
  it("is told of where dalbo is started another number of times, in whichever stretch", () => {
    // Arrange
    const was = timed("START-01", { settingUp: { ...NONE, starts: 2 } });
    const now = timed("START-01", {
      settingUp: { ...NONE, starts: 2 },
      clearingAway: { ...NONE, starts: 1 },
    });

    // Act
    const named = told(now, was);

    // Assert
    expect(named).toMatchObject([{ is: "other-starts", scenario: "START-01", starts: 3, were: 2 }]);
  });

  it("is told of for fewer starts too", () => {
    // Arrange
    const was = timed("START-01", { tested: { ...NONE, starts: 3 } });
    const now = timed("START-01", { tested: { ...NONE, starts: 2 } });

    // Act
    const named = told(now, was);

    // Assert
    expect(named).toMatchObject([{ is: "other-starts", starts: 2, were: 3 }]);
  });

  it("isn't told of for any time, the clock's or a core's", () => {
    // Arrange
    const was = timed("START-01", { tested: { ...NONE, ms: 100, starts: 3, hadCore: 100 } });
    const now = timed("START-01", { tested: { ...NONE, ms: 9000, starts: 3, hadCore: 9000 } });

    // Act
    const named = told(now, was);

    // Assert
    expect(named).toStrictEqual([]);
  });
});

describe("a scenario that one run alone has", () => {
  it("is new or gone, each on its own stores, and nothing else", () => {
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
    const { timesAsLong } = compared(landing(...now), landing(...was));

    // Assert
    expect(timesAsLong).toBe(1.3);
  });

  it("is 1 where no scenario is in both", () => {
    // Act
    const { timesAsLong } = compared(landing(), landing(timed("A")));

    // Assert
    expect(timesAsLong).toBe(1);
  });
});
