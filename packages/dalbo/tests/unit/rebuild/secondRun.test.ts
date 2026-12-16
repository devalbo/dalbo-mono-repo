import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { migrating, oldRows, rebuildFake, reviewed } from "../../helpers/rebuildRuns.ts";
import { onTree, type Tree, treeOf } from "./onTheTree.ts";

/**
 * slice-022a, Design 2 in memory, through the command: `facts migrate`'s second runs with the real
 * `rebuild.ts`, `writeConfig` and `importing` on a `node:vfs` tree, stopped at each writing call,
 * then run again. At every stop the folder never holds old and new mixed, and the old store is never
 * lost; the run after finishes it, and the one after that finds it current.
 */

const trees: Tree[] = [];

afterEach(() => {
  for (const tree of trees.splice(0)) tree.mount.unmount();
});

type Store = "sqlite" | "evolu";

const FILES: Record<Store, readonly string[]> = {
  sqlite: ["dalbo-db.sqlite", "dalbo-db.sqlite-wal"],
  evolu: [join("dalbo-db-evolu", "authors", "devalbo.secret")],
};

/** The tree, reviewed, and each store before `store` already rebuilt. */
const fresh = async (store: Store) => {
  const tree = treeOf();
  trees.push(tree);
  const fake = onTree(rebuildFake(await oldRows()), tree);
  const hash = await reviewed(fake);
  if (store === "evolu") expect((await migrating(fake, "sqlite", "--reviewed", hash)).code).toBe(0);
  return { tree, fake, hash, run: () => migrating(fake, store, "--reviewed", hash) };
};

const marksIn = (at: string, store: Store): readonly (string | null)[] =>
  FILES[store].map((name) =>
    existsSync(join(at, name)) ? readFileSync(join(at, name), "utf8") : null,
  );

/** Where the store's files are: in the folder, aside in the backups, or still being imported. */
const placesOf = ({ folder }: Tree, store: Store) => {
  const backups = join(folder, "..", "backups");
  const asides = existsSync(backups)
    ? readdirSync(backups).filter((name) => name.endsWith(`-${store}-2026-12-14T09-00-00Z`))
    : [];
  return {
    folder: marksIn(folder, store),
    aside: asides.length === 0 ? [] : marksIn(join(backups, asides[0] ?? ""), store),
    importing: marksIn(join(folder, "dalbo-store-importing"), store),
  };
};

/**
 * Never old and new in the folder at once, and the old store never lost: each file old somewhere. The
 * new one may be lost to a stop before it's in place; the next run builds it again from `new.zip`.
 */
const heldWhole = (places: ReturnType<typeof placesOf>, store: Store): void => {
  const inFolder = new Set(places.folder.filter((mark) => mark !== null));
  expect(inFolder.size, `folder ${JSON.stringify(places)}`).toBeLessThanOrEqual(1);
  FILES[store].forEach((_name, at) => {
    const seen = [places.folder[at], places.aside[at], places.importing[at]];
    expect(seen, `file ${String(at)} ${JSON.stringify(places)}`).toContain("old");
  });
};

/** How many writing calls `store`'s second run makes, unstopped. */
const callsOf = async (store: Store): Promise<number> => {
  const { tree, run } = await fresh(store);
  tree.provider.stopAt(null);
  expect((await run()).code).toBe(0);
  return tree.provider.writes.length;
};

/**
 * Finding F1 (cl-rv1 msg 173), held as it is until it's fixed, so the fix shows here: evolu's run
 * stopped in the removal of `dalbo-store-migrating/` once `old.zip` is gone and while `steps.json`,
 * its `moving` still set, is left. Its zips can't be read, so `--reviewed` is refused
 * `MIGRATE_NOT_STARTED`, sending to the first run, which is refused `STORE_PARTWAY`, sending back to
 * `--reviewed`: a loop, with every store already new and in place. Calls 14 to 16 of 17, the
 * removal's unlinks of `new.zip`, `review.md` and `steps.json` in the order the tree lists them.
 */
const DEAD_END: readonly number[] = [14, 15, 16];

const deadEnd = async (
  reviewedRun: () => Promise<{ readonly words: string }>,
  firstRun: () => Promise<{ readonly words: string }>,
): Promise<void> => {
  expect((await reviewedRun()).words).toMatch(/^dalbo: MIGRATE_NOT_STARTED: /u);
  expect((await firstRun()).words).toMatch(
    /^dalbo: STORE_PARTWAY: .*\n {2}finish it: .*--reviewed /u,
  );
};

const DONE: Record<Store, RegExp> = {
  sqlite: /^dalbo: rebuilt sqlite from the review/u,
  evolu: /\ndalbo: the migration is done: dalbo-store-migrating is removed$/u,
};

describe.each(["sqlite", "evolu"] as const)(
  "slice-022a, Design 2: %s's second run on the tree",
  (store) => {
    it("rebuilds it unstopped: the new in its place, the old aside, current after", async () => {
      const { tree, run } = await fresh(store);
      expect((await run()).words).toMatch(DONE[store]);
      expect(placesOf(tree, store)).toMatchObject({ folder: FILES[store].map(() => "new") });
      expect((await run()).words).toBe(`dalbo: ${store}: already current`);
    });

    it("stopped at each writing call, holds a store whole, and the next run finishes it", async () => {
      const calls = await callsOf(store);
      expect(calls).toBeGreaterThan(10);
      for (let stop = 1; stop <= calls; stop += 1) {
        const { tree, fake, run } = await fresh(store);
        tree.provider.stopAt(stop);
        await expect(run(), `stop ${String(stop)}`).rejects.toThrow(
          `stopped at writing call ${String(stop)}`,
        );
        if (store === "sqlite" || stop < calls) heldWhole(placesOf(tree, store), store);
        if (store === "evolu" && DEAD_END.includes(stop)) {
          await deadEnd(run, () => migrating(fake, store));
          continue;
        }
        expect((await run()).code, `stop ${String(stop)}, run again`).toBe(0);
        expect(placesOf(tree, store), `stop ${String(stop)}, done`).toMatchObject({
          folder: FILES[store].map(() => "new"),
          aside: FILES[store].map(() => "old"),
        });
        expect((await run()).words, `stop ${String(stop)}, current`).toBe(
          `dalbo: ${store}: already current`,
        );
      }
    });
  },
);
