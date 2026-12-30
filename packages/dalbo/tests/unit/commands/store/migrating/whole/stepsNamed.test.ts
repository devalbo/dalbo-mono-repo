import { describe, expect, it } from "vitest";
import { wholeRun } from "#src/commands/store/migrating/whole/wholeRun.ts";
import { backupOf, MADE_AT } from "#tests/helpers/fakeFolder/fakeBackups.ts";
import { OLD_MESSAGES } from "#tests/helpers/older/oldMessages.ts";
import { errorOf, plainError } from "#tests/helpers/plainError.ts";
import { type FolderSeen, SET_UP } from "#tests/helpers/storeConfigs.ts";
import {
  EVOLU_OLDER,
  JSON_OLDER,
  seenWith,
} from "#tests/unit/commands/store/migrating/storesBehind.ts";
import { EVOLU, SQLITE, withRows } from "./leftThere.ts";
import { refusedBy } from "./ranOver.ts";
import { underOf } from "./underOf.ts";

/** Which step a run of `facts migrate` over every store failed on, and what's there from before it (slice-062h, Design 3). */

type Named = "filling what was lost" | "the notes of writes that were stopped";
const fails = () => Promise.reject(new Error("out of memory"));

describe("which step failed", () => {
  it("names each backup there is", async () => {
    // Act
    const { said } = await refusedBy(seenWith([SQLITE, EVOLU]), { migrateFails: EVOLU });

    // Assert
    expect(said.message).toBe(
      `evolu, for cl-albo1: database is locked\nnothing was lost: run it again; as it was before: ${backupOf(SQLITE, MADE_AT)} and ${backupOf(EVOLU, MADE_AT)}`,
    );
  });

  it("says what was being worked out, where it's in none of them", async () => {
    // Arrange
    const rows = withRows(() => Promise.resolve(OLD_MESSAGES));

    // Act
    const { said } = await refusedBy(EVOLU_OLDER, {
      toMigrate: (asked) =>
        rows(asked).map((each) => ({ ...each, keeping: { ...each.keeping, cantTake: fails } })),
    });

    // Assert
    expect(said.message).toBe(
      "working out what each store is to hold: out of memory\nnothing was changed: run it again",
    );
  });

  it.each<{ readonly step: Named; readonly seen: FolderSeen }>([
    { step: "filling what was lost", seen: { ...SET_UP, [SQLITE]: "absent" } },
    { step: "the notes of writes that were stopped", seen: JSON_OLDER },
  ])("says it was $step", async ({ step, seen }) => {
    // Act
    const { result } = await underOf(seen, {}, (under) => {
      const { facts } = under.ctx;
      const wholeOf: typeof facts.wholeOf = (asked) => ({
        ...facts.wholeOf(asked),
        madeWhole: fails,
      });
      return wholeRun({ ...under, ctx: { ...under.ctx, facts: { ...facts, wholeOf } } }, null);
    });

    // Assert
    expect(plainError(errorOf(result)).message).toBe(
      `${step}: out of memory\nnothing was lost: run it again, and it goes on from there`,
    );
  });
});

describe("an older dalbo's row that nobody signed", () => {
  it("is refused in its own words, and never told to be run again", async () => {
    // Arrange
    const nobodys = OLD_MESSAGES.map((row) => ({ ...row, author: null }));

    // Act
    const { layout, said } = await refusedBy(EVOLU_OLDER, {
      toMigrate: withRows(() => Promise.resolve(nobodys)),
    });

    // Assert
    expect(said.code).toBe("MIGRATE_FAILED");
    expect(said.message).toMatch(
      /^slikWritten .* is as an older dalbo wrote it, and it has no author, so it can't be written anew as anyone's\nnothing was changed, and dalbo has no way on for this yet$/u,
    );
    expect(layout.migrated).toStrictEqual([]);
  });
});
