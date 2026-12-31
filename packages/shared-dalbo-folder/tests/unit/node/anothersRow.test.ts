import { shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { suiteSchema } from "#src/sharedRecord.contract.ts";
import { runOf } from "#shared-test/rows.ts";
import {
  byHand,
  change,
  homeWithOne,
  NOTHING,
  ONE,
  opened,
  RUN,
} from "#tests/helpers/recordOnDisk.ts";

/** A row that can't be read, of a suite that has ended or is open (slice-031h7, after cl-rp1's case 28 of slice-031h1). */

const GONE = suiteSchema.shape.ended.unwrap().parse("gone");
const SPOILT = shownWords("update suites set most = -1");
/** A home whose record has one suite of `RUN`'s, ended, and its row spoilt by something else. */
const withOneSpoilt = () => {
  const places = homeWithOne();
  change(places, {
    ended: ONE.suites.map(({ suite }) => ({ id: suite.id, how: GONE, exitCode: null })),
  });
  byHand(places, SPOILT, NOTHING);
  return places;
};

describe("a row of an ended suite that can't be read", () => {
  it("stops no other run as it ends", () => {
    // Arrange
    const places = withOneSpoilt();
    const other = runOf({});
    change(places, { run: other, ended: [] });
    change(places, { ended: [{ id: other.id, how: GONE, exitCode: 0 }] });

    // Act
    const ended = opened(places).record.endedOf(other.id);

    // Assert
    expect(ended).toStrictEqual([]);
  });

  it("is said where it's the run's own, with its file and table", () => {
    // Arrange
    const places = withOneSpoilt();

    // Act
    const reading = () => opened(places).record.endedOf(RUN.id);

    // Assert
    expect(reading).toThrow(`${places.record} has a row in suites that can't be read`);
  });
});

describe("a row of another's open suite that can't be read", () => {
  it("has every change refused, since nobody can tell which workers are free", () => {
    // Arrange
    const places = homeWithOne();
    const other = runOf({});
    change(places, { run: other, ended: [] });
    byHand(places, SPOILT, NOTHING);

    // Act
    const ending = () => change(places, { ended: [{ id: other.id, how: GONE, exitCode: 0 }] });

    // Assert
    expect(ending).toThrow(`${places.record} has a row in suites that can't be read`);
  });
});
