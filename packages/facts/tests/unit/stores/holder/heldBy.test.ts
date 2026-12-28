import { describe, expect, it } from "vitest";
import { commandNameSchema, durationMsSchema } from "#src/kinds/brands.ts";
import { agentSchema } from "#src/sliceSchema.ts";
import { heldBy } from "#src/stores/holding/heldBy.ts";
import type { SeenHolding, WaitSeen } from "#src/stores/holder.contract.ts";
import { holderAt, seenFor } from "./holds.ts";

/** Who had the lock, in `STORE_LOCKED`'s words (slice-033d1, Design 3). */

const ONE = holderAt(1);
const TWO = holderAt(2);
const NOBODY = { ...ONE, clanker: null, command: commandNameSchema.parse("usage") };
const LONGEST = {
  ...holderAt(3),
  clanker: agentSchema.parse("cl-rv1"),
  command: commandNameSchema.parse("poll"),
};

/** Ten seconds' wait for `lock`, and what was seen in it. */
const waitFor = (lock: WaitSeen["lock"], seen: readonly SeenHolding[]): WaitSeen => ({
  lock,
  waitedMs: durationMsSchema.parse(10_000),
  seen: [...seen],
});

describe("who had it, one hold seen (slice-033d1)", () => {
  it.each([
    ["for the whole wait", seenFor(ONE, 10_000, "folder"), "cl-rp1's `sliks tx`, for all of it"],
    ["for a part of it", seenFor(ONE, 6200, "folder"), "cl-rp1's `sliks tx`, for at least 6.2 s"],
    ["at one look alone, so no time", seenFor(ONE, 0, "folder"), "cl-rp1's `sliks tx`"],
    ["with no clanker", seenFor(NOBODY, 0, "folder"), "a dalbo run by nobody named, its `usage`"],
  ])("is named, %s", (_what, seen, words) => {
    // Act
    const said = heldBy(waitFor("folder", [seen]));

    // Assert
    expect(said).toBe(words);
  });

  it("is only one that may have it, where its note was by the folder's lock and SQLite's was waited for", () => {
    // Act
    const said = heldBy(waitFor("sqlite", [seenFor(ONE, 10_000, "folder")]));

    // Assert
    expect(said).toBe("cl-rp1's `sliks tx`, by the folder's lock, or a dalbo that left no note");
  });

  it("is only one that may have it too, where it's the longest of several", () => {
    // Act
    const said = heldBy(
      waitFor("sqlite", [seenFor(ONE, 1400, "folder"), seenFor(TWO, 200, "sqlite")]),
    );

    // Assert
    expect(said).toBe(
      "at least 2 dalbos, none seen for more than 1.4 s, the longest cl-rp1's `sliks tx`, by the folder's lock, or a dalbo that left no note",
    );
  });

  it("is named for certain by the note beside SQLite's own", () => {
    // Act
    const said = heldBy(waitFor("sqlite", [seenFor(ONE, 10_000, "sqlite")]));

    // Assert
    expect(said).toBe("cl-rp1's `sliks tx`, for all of it");
  });
});

describe("who had it, looked at once (slice-033d)", () => {
  it("is named with no time where it was looked at once and nothing was waited (cl-rp1/779#3)", () => {
    // Arrange
    const atOnce = durationMsSchema.parse(0);

    // Act
    const said = heldBy({
      ...waitFor("sqlite", [seenFor(ONE, 0, "sqlite")]),
      waitedMs: atOnce,
    });

    // Assert
    expect(said).toBe("cl-rp1's `sliks tx`");
  });
});

describe("who had it, several holds seen (slice-033d1)", () => {
  it("is one dalbo, and how many times, where one process had them all", () => {
    // Arrange
    const { since } = TWO;
    const seen = [
      seenFor(ONE, 400, "folder"),
      seenFor({ ...ONE, since }, 1400, "folder"),
      seenFor(ONE, 200, "folder"),
    ];

    // Act
    const said = heldBy(waitFor("folder", seen));

    // Assert
    expect(said).toBe("cl-rp1's `sliks tx`, at least 3 times, none seen for more than 1.4 s");
  });

  it("is how many dalbos, and whose was the longest, wherever in the wait that was", () => {
    // Arrange
    const seen = [
      seenFor(ONE, 400, "folder"),
      seenFor(LONGEST, 1400, "folder"),
      seenFor(TWO, 200, "folder"),
    ];

    // Act
    const said = heldBy(waitFor("folder", seen));

    // Assert
    expect(said).toBe(
      "at least 3 dalbos, none seen for more than 1.4 s, the longest cl-rv1's `poll`",
    );
  });
});

describe("how many had it (slice-033d1)", () => {
  it("counts a dalbo once, however many holds were its own", () => {
    // Arrange
    const again = { ...ONE, since: LONGEST.since };

    // Act
    const said = heldBy(
      waitFor("folder", [
        seenFor(ONE, 400, "folder"),
        seenFor(TWO, 200, "folder"),
        seenFor(again, 0, "folder"),
      ]),
    );

    // Assert
    expect(said).toMatch(/^at least 2 dalbos, /u);
  });
});

describe("who had it, nobody seen (slice-033d1)", () => {
  it("is a dalbo that left no note, where nobody was seen", () => {
    // Act
    const said = heldBy(waitFor("folder", []));

    // Assert
    expect(said).toBe("a dalbo that left no note");
  });
});

describe("the times said of a hold (slice-033d1)", () => {
  it("are never more than was seen, where it's at least that", () => {
    // Act
    const said = heldBy(waitFor("folder", [seenFor(ONE, 6270, "folder")]));

    // Assert
    expect(said).toBe("cl-rp1's `sliks tx`, for at least 6.2 s");
  });

  it("are never less than was seen, where none was for more", () => {
    // Act
    const said = heldBy(
      waitFor("folder", [seenFor(ONE, 1410, "folder"), seenFor(TWO, 0, "folder")]),
    );

    // Assert
    expect(said).toContain("none seen for more than 1.5 s");
  });
});
