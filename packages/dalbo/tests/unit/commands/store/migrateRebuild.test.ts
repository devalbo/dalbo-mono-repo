import { VERSION_2 } from "dalbo-store-sqlite/shared-test";
import { describe, expect, it } from "vitest";
import { manifestFileOf } from "#src/facts/export/manifest.ts";
import { zipNameSchema, zipOf } from "#src/facts/export/zip.ts";
import { reviewHashOf } from "#src/facts/migrating/steps.ts";
import { sliceAddedFact } from "dalbo-facts/shared-test";
import { type FakeOptions, seedBoth } from "#tests/helpers/fakeContext.ts";
import {
  ANOTHERS_HASH,
  NO_HASH,
  migrating,
  reviewed,
} from "#tests/helpers/fakeFolder/migrateRuns.ts";
import { BUILDER, oldRows, rebuildFake } from "#tests/helpers/rebuildRuns.ts";

/** `facts migrate`'s second run (slice-003a2a, implementation 5): a store rebuilt from the review. */

const FOLDER = "/home/me/.local/share/dalbo/0123456789ab";
const ASIDE = "/home/me/.local/share/dalbo/backups/dalbo-mono-repo-0123456789ab";
const MADE_AT = "2026-12-14T09:00:00.000Z";

/** What SQLite's second run prints, the pair's other store named next. */
const sqliteRebuilt = (hash: Awaited<ReturnType<typeof reviewed>>) =>
  [
    `dalbo: rebuilt sqlite from the review made at ${MADE_AT}`,
    `  the old store is aside, with the config and both zips: ${ASIDE}-sqlite-${String(Date.parse(MADE_AT))}`,
    "  yours to delete once you've checked the new one",
    `dalbo: then: DALBO_STORE=evolu pnpm dalbo facts migrate --reviewed ${hash}`,
  ].join("\n");

describe("the second run: one store rebuilt, the old one aside, the config's version last", () => {
  it("rebuilds the pair a store a run, then removes the rebuild's folder", async () => {
    // Arrange
    const old = await oldRows();
    const fake = rebuildFake(old);
    const hash = await reviewed(fake);

    // Act
    const sqlite = await migrating(fake, "sqlite", "--reviewed", hash);

    // Assert
    expect({ code: sqlite.code, words: sqlite.words }).toStrictEqual({
      code: 0,
      words: sqliteRebuilt(hash),
    });

    // Arrange
    const { rebuild } = fake.layout;

    // Assert
    expect({
      moved: rebuild.moved,
      rebuilt: rebuild.made?.steps.rebuilt.map(({ store }) => store),
      written: fake.layout.written.at(-1)?.stores[0],
      imported: fake.layout.imported,
    }).toMatchObject({
      moved: ["aside sqlite", "in sqlite"],
      rebuilt: ["sqlite"],
      written: { version: VERSION_2.at(-1) },
      imported: ["begun", "made sqlite"],
    });

    // Act
    const evolu = await migrating(fake, "evolu", "--reviewed", hash);

    // Assert
    expect(evolu.words).toMatch(
      /\ndalbo: the migration is done: dalbo-store-migrating is removed$/u,
    );
    expect([rebuild.made, rebuild.removed, rebuild.moved.length]).toStrictEqual([null, 1, 4]);

    // Act, Assert
    const done = await migrating(fake, "sqlite", "--reviewed", hash);
    expect(done.words).toBe("dalbo: sqlite: already current");
  });
});

describe("the second run on the pair, no store named", () => {
  it("refuses --reviewed on the pair, naming each store's second run", async () => {
    // Arrange
    const old = await oldRows();
    const fake = rebuildFake(old);
    const hash = await reviewed(fake);

    // Act, Assert
    const done = await migrating(fake, null, "--reviewed", hash);
    expect(done.words).toBe(
      `dalbo: STORE_REQUIRED: facts migrate brings one store up a run, and this folder's config has more than one store\n  run it for each: DALBO_STORE=sqlite pnpm dalbo facts migrate --reviewed ${hash}, then DALBO_STORE=evolu pnpm dalbo facts migrate --reviewed ${hash}`,
    );
  });
});

type OnRead = NonNullable<NonNullable<FakeOptions["rebuild"]>["onRead"]>;
/** SQLite written to as it's read for the fourth time, once the new one is built. */
const changedOnceBuilt =
  (old: Awaited<ReturnType<typeof oldRows>>): OnRead =>
  (rebuild, reads) => {
    if (reads === 4) rebuild.old.sqlite = { ...old, sliceUpdate: [] };
  };

describe("the second run refused, nothing moved", () => {
  it("refuses with no review, MIGRATE_NOT_STARTED; and a hash not new.zip's, MIGRATE_NOT_REVIEWED", async () => {
    // Arrange
    const old = await oldRows();
    const fake = rebuildFake(old);

    // Act, Assert
    const done = await migrating(fake, "sqlite", "--reviewed", NO_HASH);
    expect(done.words).toBe(
      `dalbo: MIGRATE_NOT_STARTED: there's nothing reviewed to build from in ${FOLDER}\n  make the review first: pnpm dalbo facts migrate`,
    );

    // Arrange
    await reviewed(fake);

    // Act, Assert
    const refused = await migrating(fake, "sqlite", "--reviewed", ANOTHERS_HASH);
    expect(refused.words).toBe(
      `dalbo: MIGRATE_NOT_REVIEWED: 0123456789ab isn't the review in ${FOLDER}, made at ${MADE_AT}\n  read ${FOLDER}/dalbo-store-migrating/review.md, which names its own hash, then run the command at its end`,
    );
    expect([fake.layout.rebuild.moved, fake.layout.imported]).toStrictEqual([[], []]);
  });

  it("refuses a store written to since the review, MIGRATE_STORE_CHANGED, naming the other's backup once it's rebuilt", async () => {
    // Arrange
    const old = await oldRows();
    const fake = rebuildFake(old);
    const hash = await reviewed(fake);
    fake.layout.rebuild.old.sqlite = { ...old, slice: old.slice.slice(1) };

    // Act, Assert
    const done = await migrating(fake, "sqlite", "--reviewed", hash);
    expect(done.words).toBe(
      `dalbo: MIGRATE_STORE_CHANGED: sqlite was written to since the review made at ${MADE_AT}: 1 rows\n  make the review again: pnpm dalbo facts migrate`,
    );
    expect(fake.layout.imported).toStrictEqual([]);
    const evolu = await migrating(fake, "evolu", "--reviewed", hash);
    expect(evolu.code).toBe(0);
    const again = await migrating(fake, "sqlite", "--reviewed", hash);
    expect(again.words).toBe(
      `dalbo: MIGRATE_STORE_CHANGED: sqlite was written to since the review made at ${MADE_AT}: 1 rows\n  evolu is rebuilt already: put its backup back, ${ASIDE}-evolu-${String(Date.parse(MADE_AT))}, then make the review again`,
    );
  });
});

describe("the second run refused as the new store is built", () => {
  it("refuses a store written to while the new one was built, dropping the build", async () => {
    // Arrange
    const old = await oldRows();
    const fake = rebuildFake(old, "parity", {
      rebuild: { onRead: changedOnceBuilt(old) },
    });
    const hash = await reviewed(fake);

    // Act, Assert
    const done = await migrating(fake, "sqlite", "--reviewed", hash);
    expect(done.words).toMatch(
      /^dalbo: MIGRATE_STORE_CHANGED: sqlite was written to since the review made at .*: 1 rows\n/u,
    );
    expect(fake.layout.imported).toStrictEqual(["begun", "made sqlite", "dropped"]);
    expect(fake.layout.rebuild.moved).toStrictEqual([]);
  });
});

describe("the second run by an unreleased dalbo on the shared store", () => {
  it("refuses it DALBO_UNRELEASED, building nothing", async () => {
    // Arrange
    const old = await oldRows();
    const reviewing = rebuildFake(old);
    const hash = await reviewed(reviewing);
    const rows = await oldRows();
    const fake = rebuildFake(rows, "parity", {
      code: { landed: { is: "not-landed", why: "commit" } },
    });
    fake.layout.rebuild.made = reviewing.layout.rebuild.made;

    // Act, Assert
    const done = await migrating(fake, "sqlite", "--reviewed", hash);
    expect(done.words).toMatch(/^dalbo: DALBO_UNRELEASED: /u);
    expect(fake.layout.imported).toStrictEqual([]);
  });
});

/** The review's new.zip put in another's place. */
const replaceNewZip = (
  { layout: { rebuild } }: ReturnType<typeof rebuildFake>,
  newZip: Uint8Array,
) => {
  if (rebuild.made === null) throw new Error("the review is made");
  rebuild.made = { ...rebuild.made, newZip };
};

describe("the second run: the store built from new.zip refused, nothing moved", () => {
  it("refuses a store that doesn't export as new.zip, dropping it", async () => {
    // Arrange
    const old = await oldRows();
    const fake = rebuildFake(old);
    const hash = await reviewed(fake);
    seedBoth(fake.rows, sliceAddedFact({ sliceId: "slice-009" }), BUILDER);

    // Act, Assert
    const done = await migrating(fake, "sqlite", "--reviewed", hash);
    expect(done.words).toBe(
      "dalbo: MIGRATE_FAILED: the store built from new.zip doesn't export as it: sqlite's sliceAdded.csv differs\n  nothing was changed: its rows aren't as dalbo writes them",
    );
    expect(fake.layout.imported.at(-1)).toBe("dropped");
  });

  it("drops the build when a write to it fails, and says why", async () => {
    // Arrange
    const old = await oldRows();
    const fake = rebuildFake(old, "parity", { failing: "sqlite" });
    const hash = await reviewed(fake);

    // Act, Assert
    await expect(migrating(fake, "sqlite", "--reviewed", hash)).rejects.toThrow("disk full");
    expect(fake.layout.imported.at(-1)).toBe("dropped");
  });
});

describe("the second run: a new.zip that can't be read", () => {
  it("refuses a new.zip that isn't a zip, or whose rows can't be read", async () => {
    // Arrange
    const old = await oldRows();
    const fake = rebuildFake(old);
    await reviewed(fake);
    const odd = [
      {
        name: zipNameSchema.parse("sliceAdded.csv"),
        bytes: new TextEncoder().encode("x\r\n"),
        rows: 0,
      },
    ];
    const repo = { id: null, name: "dalbo-mono-repo" };

    // Act, Assert
    const manifest = await manifestFileOf(odd, repo, VERSION_2.at(-1));
    for (const newZip of [new TextEncoder().encode("not a zip"), zipOf([...odd, manifest])]) {
      replaceNewZip(fake, newZip);
      const hash = await reviewHashOf(newZip);
      const done = await migrating(fake, "sqlite", "--reviewed", hash);
      expect(done.words).toMatch(
        /^dalbo: MIGRATE_FAILED: new.zip in .*dalbo-store-migrating can't be read: .*\n {2}nothing was changed: make the review again$/u,
      );
    }
  });
});
