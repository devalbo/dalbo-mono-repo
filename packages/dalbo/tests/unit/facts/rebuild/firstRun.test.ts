import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, onTestFinished } from "vitest";
import { hashIn, migrating } from "#tests/helpers/fakeFolder/migrateRuns.ts";
import { oldRows, rebuildFake } from "#tests/helpers/rebuildRuns.ts";
import { callNumberSchema } from "./stoppingProvider.ts";
import { onTree, type Tree, treeOf } from "./onTheTree.ts";

/**
 * slice-022a, Design 2 in memory, through the command: `facts migrate`'s first run, the review's four
 * files written into `dalbo-store-migrating/`, stopped at each writing call on a `node:vfs` tree. A
 * stop leaves the stores as they were; the first run again writes the review whole, and the second
 * runs it names finish the migration.
 */

const fresh = async () => {
  const tree = treeOf();
  onTestFinished(() => {
    tree.mount.unmount();
  });
  const old = await oldRows();
  const fake = onTree(rebuildFake(old), tree);
  return { tree, fake, first: () => migrating(fake, null) };
};

const sqliteMark = ({ folder }: Tree) => readFileSync(join(folder, "dalbo-db.sqlite"), "utf8");

const BOTH: readonly ("sqlite" | "evolu")[] = ["sqlite", "evolu"];

describe("slice-022a, Design 2: facts migrate's first run on the tree", () => {
  it("stopped at each writing call, leaves the stores, and runs whole again", async () => {
    // Arrange
    const counted = await fresh();
    counted.tree.provider.stopAt(null);

    // Act, Assert
    const ran = await counted.first();
    expect(ran.code).toBe(0);
    const stops = counted.tree.provider.writes.map((_call, at) => callNumberSchema.parse(at + 1));
    expect(counted.tree.provider.writes.filter((call) => call.startsWith("open"))).toHaveLength(4);
    for (const stop of stops) {
      const { tree, fake, first } = await fresh();
      tree.provider.stopAt(stop);
      await expect(first(), `stop ${String(stop)}`).rejects.toThrow(
        `stopped at writing call ${String(stop)}`,
      );
      expect(sqliteMark(tree), `stop ${String(stop)}`).toBe("old");
      const again = await first();
      expect(again.code, `stop ${String(stop)}, again: ${again.words}`).toBe(0);
      for (const store of BOTH) {
        const done = await migrating(fake, store, "--reviewed", hashIn(again.words));
        expect(done.code, `stop ${String(stop)}, ${store}: ${done.words}`).toBe(0);
      }
      expect(sqliteMark(tree), `stop ${String(stop)}, done`).toBe("new");
    }
  });
});
