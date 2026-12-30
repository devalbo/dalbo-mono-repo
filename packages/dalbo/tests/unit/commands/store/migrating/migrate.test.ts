import { describe, expect, it } from "vitest";
import type { FakeOptions } from "#tests/helpers/fakeContext.ts";
import { NOTHING, SET_UP } from "#tests/helpers/storeConfigs.ts";
import {
  BACKUP,
  EVOLU_OLDER,
  migrated,
  pairWith,
  seenWith,
  SQLITE_OLDER,
} from "#tests/unit/commands/store/migrating/storesBehind.ts";

/** `facts migrate`, what it prints and does, every store in one run (slice-062h, Designs 3, 5 and 9). */

const AT = "2026-12-13T08-00-00Z";
const [KEPT, DONE] = ["kept what each is brought to", "took away what was kept"];
const SQLITE_UP = [
  `dalbo: backed up sqlite to ${BACKUP}-sqlite-${AT}`,
  "  it holds the store, as the store does: yours to delete once you've checked it",
  "dalbo: sqlite: current, added 20261206171733_facts",
];
const EVOLU_UP = [
  `dalbo: backed up evolu to ${BACKUP}-evolu-${AT}`,
  "  it holds the store's secrets, as the store does: yours to delete once you've checked it",
  "dalbo: evolu: current, for no author yet",
];
const both = seenWith(["sqlite", "evolu"]);

describe("facts migrate, every store in one run", () => {
  it.each<{ readonly how: "unset" | "naming the pair"; readonly set: FakeOptions }>([
    { how: "unset", set: {} },
    { how: "naming the pair", set: { store: "parity" } },
  ])("brings both up, DALBO_STORE $how, and says each in turn", async ({ set }) => {
    // Act
    const { fake, code, words } = await migrated(both, set);

    // Assert
    expect({ code, words }).toStrictEqual({
      code: 0,
      words: [...SQLITE_UP, ...EVOLU_UP].join("\n"),
    });
    expect(fake.layout.migrated).toStrictEqual([
      KEPT,
      "backed up sqlite",
      "brought up sqlite",
      "backed up evolu",
      "brought up evolu",
      DONE,
    ]);
    expect(fake.layout.written).toStrictEqual([pairWith(["evolu"]), pairWith([])]);
  });
});

describe("facts migrate, with none that's older", () => {
  it("says each is already current where they are, and writes nothing", async () => {
    // Act
    const { fake, code, words } = await migrated(SET_UP, {});

    // Assert
    expect({ code, words }).toStrictEqual({
      code: 0,
      words: "dalbo: sqlite: already current\ndalbo: evolu: already current",
    });
    expect(fake.layout.written).toStrictEqual([]);
  });

  it("refuses a folder not set up, saying init", async () => {
    // Act
    const { words } = await migrated(NOTHING, {});

    // Assert
    expect(words).toMatch(/^dalbo: STORE_NOT_SET_UP/u);
  });

  it("makes a lost store again, and says what it was filled from", async () => {
    // Act
    const { code, words } = await migrated({ ...SET_UP, sqlite: "absent" }, {});

    // Assert
    expect({ code, words }).toStrictEqual({
      code: 0,
      words:
        "dalbo: sqlite's file was gone: it's made again, and filled from evolu\ndalbo: evolu: already current",
    });
  });
});

describe("facts migrate, the one store that DALBO_STORE names (slice-062h, Design 5)", () => {
  it("is brought up alone where another is still to be, and what's kept stays", async () => {
    // Act
    const { fake, words } = await migrated(both, { store: "sqlite" });

    // Assert
    expect(words).toBe(SQLITE_UP.join("\n"));
    expect(fake.layout.migrated).toStrictEqual([KEPT, "backed up sqlite", "brought up sqlite"]);
    expect(fake.layout.written).toStrictEqual([pairWith(["evolu"])]);
  });

  it("is already current, and nothing is changed, where another is still to be brought up", async () => {
    // Act
    const { fake, words } = await migrated(EVOLU_OLDER, { store: "sqlite" });

    // Assert
    expect(words).toBe("dalbo: sqlite: already current");
    expect([fake.layout.migrated, fake.layout.written]).toStrictEqual([[], []]);
  });

  it("is the last to be, so every store is made whole with it, and it says so", async () => {
    // Act
    const { fake, words } = await migrated(EVOLU_OLDER, { store: "evolu" });

    // Assert
    expect(words).toBe(
      [
        "dalbo: evolu is the last to be brought up, so every store is made whole with it",
        "dalbo: sqlite: already current",
        ...EVOLU_UP,
      ].join("\n"),
    );
    expect(fake.layout.migrated.at(-1)).toBe(DONE);
  });
});

describe("facts migrate, the one that DALBO_STORE names lost", () => {
  it("is refused where another is still to be brought up: it's filled from them", async () => {
    // Act
    const { fake, code, words } = await migrated(
      { ...EVOLU_OLDER, sqlite: "absent" },
      { store: "sqlite" },
    );

    // Assert
    expect({ code, words }).toStrictEqual({
      code: 2,
      words:
        "dalbo: STORE_MISSING: sqlite is gone, and it's filled from the others once they're brought up\n  run it with DALBO_STORE unset",
    });
    expect(fake.layout.migrated).toStrictEqual([]);
  });
});

describe("facts migrate, another dalbo at the store (slice-003a2c, Design 2)", () => {
  it("finds the stores brought up by another once the lock is had: already current", async () => {
    // Act
    const { words } = await migrated(SQLITE_OLDER, {
      underLock: (layout) => {
        layout.seen = SET_UP;
      },
    });

    // Assert
    expect(words).toBe("dalbo: sqlite: already current\ndalbo: evolu: already current");
  });

  it("is refused, STORE_LOCKED, with the lock held past the wait", async () => {
    // Act
    const { words } = await migrated(SQLITE_OLDER, { locked: true });

    // Assert
    expect(words).toMatch(/^dalbo: STORE_LOCKED/u);
  });
});
