import { JSONL_FS } from "dalbo-facts";
import { VERSION_1 } from "dalbo-store-sqlite/shared-test";
import { describe, expect, it } from "vitest";
import { backupOf, MADE_AT } from "#tests/helpers/fakeFolder/fakeBackups.ts";
import { dataOf } from "#tests/helpers/plainError.ts";
import { listOf, SET_UP } from "#tests/helpers/storeConfigs.ts";
import {
  EVOLU_OLDER,
  JSON_OLDER,
  SQLITE_OLDER,
} from "#tests/unit/commands/store/migrating/storesBehind.ts";
import { EVOLU, FOURTH, KEPT, LAST, PAST, SQLITE } from "./leftThere.ts";
import { ran, versionsIn } from "./ranOver.ts";

/** `facts migrate` over every store of a folder, in one run (slice-062h, Design 3). */

describe("one run over every store", () => {
  it.each([
    { older: SQLITE, seen: SQLITE_OLDER },
    { older: EVOLU, seen: EVOLU_OLDER },
  ])("backs up and brings up $older, older, and then writes its version", async (at) => {
    // Act
    const done = await ran(at.seen, {});

    // Assert
    expect(done.fake.layout.migrated).toStrictEqual([
      "kept what each is brought to",
      `backed up ${at.older}`,
      `brought up ${at.older}`,
      "took away what was kept",
    ]);
    expect(versionsIn(done)).toStrictEqual([
      [
        [SQLITE, LAST],
        [EVOLU, LAST],
      ],
    ]);
    expect(dataOf(done.result).did).toMatchObject({
      is: "brought-up",
      backups: new Map([[at.older, backupOf(at.older, MADE_AT)]]),
    });
  });

  it("backs up no JSON store, whose history is git's", async () => {
    // Act
    const { fake, result } = await ran(JSON_OLDER, {});

    // Assert
    expect(fake.layout.migrated).toStrictEqual([
      "kept what each is brought to",
      `brought up ${JSONL_FS}`,
      "took away what was kept",
    ]);
    expect(dataOf(result).did).toMatchObject({ backups: new Map() });
  });
});

describe("what's done but to bring one up", () => {
  it("changes nothing where every store is current, but to take away what a finished run left", async () => {
    // Act
    const { fake, result } = await ran(SET_UP, {});

    // Assert
    expect(fake.layout.migrated).toStrictEqual(["took away what was kept"]);
    expect(fake.layout.written).toStrictEqual([]);
    expect(dataOf(result).did).toStrictEqual({ is: "current" });
  });

  it("puts the config back to an old file's own version first, where the file is behind it", async () => {
    // Arrange
    const seen = { ...SET_UP, list: listOf(VERSION_1.slice(0, 4)) };

    // Act
    const done = await ran(seen, {});

    // Assert
    expect(versionsIn(done)).toStrictEqual([
      [
        [SQLITE, FOURTH],
        [EVOLU, LAST],
      ],
      [
        [SQLITE, LAST],
        [EVOLU, LAST],
      ],
    ]);
  });
});

describe("a store that's lost", () => {
  it("is made again and filled from the others, and nothing is backed up", async () => {
    // Act
    const { fake, result } = await ran({ ...SET_UP, [SQLITE]: "absent" }, {});

    // Assert
    expect(fake.layout.filled).toStrictEqual(["begun", "done"]);
    expect(fake.layout.migrated).toStrictEqual([
      "kept what each is brought to",
      "took away what was kept",
    ]);
    expect(dataOf(result)).toMatchObject({
      plan: { lost: [{ store: SQLITE }] },
      did: { whole: new Set([{ is: "several", made: [SQLITE], copied: [], left: [] }]) },
    });
  });
});

describe("a run that goes on from one that stopped", () => {
  it("brings up what's older, and says what the stopped one kept", async () => {
    // Act
    const { fake, result } = await ran(PAST, { migrateLeft: { is: "left", kept: KEPT } });

    // Assert
    expect(fake.layout.migrated.at(0)).toBe("kept what each is brought to");
    expect(dataOf(result).left.kept).toStrictEqual(KEPT);
  });

  it("isn't current though every store is, where the stopped one was bringing them elsewhere", async () => {
    // Arrange
    const to = [{ store: SQLITE, version: FOURTH }];

    // Act
    const { result } = await ran(SET_UP, {
      migrateLeft: { is: "left", kept: { ...KEPT, to, rows: [] } },
    });

    // Assert
    expect(dataOf(result).did.is).toBe("brought-up");
  });
});
