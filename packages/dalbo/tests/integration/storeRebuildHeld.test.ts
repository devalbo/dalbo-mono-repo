import { join } from "node:path";
import { keepTimings, stopwatch } from "dalbo-vitest-preset";
import { afterAll, describe, expect, it } from "vitest";
import { AUTHORS, KINDS, ROWS, SPAWNS_MS, versionOneIn } from "#tests/helpers/older/olderStores.ts";
import { dalbo, spawnTimings } from "#tests/helpers/realDalbo.ts";
import {
  asideOf,
  migrateEach,
  ownFilesOf,
  readsExpected,
  readsOf,
  reviewedRun,
  snapshotOf,
  storesOfKind,
  zipsUnder,
} from "#tests/helpers/rebuilt.ts";

/**
 * slice-003a2a's `facts migrate` (cl-rv1's verification, V12, V14, V15; migration.md
 * 1 to 5), two runs: the first exports and classifies every store, and stops for a person to review;
 * the second, once a store, rebuilds it from that zip, the old one moved aside whole into `backups/`.
 * Through the real binary, seen from outside: what `slices` lists, as each author and through each
 * store, and what's on disk. V15, a run stopped at any moment, is held in memory, every writing call's
 * stop through the command (`tests/unit/facts/rebuild/`; slice-022a, A15: no kills on the disk).
 */

/** This file's own steps, beside every spawn's (slice-022a, Designs 1 and 4): kept after it, never asserted on. */
const timed = stopwatch();
afterAll(() => {
  keepTimings(join(import.meta.dirname, "..", ".."), import.meta.filename, [
    ...spawnTimings.kept(),
    ...timed.kept(),
  ]);
});

describe("V12, V14: a version-1 store rebuilt (migration.md 1 to 5)", () => {
  it.each(KINDS)(
    "%s: reviewed, then rebuilt a store at a time, each old store aside whole; every row read; then current",
    async (kind) => {
      const workspace = await timed.step("a version-1 store made", () => versionOneIn(kind));
      const hash = await migrateEach(workspace, kind);
      const reads = await readsOf(workspace, kind, AUTHORS);
      expect(reads).toStrictEqual(readsExpected(ROWS, kind, AUTHORS));
      await expect(zipsUnder(workspace)).resolves.not.toHaveLength(0);
      const settled = await snapshotOf(workspace);
      for (const store of storesOfKind(kind)) {
        const current = `dalbo: ${store}: already current\n`;
        const again = await dalbo(workspace, ["facts", "migrate", "--author", "devalbo"], {
          DALBO_STORE: store,
        });
        expect([again.code, again.stdout.includes(current)]).toStrictEqual([0, true]);
        const reviewed = await reviewedRun(workspace, store, hash);
        expect([reviewed.code, reviewed.stdout.includes(current)]).toStrictEqual([0, true]);
      }
      await expect(snapshotOf(workspace)).resolves.toStrictEqual(settled);
    },
    SPAWNS_MS,
  );

  it.each(["evolu", "parity"] as const)(
    "%s: each author's secret new, readable by this user alone; the old ones aside",
    async (kind) => {
      const workspace = await timed.step("a version-1 store made", () => versionOneIn(kind));
      const before = await ownFilesOf(workspace, "evolu");
      await migrateEach(workspace, kind);
      const after = await ownFilesOf(workspace, "evolu");
      const secrets = [...after].filter(([path]) => path.endsWith(".secret"));
      expect(secrets.length).toBeGreaterThan(0);
      const old = new Set(before.values());
      for (const [path, seen] of secrets) {
        expect(seen.endsWith(" 600"), path).toBe(true);
        expect(old.has(seen), path).toBe(false);
      }
      await expect(asideOf(workspace, before)).resolves.not.toBeNull();
    },
    SPAWNS_MS,
  );
});
