import { partMsSchema, type SaidOf, scenarioWatched } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";

/** A scenario watched as it runs, and its time in four stretches (slice-031i, Design 4). */

type Given = Parameters<typeof partMsSchema.parse>[0];

/** A clock that's put forward, and a scenario begun at 1000 by it. */
const begun = () => {
  const clock = { at: 1000 };
  const watched = scenarioWatched(() => partMsSchema.parse(clock.at));
  const goesBy = (ms: Given): void => {
    clock.at += Number(ms);
  };
  /** A step of so many ms, with nothing going in it. */
  const step = (isWhen: Parameters<typeof watched.step>[0], ms: Given): void => {
    const ends = watched.step(isWhen);
    goesBy(ms);
    ends();
  };
  return { watched, goesBy, step };
};
const nothingSaid: SaidOf = () => null;
/** One that told all its time but its starting, the first 10 ms, as its own work. */
const ownWork: SaidOf = ({ from, to }) => ({
  waitingForLocks: partMsSchema.parse(0),
  inPrograms: partMsSchema.parse(0),
  inStores: partMsSchema.parse(0),
  ownWork: partMsSchema.parse(to - from - 10),
  starting: partMsSchema.parse(10),
  ending: partMsSchema.parse(0),
  hadCore: partMsSchema.parse(5),
  wantedCore: partMsSchema.parse(0),
});

describe("a scenario's time", () => {
  it("is setting up till its first When, tested till its last step, then cleared away and looked at", () => {
    // Arrange
    const { watched, goesBy, step } = begun();
    goesBy(5);
    step(false, 100);
    goesBy(3);
    step(true, 200);
    step(false, 50);
    goesBy(20);
    watched.looks();
    goesBy(40);

    // Act
    const times = watched.ends();

    // Assert
    expect(times).toMatchObject({
      heldOnPurpose: false,
      settingUp: { ms: 108, testsOwn: 105, notTold: 3 },
      tested: { ms: 250, testsOwn: 250, notTold: 0 },
      clearingAway: { ms: 20, testsOwn: 20 },
      lookedAt: { ms: 40, testsOwn: 40 },
    });
  });

  it("is all setting up where it has no When, and nothing's looked at where nobody looks", () => {
    // Arrange
    const { watched, step } = begun();
    step(false, 100);

    // Act
    const times = watched.ends();

    // Assert
    expect(times).toMatchObject({ settingUp: { ms: 100 }, tested: { ms: 0 }, lookedAt: { ms: 0 } });
  });
});

describe("a scenario with no step", () => {
  it("is clearing away alone where it had no step", () => {
    // Arrange
    const { watched, goesBy } = begun();
    goesBy(30);

    // Act
    const times = watched.ends();

    // Assert
    expect(times).toMatchObject({ settingUp: { ms: 0 }, clearingAway: { ms: 30 } });
  });
});

describe("a program that a scenario's step starts", () => {
  it("has its parts in the stretch it was in, by what it said of itself", () => {
    // Arrange
    const { watched, goesBy } = begun();
    const stepEnds = watched.step(true);
    const gone = watched.program();
    goesBy(60);
    gone(ownWork);
    stepEnds();

    // Act
    const { tested, heldOnPurpose } = watched.ends();

    // Assert
    expect(tested).toMatchObject({ starts: 1, starting: 10, ownWork: 50, hadCore: 5, testsOwn: 0 });
    expect(heldOnPurpose).toBe(false);
  });

  it("is held on purpose where a later step begins before it's gone", () => {
    // Arrange
    const { watched, goesBy, step } = begun();
    const stepEnds = watched.step(true);
    const gone = watched.program();
    goesBy(10);
    stepEnds();
    step(false, 30);
    gone(nothingSaid);

    // Act
    const { tested, heldOnPurpose } = watched.ends();

    // Assert
    expect(heldOnPurpose).toBe(true);
    expect(tested).toMatchObject({ notSaid: 40, starts: 1 });
  });
});

describe("a program that never ended", () => {
  it("goes on to the scenario's end where neither it nor its step ever ended", () => {
    // Arrange
    const { watched, goesBy } = begun();
    watched.step(true);
    watched.program();
    goesBy(25);
    watched.looks();
    goesBy(5);

    // Act
    const { tested, lookedAt } = watched.ends();

    // Assert
    expect(tested).toMatchObject({ ms: 25, notSaid: 25 });
    expect(lookedAt).toMatchObject({ ms: 5, notSaid: 5, starts: 0 });
  });
});
