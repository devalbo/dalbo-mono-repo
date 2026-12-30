import { VERSION_1 } from "dalbo-store-sqlite/shared-test";
import { describe, expect, it } from "vitest";
import { cli } from "#tests/helpers/cli.ts";
import { hashIn, migrating, reviewed } from "#tests/helpers/fakeFolder/migrateRuns.ts";
import { oldRows, rebuildFake, stored } from "#tests/helpers/rebuildRuns.ts";
import { v1SliceFact, v1SliceUpdateFact } from "#tests/helpers/older/v1Facts.ts";

/** `facts migrate`'s first run (slice-003a2a, implementation 5): the review, no store changed. */

const FOLDER = "/home/me/.local/share/dalbo/0123456789ab";

describe("the first run: every store read, the review made, no store changed", () => {
  it("reads the pair, writes the four files, and prints each store's second run", async () => {
    // Arrange
    const old = await oldRows();
    const fake = rebuildFake(old);

    // Act
    const { code, words } = await migrating(fake, null);

    // Assert
    const hash = hashIn(words);
    expect(hash).toMatch(/^[0-9a-f]{12}$/u);
    expect({ code, words }).toStrictEqual({
      code: 0,
      words: [
        "dalbo: read sqlite and evolu: 3 rows of version 1, made into 4; no store was changed",
        `dalbo: the review is ${FOLDER}/dalbo-store-migrating/review.md: 0 notes nothing was read in`,
        "  read it, then rebuild each store from it, one a run:",
        `  DALBO_STORE=sqlite pnpm dalbo facts migrate --reviewed ${hash}`,
        `  DALBO_STORE=evolu pnpm dalbo facts migrate --reviewed ${hash}`,
      ].join("\n"),
    });
    const { made, moved } = fake.layout.rebuild;
    expect(made?.steps).toStrictEqual({
      madeAt: "2026-12-14T09:00:00.000Z",
      hash,
      stores: ["sqlite", "evolu"],
      rebuilt: [],
      moving: null,
    });
    expect(made?.review).toContain(`--reviewed ${hash}`);
    expect([moved, fake.layout.written, fake.layout.migrated]).toStrictEqual([[], [], []]);
  });
});

describe("the first run again, a store named", () => {
  it("reads every store whatever DALBO_STORE names, and says the review before is replaced", async () => {
    // Arrange
    const old = await oldRows();
    const fake = rebuildFake(old, "sqlite", { author: undefined });

    // Act
    await migrating(fake, null, "--author", "devalbo");
    const again = await migrating(fake, "sqlite", "--author", "devalbo");

    // Assert
    const hash = hashIn(again.words);
    expect(again.words).toBe(
      [
        "dalbo: read sqlite: 3 rows of version 1, made into 4; no store was changed",
        "  the review made at 2026-12-14T09:00:00.000Z is replaced",
        `dalbo: the review is ${FOLDER}/dalbo-store-migrating/review.md: 0 notes nothing was read in`,
        "  read it, then rebuild each store from it, one a run:",
        `  DALBO_STORE=sqlite pnpm dalbo facts migrate --reviewed ${hash} --author devalbo`,
      ].join("\n"),
    );
  });
});

describe("the first run, a note it can't read", () => {
  it("counts a note nothing was read in", async () => {
    // Arrange
    const unread = await stored(v1SliceUpdateFact({ note: "devalbo's own" }));
    const old = await oldRows();
    const fake = rebuildFake({ ...old, sliceUpdate: [unread] });

    // Act, Assert
    const done = await migrating(fake, null);
    expect(done.words).toContain(": 1 note nothing was read in");
  });
});

describe("the first run refused, nothing written", () => {
  it("refuses a pair whose stores hold different rows, MIGRATE_STORES_DIFFER", async () => {
    // Arrange
    const old = await oldRows();
    const fake = rebuildFake(old, "parity", {
      rebuild: { old: { sqlite: { ...old, slice: old.slice.slice(0, 1) }, evolu: old } },
    });

    // Act
    const { code, words } = await migrating(fake, null);

    // Assert
    expect({ code, words }).toStrictEqual({
      code: 2,
      words: `dalbo: MIGRATE_STORES_DIFFER: sqlite and evolu don't hold the same rows: 0 only in sqlite, 1 only in evolu\n  bring them level with the dalbo that wrote them, at ${String(VERSION_1.at(-1)?.name)}: pnpm dalbo facts copy`,
    });
    expect(fake.layout.rebuild.made).toBeNull();
  });

  it("refuses a row it can't make, naming it, MIGRATE_ROW_INVALID", async () => {
    // Arrange
    const other = await stored(v1SliceFact({ repo: "another-repo" }));
    const fake = rebuildFake({ slice: [other], sliceUpdate: [], sliceStarted: [] });

    // Act
    const { code, words } = await migrating(fake, null);

    // Assert
    expect(code).toBe(2);
    expect(words).toBe(
      `dalbo: MIGRATE_ROW_INVALID: ${other.id} can't be migrated: it's of another repo, another-repo, not dalbo-mono-repo\n  nothing was changed: the store can't be rebuilt while it holds the row`,
    );
    expect(fake.layout.rebuild.made).toBeNull();
  });
});

describe("the first run refused by release, or once a store is rebuilt", () => {
  it("refuses an unreleased dalbo on the shared store, DALBO_UNRELEASED", async () => {
    // Arrange
    const old = await oldRows();
    const fake = rebuildFake(old, "parity", {
      code: { landed: { is: "not-landed", why: "commit" } },
    });

    // Act, Assert
    const done = await migrating(fake, null);
    expect(done.words).toMatch(/^dalbo: DALBO_UNRELEASED: /u);
    expect(fake.layout.rebuild.made).toBeNull();
  });

  it("gives an older store's STORE_OLDER the first run alone", async () => {
    // Arrange
    const old = await oldRows();
    const fake = rebuildFake(old);

    // Act
    const { code, printed } = await cli(fake, "slices");

    // Assert
    expect(code).toBe(2);
    expect(printed.join("\n")).toMatch(
      /\n {2}make the review its rebuild is made from, then run the command at its end: pnpm dalbo facts migrate$/u,
    );
  });
});

describe("the first run, once a store is rebuilt", () => {
  it("refuses a first run once a store is rebuilt, MIGRATE_HALF_DONE", async () => {
    // Arrange
    const old = await oldRows();
    const fake = rebuildFake(old);
    const hash = await reviewed(fake);

    // Act, Assert
    const done = await migrating(fake, "sqlite", "--reviewed", hash);
    expect(done.code).toBe(0);

    // Act
    const { code, words } = await migrating(fake, null);

    // Assert
    expect({ code, words }).toStrictEqual({
      code: 2,
      words: `dalbo: MIGRATE_HALF_DONE: sqlite is rebuilt already, from the review made at 2026-12-14T09:00:00.000Z\n  finish with the other: DALBO_STORE=evolu pnpm dalbo facts migrate --reviewed ${hash}`,
    });
  });
});
