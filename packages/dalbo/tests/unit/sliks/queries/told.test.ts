import { type Timestamp, timestampSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { type Told, tells } from "#src/sliks/queries/since.ts";

/** What a look tells: from the last one's start, in, up to its own, out (slice-033c, Design 7). */

const at = (second: `0${1 | 2 | 3 | 4 | 5}`): Timestamp =>
  timestampSchema.parse(`2026-12-27T17:00:${second}.000Z`);
const FIRST: Told = { from: null, until: at("02") };
const SECOND: Told = { from: at("02"), until: at("04") };
const THIRD: Told = { from: at("04"), until: at("05") };

describe("what a look tells", () => {
  it.each([
    [at("01"), [true, false, false]],
    [at("02"), [false, true, false]],
    [at("03"), [false, true, false]],
    [at("04"), [false, false, true]],
  ])("a row timed %s is told by one look of three, and only one", (timed, told) => {
    // Arrange
    const looks = [FIRST, SECOND, THIRD];

    // Act
    const telling = looks.map((look) => tells(look, timed));

    // Assert
    expect(telling).toStrictEqual(told);
  });

  it("isn't yet what's timed as it begins, or after", () => {
    // Arrange
    const times = [at("04"), at("05")];

    // Act
    const telling = times.map((timed) => tells(SECOND, timed));

    // Assert
    expect(telling).toStrictEqual([false, false]);
  });
});
