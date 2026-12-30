import type { OldRow } from "dalbo-facts";
import { rawRowOf } from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";
import { ALBO1, OLD_MESSAGES, oldIdOf, REWRITER } from "#tests/helpers/older/oldMessages.ts";
import { dataOf } from "#tests/helpers/plainError.ts";
import { SET_UP } from "#tests/helpers/storeConfigs.ts";
import { seenWith, WHERE } from "#tests/unit/commands/store/migrating/storesBehind.ts";
import { EVOLU, FOURTH, KEPT, LAST, PAST, SQLITE, withRows } from "./leftThere.ts";
import { ran, versionsIn } from "./ranOver.ts";

/** What a run of `facts migrate` over every store leaves at each point for the next, and when there's one to do (slice-062h, Design 3). */

/** A row whose form hasn't changed, so it's written as it is. */
const SLICE: OldRow = {
  type: "sliceAdded",
  id: oldIdOf("S"),
  author: ALBO1,
  fields: rawRowOf("sliceAdded", { sliceId: "slice-014" }),
};
const aSlice = withRows(() => Promise.resolve([SLICE]));
const nothing = withRows(() => Promise.resolve([]));

describe("what a run leaves for the next", () => {
  it("is each store's version once it's brought up, and none before", async () => {
    // Act
    const done = await ran(seenWith([SQLITE, EVOLU]), {});

    // Assert
    expect(versionsIn(done)).toStrictEqual([
      [
        [SQLITE, LAST],
        [EVOLU, FOURTH],
      ],
      [
        [SQLITE, LAST],
        [EVOLU, LAST],
      ],
    ]);
  });

  it("is no file of an older dalbo's, whose rows it has taken up", async () => {
    // Act
    const { fake } = await ran(PAST, {
      rewriteLeft: { is: "left", kept: { ...REWRITER, rows: OLD_MESSAGES } },
    });

    // Assert
    expect(fake.layout.migrated).toContain("took away what a stopped run kept of sqlite");
  });
});

describe("when there's a run to do", () => {
  it("is where every store is current, and one lacks a row that another has", async () => {
    // Act
    const { result } = await ran(SET_UP, {
      toMigrate: (asked) => [
        ...aSlice({ ...asked, holds: [SQLITE] }),
        ...nothing({ ...asked, holds: [EVOLU] }),
      ],
    });

    // Assert
    expect(dataOf(result).did.is).toBe("brought-up");
  });
});

describe("what's kept before any store is changed", () => {
  it("is each row, where every store is brought to, and what's lost, by the run that stopped too", async () => {
    // Arrange
    const kept = { ...KEPT, lost: [SQLITE] };

    // Act
    const { fake } = await ran(
      { ...PAST, evolu: "absent" },
      { migrateLeft: { is: "left", kept }, migrateFails: "writeConfig" },
    );
    const left = await fake.ctx.facts.migrateFile.left(WHERE.folder);

    // Assert
    expect(left).toMatchObject({
      is: "left",
      kept: { runner: KEPT.runner, to: KEPT.to, lost: [SQLITE, EVOLU], rows: KEPT.rows },
    });
  });
});
