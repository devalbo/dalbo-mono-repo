import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, onTestFinished } from "vitest";
import { migrating, reviewed } from "#tests/helpers/fakeFolder/migrateRuns.ts";
import { oldRows, rebuildFake } from "#tests/helpers/rebuildRuns.ts";
import { callNumberSchema } from "./stoppingProvider.ts";
import { onTree, type Tree, treeOf } from "./onTheTree.ts";

/**
 * slice-022a, Design 2 in memory, through the command: `facts migrate`'s second runs with the real
 * `rebuild.ts`, `writeConfig` and `importing` on a `node:vfs` tree, stopped at each writing call,
 * then run again. At every stop the folder never holds old and new mixed, and the old store is never
 * lost; the run after finishes it, and the one after that finds it current.
 */

type Store = "sqlite" | "evolu";
const STORES: readonly Store[] = ["sqlite", "evolu"];

const FILES = {
  sqlite: ["dalbo-db.sqlite", "dalbo-db.sqlite-wal"],
  evolu: [join("dalbo-db-evolu", "authors", "devalbo.secret")],
};

/** The tree, reviewed, and each store before `store` already rebuilt. */
const fresh = async (store: Store) => {
  const tree = treeOf();
  onTestFinished(() => {
    tree.mount.unmount();
  });
  const old = await oldRows();
  const fake = onTree(rebuildFake(old), tree);
  const hash = await reviewed(fake);
  if (store === "evolu") {
    const sqlite = await migrating(fake, "sqlite", "--reviewed", hash);
    expect(sqlite.code).toBe(0);
  }
  return { tree, fake, hash, run: () => migrating(fake, store, "--reviewed", hash) };
};

const marksIn = (at: Parameters<typeof join>[0], store: Store) =>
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

/** Each writing call `store`'s second run makes, unstopped, by its number. */
const callsOf = async (store: Store) => {
  const { tree, run } = await fresh(store);
  tree.provider.stopAt(null);
  const ran = await run();
  expect(ran.code).toBe(0);
  return tree.provider.writes.map((_call, at) => callNumberSchema.parse(at + 1));
};

const DONE: Record<Store, RegExp> = {
  sqlite: /^dalbo: rebuilt sqlite from the review/u,
  evolu: /\ndalbo: the migration is done: dalbo-store-migrating is removed$/u,
};

describe.each(STORES)("slice-022a, Design 2: %s's second run on the tree", (store) => {
  it("rebuilds it unstopped: the new in its place, the old aside, current after", async () => {
    // Arrange
    const { tree, run } = await fresh(store);

    // Act, Assert
    const ran = await run();
    expect(ran.words).toMatch(DONE[store]);
    expect(placesOf(tree, store)).toMatchObject({ folder: FILES[store].map(() => "new") });
    const again = await run();
    expect(again.words).toBe(`dalbo: ${store}: already current`);
  });

  it("stopped at each writing call, holds a store whole, and the next run finishes it", async () => {
    // Arrange
    const calls = await callsOf(store);

    // Act, Assert
    expect(calls.length).toBeGreaterThan(10);
    for (const stop of calls) {
      const { tree, run } = await fresh(store);
      tree.provider.stopAt(stop);
      await expect(run(), `stop ${String(stop)}`).rejects.toThrow(
        `stopped at writing call ${String(stop)}`,
      );
      heldWhole(placesOf(tree, store), store);
      const ran = await run();
      expect(ran.code, `stop ${String(stop)}, run again`).toBe(0);
      expect(placesOf(tree, store), `stop ${String(stop)}, done`).toMatchObject({
        folder: FILES[store].map(() => "new"),
        aside: FILES[store].map(() => "old"),
      });
      const again = await run();
      expect(again.words, `stop ${String(stop)}, current`).toBe(`dalbo: ${store}: already current`);
    }
  });
});
