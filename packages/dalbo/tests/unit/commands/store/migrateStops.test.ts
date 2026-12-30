import { describe, expect, it } from "vitest";
import type { Stop } from "#tests/helpers/fakeFolder/fakeRebuild.ts";
import { cli } from "#tests/helpers/cli.ts";
import {
  ANOTHERS_HASH,
  type MigrateWord,
  migrating,
  reviewed,
} from "#tests/helpers/fakeFolder/migrateRuns.ts";
import { oldRows, rebuildFake } from "#tests/helpers/rebuildRuns.ts";

/**
 * G11 (slice-003a2a, implementation 7): a second run stopped between the moves, or before the config's
 * version is written. Every command that opens the folder's stores is refused `STORE_PARTWAY`, and
 * so are `init`, `facts copy`, and `facts migrate` for the other store or with no `--reviewed`; the
 * next second run makes the moves that are left.
 */

const FOLDER = "/home/me/.local/share/dalbo/0123456789ab";

type Hash = Awaited<ReturnType<typeof reviewed>>;

const partwayWords = (hash: Hash) =>
  `dalbo: STORE_PARTWAY: the migration of sqlite in ${FOLDER} stopped partway; nothing is lost\n  finish it: DALBO_STORE=sqlite pnpm dalbo facts migrate --reviewed ${hash}`;

/** Runs that don't finish it: for the store with no review, and for the other with its hash. */
const unfinishing = (
  hash: Hash,
): readonly (readonly ["sqlite" | "evolu" | null, readonly MigrateWord[]])[] => [
  [null, []],
  ["sqlite", []],
  ["evolu", ["--reviewed", hash]],
];

/** A second run of sqlite, stopped at `stop`: the fake, and the hash reviewed. */
const stoppedAt = async (stop: Stop) => {
  const old = await oldRows();
  const fake = rebuildFake(old, "parity", { rebuild: { stop } });
  const hash = await reviewed(fake);
  await expect(migrating(fake, "sqlite", "--reviewed", hash)).rejects.toThrow("the power went");
  return { fake, hash };
};

describe("G11: a second run stopped partway, then finished", () => {
  it.each<[Stop, readonly ("aside sqlite" | "in sqlite")[]]>([
    ["aside", []],
    ["in", ["aside sqlite"]],
    ["config", ["aside sqlite", "in sqlite"]],
  ])(
    "stopped at %s: every command refused STORE_PARTWAY, then the next run finishes",
    async (stop, moved) => {
      // Arrange
      const { fake, hash } = await stoppedAt(stop);
      const { rebuild } = fake.layout;

      // Assert
      expect([rebuild.moved, rebuild.made?.steps.moving?.store]).toStrictEqual([moved, "sqlite"]);

      // Act, Assert
      for (const words of [["slices"], ["init"], ["facts", "copy"]]) {
        const done = await cli(fake, ...words);
        expect([done.code, done.printed.join("\n")]).toStrictEqual([2, partwayWords(hash)]);
      }
      for (const [store, more] of unfinishing(hash)) {
        const refused = await migrating(fake, store, ...more);
        expect(refused.words).toBe(partwayWords(hash));
      }

      // Act
      const finished = await migrating(fake, "sqlite", "--reviewed", hash);

      // Assert
      expect(finished.words).toMatch(/^dalbo: rebuilt sqlite from the review made at /u);
      expect([rebuild.moved, rebuild.made?.steps.moving]).toStrictEqual([
        ["aside sqlite", "in sqlite"],
        null,
      ]);

      // Act
      const after = await cli(fake, "slices");

      // Assert
      expect(after.printed.join("\n")).toMatch(/STORE_OLDER/u);
    },
  );
});

describe("G11: a finishing run refused", () => {
  it("refuses the finishing run a hash not the review's, as any second run", async () => {
    // Arrange
    const { fake } = await stoppedAt("in");

    // Act, Assert
    const done = await migrating(fake, "sqlite", "--reviewed", ANOTHERS_HASH);
    expect(done.words).toMatch(/^dalbo: MIGRATE_NOT_REVIEWED: /u);
  });
});
