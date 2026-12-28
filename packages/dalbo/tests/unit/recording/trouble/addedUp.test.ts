import { type ShownWords, shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { addedUp } from "#src/recording/trouble/addedUp.ts";
import {
  filed,
  type Holding,
  refusedBy,
  reportWith,
  type TroubleWritten,
  waitOn,
} from "./reports.ts";

/** `dalbo usage --trouble`: the reports added up (slice-033d, Design 10). */

const POLL: Holding = ["cl-rp1", "poll"];
const SENT: Holding = ["cl-rp1", "sliks tx"];
const OTHER: Holding = ["cl-rv1", "poll"];
const REFUSED: TroubleWritten = { is: "lock-refused", lock: "folder" };
const SLOW: TroubleWritten = { is: "too-slow", ownMs: 15_000 };
const heldFor = (ms: Parameters<typeof waitOn>[1]): TroubleWritten => ({
  is: "held-too-long",
  lock: "sqlite",
  ms,
  since: "2026-12-27T21:00:00.000Z",
});

/** Holds with no clanker to name, and the command that's named. */
const UNNAMED: readonly (readonly [ShownWords, readonly Holding[], Holding[1] | null])[] = [
  [shownWords("nobody where none was seen"), [], null],
  [shownWords("no clanker where nobody was named"), [[null, "usage"]], "usage"],
];

describe("the reports added up (slice-033d)", () => {
  it("are none of none", () => {
    // Act
    const sum = addedUp(new Map());

    // Assert
    expect(sum).toStrictEqual({ rows: [], notRead: 0 });
  });

  it("pass over one that couldn't be read, and count it", () => {
    // Arrange
    const files = filed([null, reportWith({}), null]);

    // Act
    const { rows, notRead } = addedUp(files);

    // Assert
    expect(rows).toHaveLength(1);
    expect(notRead).toBe(2);
  });

  it("are a row a trouble and command", () => {
    // Arrange
    const both = reportWith({ troubles: [SLOW, REFUSED] });
    const files = filed([reportWith({}), reportWith({}), reportWith({ command: "poll" }), both]);

    // Act
    const { rows } = addedUp(files);

    // Assert
    const said = rows.map((row) => `${row.trouble} ${row.command} ${String(row.reports)}`);
    expect(said.toSorted()).toStrictEqual([
      "lock-refused label 3",
      "lock-refused poll 1",
      "too-slow label 1",
    ]);
  });
});

describe("the worst of a row (slice-033d)", () => {
  it("is by that lock's own wait, where a lock was refused, whatever the command took", () => {
    // Arrange
    const files = filed([
      reportWith({ waits: [waitOn("folder", 10_020, []), waitOn("pages", 11_000, [])] }),
      reportWith({ waits: [waitOn("folder", 10_300, [])] }),
      reportWith({ waits: [waitOn("folder", 10_100, [])], tookMs: 60_000 }),
    ]);

    // Act
    const [row] = addedUp(files).rows;

    // Assert
    expect(row?.longestMs).toBe(10_300);
    expect(row?.worst).toContain("b.json");
  });

  it("is by the trouble's own time, where it has one", () => {
    // Arrange
    const files = filed([
      reportWith({ troubles: [heldFor(2100)], tookMs: 40_000 }),
      reportWith({ troubles: [heldFor(6000)], tookMs: 7000 }),
    ]);

    // Act
    const [row] = addedUp(files).rows;

    // Assert
    expect(row?.longestMs).toBe(6000);
    expect(row?.worst).toContain("b.json");
  });

  it("is by how long the command took, for any other, never by its limit", () => {
    // Arrange
    const longer: TroubleWritten = { is: "too-slow", ownMs: 30_000 };
    const files = filed([
      reportWith({ troubles: [longer], tookMs: 31_000 }),
      reportWith({ troubles: [SLOW], tookMs: 44_000 }),
    ]);

    // Act
    const [row] = addedUp(files).rows;

    // Assert
    expect(row?.longestMs).toBe(44_000);
    expect(row?.worst).toContain("b.json");
  });
});

describe("who held the lock most (slice-033d)", () => {
  it("is the clanker and the command seen in most of the reports, each by itself", () => {
    // Arrange
    const files = filed(refusedBy([SENT], [POLL], [OTHER]));

    // Act
    const { rows } = addedUp(files);

    // Assert
    expect(rows).toMatchObject([{ heldMost: "cl-rp1", heldMostBy: "poll" }]);
  });

  it("is the first by name where two are level, whichever was seen first", () => {
    // Arrange
    const [one, other] = [filed(refusedBy([SENT], [OTHER])), filed(refusedBy([OTHER], [SENT]))];

    // Act
    const most = [one, other].map((files) => addedUp(files).rows.map((row) => row.heldMost));

    // Assert
    expect(most).toStrictEqual([["cl-rp1"], ["cl-rp1"]]);
  });

  it("counts reports and not holds, so one bad hour of one run isn't most", () => {
    // Arrange
    const files = filed(refusedBy([OTHER, OTHER, OTHER, OTHER], [SENT], [SENT]));

    // Act
    const { rows } = addedUp(files);

    // Assert
    expect(rows).toMatchObject([{ heldMost: "cl-rp1", heldMostBy: "sliks tx" }]);
  });

  it.each(UNNAMED)("is %s", (_what, holders, heldMostBy) => {
    // Arrange
    const files = filed(refusedBy(holders));

    // Act
    const { rows } = addedUp(files);

    // Assert
    expect(rows).toMatchObject([{ heldMost: null, heldMostBy }]);
  });
});
