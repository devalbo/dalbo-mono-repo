import { describe, expect, it } from "vitest";
import { partMsSchema } from "dalbo-vitest-preset";
import type { Stretch } from "#src/scenarioTimes/scenarioTimes.contract.ts";
import {
  type Between,
  type CommandSaid,
  type Started,
  stretchOf,
} from "#src/scenarioTimes/stretchOf.ts";

/** A stretch of a scenario, its parts from its commands' and in no two at once (slice-031i, Design 4). */

type Given = Parameters<typeof partMsSchema.parse>[0];
const ms = (given: Given) => partMsSchema.parse(given);
const between = (from: Given, to: Given): Between => ({ from: ms(from), to: ms(to) });
const NONE: CommandSaid = {
  waitingForLocks: ms(0),
  inPrograms: ms(0),
  inStores: ms(0),
  ownWork: ms(0),
  starting: ms(0),
  ending: ms(0),
  hadCore: ms(0),
  wantedCore: ms(0),
};
const said = (from: Given, to: Given, parts: Partial<CommandSaid>): Started => ({
  ...between(from, to),
  said: { ...NONE, ...parts },
});
const WHOLE = between(1000, 2000);

/** Every part but those that lie beside them, which come to the whole. */
const sumOf = ({
  ms: _whole,
  starts: _starts,
  hadCore: _had,
  wantedCore: _wanted,
  ...parts
}: Stretch) => Object.values(parts).reduce((sum, part) => sum + part, 0);

describe("a stretch with one command in it", () => {
  it("has the command's own parts, the step's own work beside it, and what nothing told", () => {
    // Arrange
    const parts = { starting: ms(300), inStores: ms(200), ownWork: ms(60), ending: ms(40) };
    const command = said(1100, 1700, { ...parts, hadCore: ms(250), wantedCore: ms(30) });

    // Act
    const stretch = stretchOf(WHOLE, [command], [between(1050, 1900)]);

    // Assert
    expect(stretch).toStrictEqual({
      ms: 1000,
      waitingForLocks: 0,
      inPrograms: 0,
      ...parts,
      notSaid: 0,
      testsOwn: 250,
      notTold: 150,
      starts: 1,
      hadCore: 250,
      wantedCore: 30,
    });
  });

  it("has all of one that was killed as not said", () => {
    // Act
    const stretch = stretchOf(WHOLE, [{ ...between(1000, 1400), said: null }], []);

    // Assert
    expect(stretch).toMatchObject({ notSaid: 400, testsOwn: 0, notTold: 600, starts: 1 });
  });

  it("has what a command left out of its own account as not said", () => {
    // Act
    const stretch = stretchOf(WHOLE, [said(1000, 1500, { ownWork: ms(480) })], []);

    // Assert
    expect(stretch).toMatchObject({ ownWork: 480, notSaid: 20 });
  });
});

describe("a stretch with two commands at once", () => {
  it("tells the time they shared once, a lock's wait before a store's work", () => {
    // Arrange
    const waits = said(1000, 1600, { waitingForLocks: ms(500), ownWork: ms(100) });
    const writes = said(1000, 1600, { inStores: ms(600) });

    // Act
    const stretch = stretchOf(WHOLE, [writes, waits], []);

    // Assert
    expect(stretch).toMatchObject({
      waitingForLocks: 500,
      inStores: 100,
      ownWork: 0,
      notTold: 400,
    });
    expect(stretch.starts).toBe(2);
    expect(sumOf(stretch)).toBe(1000);
  });

  it("has one that's inside another's time add none of its own", () => {
    // Arrange
    const long = said(1000, 1900, { ownWork: ms(900) });
    const short = said(1200, 1300, { ownWork: ms(100) });

    // Act
    const stretch = stretchOf(WHOLE, [long, short], []);

    // Assert
    expect(stretch).toMatchObject({ ownWork: 900, notSaid: 0, notTold: 100 });
  });
});

describe("a stretch with two commands at once and one that was killed", () => {
  it.each([
    { where: "after them", killed: between(1700, 1900), ownWork: 600, notSaid: 200 },
    { where: "as they end", killed: between(1500, 1900), ownWork: 600, notSaid: 300 },
  ])("has the killed one's time, $where, as not said", ({ killed, ownWork, notSaid }) => {
    // Arrange
    const one = said(1000, 1600, { ownWork: ms(600) });

    // Act
    const stretch = stretchOf(WHOLE, [one, one, { ...killed, said: null }], []);

    // Assert
    expect(stretch).toMatchObject({ ownWork, notSaid, starts: 3 });
    expect(sumOf(stretch)).toBe(1000);
  });
});

describe("a command that goes on into the next stretch", () => {
  it("has its parts shared between the two, and is started in the first alone", () => {
    // Arrange
    const held = said(1800, 2600, { inStores: ms(800), hadCore: ms(80) });

    // Act
    const first = stretchOf(WHOLE, [held], []);
    const next = stretchOf(between(2000, 3000), [held], []);

    // Assert
    expect(first).toMatchObject({ inStores: 200, hadCore: 20, starts: 1 });
    expect(next).toMatchObject({ inStores: 600, hadCore: 60, starts: 0 });
  });

  it("isn't in a stretch that it never reached", () => {
    // Act
    const stretch = stretchOf(between(3000, 3000), [said(1000, 2000, { ownWork: ms(1000) })], []);

    // Assert
    expect(stretch).toMatchObject({ ms: 0, ownWork: 0, notTold: 0, starts: 0 });
  });
});

describe("a stretch whose parts don't come out even", () => {
  it("still has them come to the whole, each rounded with those before it", () => {
    // Arrange
    const third = { inPrograms: ms(1), inStores: ms(1), ownWork: ms(1) };

    // Act
    const stretch = stretchOf(between(0, 100), [said(99, 102, third)], []);

    // Assert
    expect(stretch).toMatchObject({ ms: 100, notTold: 99 });
    expect(sumOf(stretch)).toBe(100);
  });
});
