import { describe, expect, it } from "vitest";
import { readConfig } from "#src/facts/layout/configRead.ts";
import type { StoreSeen } from "#src/facts/layout/version.ts";
import type { FakeOptions } from "#tests/helpers/fakeContext.ts";
import { FAKE_REPO, NOTHING, SET_UP } from "#tests/helpers/fakeLayout.ts";
import { configOf } from "#tests/helpers/storeConfigs.ts";
import { JSONL_FS, factIdSchema } from "dalbo-facts";
import {
  BACKUP,
  behind,
  pairWith,
  seenWith,
  migrated,
  SQLITE_OLDER,
  EVOLU_OLDER,
} from "#tests/unit/commands/store/migrating/storesBehind.ts";

describe("facts migrate, one store a run (Design 2; devalbo: one store at a time)", () => {
  it("refuses the pair, unset or named, naming the run for each store", async () => {
    // Arrange
    const settings: readonly FakeOptions[] = [{}, { store: "parity" }];

    // Act, Assert
    for (const setting of settings) {
      const { fake, code, words } = await migrated(SQLITE_OLDER, setting);
      expect(code).toBe(2);
      expect(words).toBe(
        "dalbo: STORE_REQUIRED: facts migrate brings one store up a run, and this folder's config has more than one store\n  run it for each: DALBO_STORE=sqlite pnpm dalbo facts migrate, then DALBO_STORE=evolu pnpm dalbo facts migrate",
      );
      expect(fake.layout.migrated).toStrictEqual([]);
    }
  });

  it("says a current store is already current, and changes nothing", async () => {
    // Act
    const { fake, code, words } = await migrated(SET_UP, { store: "sqlite" });

    // Assert
    expect({ code, words }).toStrictEqual({ code: 0, words: "dalbo: sqlite: already current" });
    expect([fake.layout.migrated, fake.layout.written]).toStrictEqual([[], []]);
  });

  it("refuses a folder not set up, saying init, and one diverged or missing as any command is", async () => {
    // Act, Assert
    const outcome = await migrated(NOTHING, { store: "sqlite" });
    expect(outcome.words).toMatch(/^dalbo: STORE_NOT_SET_UP/u);

    // Arrange
    const missing: StoreSeen = { ...SQLITE_OLDER, sqlite: "absent" };

    // Act, Assert
    const stopped = await migrated(missing, { store: "sqlite" });
    expect(stopped.words).toMatch(/^dalbo: STORE_MISSING/u);
  });
});

describe("facts migrate on the trio, one store a run (slice-030, Design 1: item 174)", () => {
  it("refuses the trio, naming a run for each of its three stores, the JSON store's too (slice-030, Design 1)", async () => {
    // Arrange
    const trio = behind(configOf("trio", FAKE_REPO), [JSONL_FS]);
    const seen: StoreSeen = {
      config: readConfig(JSON.stringify(trio)),
      sqlite: "there",
      evolu: "there",
      [JSONL_FS]: "there",
    };

    // Act
    const { fake, code, words } = await migrated(seen, {});

    // Assert
    expect(code).toBe(2);
    expect(words).toBe(
      "dalbo: STORE_REQUIRED: facts migrate brings one store up a run, and this folder's config has more than one store\n  run it for each: DALBO_STORE=sqlite pnpm dalbo facts migrate, then DALBO_STORE=evolu pnpm dalbo facts migrate, then DALBO_STORE=jsonl-fs pnpm dalbo facts migrate",
    );
    expect(fake.layout.migrated).toStrictEqual([]);
  });
});

describe("facts migrate brings an older store up (Design 2, its 1 to 6)", () => {
  it("backs SQLite up, adds its migrations, then writes its version alone", async () => {
    // Act
    const { fake, code, words } = await migrated(SQLITE_OLDER, { store: "sqlite" });

    // Assert
    expect(code).toBe(0);
    expect(words).toBe(
      [
        `dalbo: backed up sqlite to ${BACKUP}-sqlite-2026-12-13T08-00-00Z`,
        "  it holds the store, as the store does: yours to delete once you've checked it",
        "dalbo: sqlite: current, added 20261206171733_facts",
      ].join("\n"),
    );
    expect(fake.layout.migrated).toStrictEqual(["backed up sqlite", "brought up sqlite"]);
    expect(fake.layout.written).toStrictEqual([pairWith([])]);
  });

  it("backs Evolu up, opens each author's database, and leaves SQLite's version as it was", async () => {
    // Arrange
    const both = seenWith(["sqlite", "evolu"]);

    // Act
    const { fake, words } = await migrated(both, { store: "evolu" });

    // Assert
    expect(words).toMatch(/^ {2}it holds the store's secrets, as the store does/mu);
    expect(words).toMatch(/^dalbo: evolu: current, for devalbo$/mu);
    expect(fake.layout.written).toStrictEqual([pairWith(["sqlite"])]);
    expect(fake.layout.migrated).toStrictEqual(["backed up evolu", "brought up evolu"]);
  });
});

describe("facts migrate, another dalbo at the store (Design 2)", () => {
  it("finds the store brought up by another once the lock is had: already current", async () => {
    // Act
    const { words } = await migrated(EVOLU_OLDER, {
      store: "evolu",
      underLock: (layout) => {
        layout.seen = SET_UP;
      },
    });

    // Assert
    expect(words).toBe("dalbo: evolu: already current");
  });

  it("is refused, STORE_LOCKED, with the lock held past the wait", async () => {
    // Act, Assert
    const outcome = await migrated(EVOLU_OLDER, { store: "evolu", locked: true });
    expect(outcome.words).toMatch(/^dalbo: STORE_LOCKED/u);
  });
});

describe("facts migrate says what it rewrote (slice-012c, R8)", () => {
  it("says each of an older dalbo's rows it rewrote, by its old id and new (slice-012c, R8)", async () => {
    // Arrange
    const [old, now] = [factIdSchema.parse("A".repeat(22)), factIdSchema.parse("B".repeat(22))];

    // Act
    const { words } = await migrated(SQLITE_OLDER, {
      store: "sqlite",
      rewritten: new Map([[old, now]]),
    });

    // Assert
    expect(words).toMatch(
      /^dalbo: rewrote 1 rows an older dalbo wrote, each written anew and labelled migrated:\n {2}A{22} is now B{22}$/mu,
    );
  });
});
