import { JSONL_FS } from "dalbo-facts";
import { noteSchema } from "dalbo-store-interface";
import { describe, expect, it } from "vitest";
import { OTHER } from "#tests/helpers/notes.ts";
import {
  goingBy,
  NEXT,
  NO_EVOLU,
  notedAs,
  PAIR,
  rowBy,
  stoppedBy,
} from "#tests/helpers/stopped.ts";
import { ME, TRIO } from "#tests/helpers/together.ts";

/** A note that's met long after its write was stopped: the stores aren't those it was for, or something else has filled its gap (slice-062g, Design 3 and 7). */

describe("a note for a store that the config no longer has", () => {
  it("is finished in those there are, and goes", async () => {
    // Arrange
    const { parity, notes, holders } = await stoppedBy(ME, [JSONL_FS], PAIR);
    const { into } = goingBy(ME);

    // Act
    await parity.write([NEXT]);

    // Assert
    expect(into).toStrictEqual(TRIO);
    await expect(holders()).resolves.toStrictEqual(NO_EVOLU);
    expect(notes.found()).toStrictEqual([]);
  });
});

/** Another's row, that waits for them in Evolu. */
const ENDED = noteSchema.parse({
  ...goingBy(OTHER),
  is: "ended",
  lacking: [{ row: notedAs(rowBy(OTHER)), notIn: "evolu" }],
});

describe("a note that waits for its author, its gap filled since by an older dalbo's `facts copy`", () => {
  it("says nothing to somebody else, whose write leaves it for its author alone", async () => {
    // Arrange
    const { parity, notes } = await stoppedBy(OTHER, NO_EVOLU, PAIR);
    notes.leave({ is: "note", note: ENDED });

    // Act
    await parity.write([NEXT]);

    // Assert
    expect(notes.met).toStrictEqual([]);
    expect(notes.settled).toStrictEqual([]);
    expect(notes.found()).toMatchObject([{ note: { is: "finished" } }]);
  });
});
