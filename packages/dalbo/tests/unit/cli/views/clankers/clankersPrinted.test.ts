import { timestampSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { clankerRowSchema } from "#src/pages/views/clankers/clankers.contract.ts";
import { clankersPrinted } from "#src/pages/views/clankers/clankersPrinted.ts";

/** slice-046c: `view clankers` in words. */

const NOW = timestampSchema.parse("2026-12-24T14:00:00.000Z");
const row = {
  agent: "cl-rv1",
  polledAt: "2026-12-24T13:47:01.000Z",
  unread: 2,
  didAt: "2026-12-24T14:00:09.000Z",
  lastAbout: null,
};
const rows = z.array(clankerRowSchema);

describe("view clankers, in words", () => {
  it("is a line each: how long ago, unread, and what the last message was about", () => {
    // Arrange
    const given = rows.parse([
      row,
      { ...row, agent: "cl-albo1", polledAt: null, didAt: null, unread: 10 },
      {
        ...row,
        polledAt: "2026-12-24T13:00:00.000Z",
        didAt: "2026-12-24T10:55:00.000Z",
        lastAbout: { slice: "slice-040a", state: "building" },
      },
      {
        ...row,
        polledAt: "2026-12-23T14:00:00.000Z",
        didAt: "2026-12-22T14:00:00.000Z",
        lastAbout: { slice: "slice-005", state: null },
      },
      { ...row, polledAt: "2026-12-23T14:01:00.000Z", didAt: "2026-12-22T14:00:01.000Z" },
    ]);

    // Act
    const said = clankersPrinted(given, NOW);

    // Assert
    expect(said).toBe(`CLANKER   LAST POLLED  UNREAD  LAST DID SOMETHING  LAST WROTE ABOUT
cl-rv1    12 min       2       0 min               -
cl-albo1  never        10      -                   -
cl-rv1    1 h 0 min    2       3 h 5 min           slice-040a, building
cl-rv1    1 day        2       2 days              slice-005
cl-rv1    23 h 59 min  2       1 day               -`);
  });

  it("says so with none to show", () => {
    // Arrange
    const none = rows.parse([]);

    // Act
    const said = clankersPrinted(none, NOW);

    // Assert
    expect(said).toBe("no agents yet");
  });
});
