import {
  commandNamedSchema,
  partMsSchema,
  type SaidOf,
  scenarioWatched,
  stepWords,
} from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";

/** A scenario watched as it runs, and its time in four stretches (slice-031i, Design 4). */

type Given = Parameters<typeof partMsSchema.parse>[0];

type Begun = Parameters<ReturnType<typeof scenarioWatched>["step"]>[0];
const stepAs = (isWhen: Begun["isWhen"]): Begun => ({ step: stepWords("a step"), isWhen });
const INIT = commandNamedSchema.parse("init");

/** A clock that's put forward, and a scenario begun at 1000 by it. */
const begun = () => {
  const clock = { at: 1000 };
  const watched = scenarioWatched(() => partMsSchema.parse(clock.at));
  const goesBy = (ms: Given): void => {
    clock.at += Number(ms);
  };
  /** A step of so many ms, with nothing going in it. */
  const step = (isWhen: Begun["isWhen"], ms: Given): void => {
    const ends = watched.step(stepAs(isWhen));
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
    const { stretches: times } = watched.ends();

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
    const { stretches: times } = watched.ends();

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
    const { stretches: times } = watched.ends();

    // Assert
    expect(times).toMatchObject({ settingUp: { ms: 0 }, clearingAway: { ms: 30 } });
  });
});

describe("a program that a scenario's step starts", () => {
  it("has its parts in the stretch it was in, by what it said of itself", () => {
    // Arrange
    const { watched, goesBy } = begun();
    const stepEnds = watched.step(stepAs(true));
    const gone = watched.program(INIT);
    goesBy(60);
    gone(ownWork);
    stepEnds();

    // Act
    const { tested, heldOnPurpose } = watched.ends().stretches;

    // Assert
    expect(tested).toMatchObject({ starts: 1, starting: 10, ownWork: 50, hadCore: 5, testsOwn: 0 });
    expect(heldOnPurpose).toBe(false);
  });

  it("is held on purpose where a later step begins before it's gone", () => {
    // Arrange
    const { watched, goesBy, step } = begun();
    const stepEnds = watched.step(stepAs(true));
    const gone = watched.program(INIT);
    goesBy(10);
    stepEnds();
    step(false, 30);
    gone(nothingSaid);

    // Act
    const { tested, heldOnPurpose } = watched.ends().stretches;

    // Assert
    expect(heldOnPurpose).toBe(true);
    expect(tested).toMatchObject({ notSaid: 40, starts: 1 });
  });
});

describe("a program that never ended", () => {
  it("goes on to the scenario's end where neither it nor its step ever ended", () => {
    // Arrange
    const { watched, goesBy } = begun();
    watched.step(stepAs(true));
    watched.program(INIT);
    goesBy(25);
    watched.looks();
    goesBy(5);

    // Act
    const { stretches, commands } = watched.ends();

    // Assert
    expect(stretches.tested).toMatchObject({ ms: 25, notSaid: 25 });
    expect(commands).toStrictEqual([{ command: "init", ms: 30, isInSettingUp: false }]);
    expect(stretches.lookedAt).toMatchObject({ ms: 5, notSaid: 5, starts: 0 });
  });
});

describe("the commands and steps that a scenario says", () => {
  it("has each command's whole time, and whether it began before the first When", () => {
    // Arrange
    const { watched, goesBy } = begun();
    const givenEnds = watched.step(stepAs(false));
    const early = watched.program(INIT);
    goesBy(10);
    givenEnds();
    const whenEnds = watched.step(stepAs(true));
    const late = watched.program(commandNamedSchema.parse("slice add"));
    goesBy(30);
    early(nothingSaid);
    late(nothingSaid);
    whenEnds();

    // Act
    const { commands } = watched.ends();

    // Assert
    expect(commands).toStrictEqual([
      { command: "init", ms: 40, isInSettingUp: true },
      { command: "slice add", ms: 30, isInSettingUp: false },
    ]);
  });

  it("leaves out a program that's no command of dalbo's, whose time is in its stretch all the same", () => {
    // Arrange
    const { watched, goesBy } = begun();
    watched.step(stepAs(true));
    const gone = watched.program(null);
    goesBy(10);
    gone(nothingSaid);

    // Act
    const { commands, stretches } = watched.ends();

    // Assert
    expect(commands).toStrictEqual([]);
    expect(stretches.tested).toMatchObject({ starts: 1, notSaid: 10 });
  });
});

describe("the steps that a scenario says", () => {
  it("has each by its words, the last one till its clearing away is over where it never ended", () => {
    // Arrange
    const { watched, goesBy, step } = begun();
    step(false, 100);
    watched.step({ step: stepWords('I run "init" 3 times'), isWhen: true });
    goesBy(20);
    watched.looks();
    goesBy(7);

    // Act
    const { steps } = watched.ends();

    // Assert
    expect(steps).toStrictEqual([
      { step: "a step", ms: 100 },
      { step: 'I run "…" N times', ms: 20 },
    ]);
  });
});
