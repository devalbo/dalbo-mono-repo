import { describe, expect, it } from "vitest";
import type { Stop } from "../../../helpers/fakeRebuild.ts";
import { cli } from "../../../helpers/cli.ts";
import { migrating, oldRows, rebuildFake, reviewed } from "../../../helpers/rebuildRuns.ts";

/**
 * G11 (slice-003a2a, implementation 7): a second run stopped between the moves, or before the config's
 * version is written. Every command that opens the folder's stores is refused `STORE_PARTWAY`, and
 * so are `init`, `facts copy`, and `facts migrate` for the other store or with no `--reviewed`; the
 * next second run makes the moves that are left.
 */

const FOLDER = "/home/me/.local/share/dalbo/0123456789ab";

const partwayWords = (hash: string) =>
  `dalbo: STORE_PARTWAY: the migration of sqlite in ${FOLDER} stopped partway; nothing is lost\n  finish it: DALBO_STORE=sqlite pnpm dalbo facts migrate --reviewed ${hash}`;

/** A second run of sqlite, stopped at `stop`: the fake, and the hash reviewed. */
const stoppedAt = async (stop: Stop) => {
  const fake = rebuildFake(await oldRows(), "parity", { rebuild: { stop } });
  const hash = await reviewed(fake);
  await expect(migrating(fake, "sqlite", "--reviewed", hash)).rejects.toThrow("the power went");
  return { fake, hash };
};

describe("G11: a second run stopped partway, then finished", () => {
  it.each<[Stop, readonly string[]]>([
    ["aside", []],
    ["in", ["aside sqlite"]],
    ["config", ["aside sqlite", "in sqlite"]],
  ])(
    "stopped at %s: every command refused STORE_PARTWAY, then the next run finishes",
    async (stop, moved) => {
      const { fake, hash } = await stoppedAt(stop);
      expect(fake.layout.rebuild.moved).toEqual(moved);
      expect(fake.layout.rebuild.made?.steps.moving?.store).toBe("sqlite");
      for (const words of [["slices"], ["init"], ["facts", "copy"]]) {
        const done = await cli(fake, ...words);
        expect([done.code, done.printed.join("\n")]).toEqual([2, partwayWords(hash)]);
      }
      for (const [store, more] of [
        [null, []],
        ["sqlite", []],
        ["evolu", ["--reviewed", hash]],
      ] as const) {
        expect((await migrating(fake, store, ...more)).words).toBe(partwayWords(hash));
      }
      const finished = await migrating(fake, "sqlite", "--reviewed", hash);
      expect(finished.words).toMatch(/^dalbo: rebuilt sqlite from the review made at /u);
      expect(fake.layout.rebuild.moved).toEqual(["aside sqlite", "in sqlite"]);
      expect(fake.layout.rebuild.made?.steps).toMatchObject({ moving: null });
      expect((await cli(fake, "slices")).printed.join("\n")).toMatch(/STORE_OLDER/u);
    },
  );

  it("refuses the finishing run a hash not the review's, as any second run", async () => {
    const { fake } = await stoppedAt("in");
    expect((await migrating(fake, "sqlite", "--reviewed", "0123456789ab")).words).toMatch(
      /^dalbo: MIGRATE_NOT_REVIEWED: /u,
    );
  });
});
