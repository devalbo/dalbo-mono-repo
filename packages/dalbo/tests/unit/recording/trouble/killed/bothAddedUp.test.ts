import { describe, expect, it } from "vitest";
import { bothAddedUp } from "#src/recording/trouble/killed/bothAddedUp.ts";
import { filed, reportWith } from "#tests/unit/recording/trouble/reports.ts";
import { KILLED, killedWith } from "./left.ts";

/** Both kinds of report added up (slice-062g, Design 10). */

describe("the killed commands among the reports", () => {
  it("are a row a command, those with the most first, each with its latest file", () => {
    // Arrange
    const [add, poll] = [KILLED, killedWith({ command: "poll" })];

    // Act
    const { rows, killed, notRead } = bothAddedUp(
      filed([add, reportWith({}), poll, null, poll, killedWith({ command: "label" })]),
    );

    // Assert
    expect(killed).toStrictEqual([
      { command: "poll", reports: 2, latest: "/stores/trouble/e.json" },
      { command: "label", reports: 1, latest: "/stores/trouble/f.json" },
      { command: "slice add", reports: 1, latest: "/stores/trouble/a.json" },
    ]);
    expect(rows).toMatchObject([{ trouble: "lock-refused", command: "label", reports: 1 }]);
    expect(notRead).toBe(1);
  });

  it("are the same whichever order they're read in", () => {
    // Arrange
    const files = [
      ...filed([KILLED, killedWith({ command: "poll" }), KILLED, killedWith({ command: "label" })]),
    ];

    // Act
    const [read, backwards] = [files, files.toReversed()].map((each) => bothAddedUp(new Map(each)));

    // Assert
    expect(read?.killed).toMatchObject([
      { command: "slice add", latest: "/stores/trouble/c.json" },
      { command: "label" },
      { command: "poll" },
    ]);
    expect(backwards?.killed).toStrictEqual(read?.killed);
  });
});
