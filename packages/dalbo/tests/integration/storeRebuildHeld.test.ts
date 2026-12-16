import { spawn } from "node:child_process";
import { join } from "node:path";
import { keepTimings, stopwatch } from "dalbo-vitest-preset";
import { afterAll, describe, expect, it } from "vitest";
import type { FilePath } from "../../src/adapters/ports.ts";
import {
  AUTHORS,
  KINDS,
  rightOrRefused,
  ROWS,
  SPAWNS_MS,
  versionOneIn,
} from "../helpers/olderStores.ts";
import { dalbo, spawnTimings, storeOf } from "../helpers/realDalbo.ts";
import {
  type OneStore,
  asItStands,
  asideOf,
  changedSince,
  lostFrom,
  migrateEach,
  ownFilesOf,
  readsExpected,
  readsOf,
  rebuild,
  reviewedArgs,
  reviewedRun,
  reviewHash,
  snapshotOf,
  storeFilesOf,
  storesOfKind,
  zipsUnder,
} from "../helpers/rebuilt.ts";

/**
 * slice-003a2a's `facts migrate` (cl-rv1's verification, V12, V14, V15; migration.md
 * 1 to 5), two runs: the first exports and classifies every store, and stops for a person to review;
 * the second, once a store, rebuilds it from that zip, the old one moved aside whole into `backups/`.
 * Through the real binary, seen from outside: what `slices` lists, as each author and through each
 * store, and what's on disk.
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
      expect(await readsOf(workspace, kind, AUTHORS)).toEqual(readsExpected(ROWS, kind, AUTHORS));
      expect(await zipsUnder(workspace)).not.toHaveLength(0);
      const settled = await snapshotOf(workspace);
      for (const store of storesOfKind(kind)) {
        const current = `dalbo: ${store}: already current\n`;
        const again = await dalbo(workspace, ["facts", "migrate", "--author", "devalbo"], {
          DALBO_STORE: store,
        });
        expect([again.code, again.stdout.includes(current)]).toEqual([0, true]);
        const reviewed = await reviewedRun(workspace, store, hash);
        expect([reviewed.code, reviewed.stdout.includes(current)]).toEqual([0, true]);
      }
      expect(await snapshotOf(workspace)).toEqual(settled);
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
      expect(await asideOf(workspace, before)).not.toBeNull();
    },
    SPAWNS_MS,
  );
});

const BIN = join(import.meta.dirname, "..", "..", "bin", "dalbo.ts");

/** dalbo run with `args`, killed after `ms`, as a power cut or a ^C would stop it. */
const killedAfter = async (
  workspace: FilePath,
  args: readonly string[],
  store: string,
  ms: number,
) => {
  const child = spawn(process.execPath, [BIN, ...args], {
    cwd: workspace,
    env: {
      ...process.env,
      NO_COLOR: "1",
      FORCE_COLOR: undefined,
      TEST_DALBO_STORE_DIR: storeOf(workspace),
      DALBO_STORE: store,
    },
  });
  const timer = setTimeout(() => {
    child.kill("SIGKILL");
  }, ms);
  await new Promise((resolve) => {
    child.on("close", resolve);
  });
  clearTimeout(timer);
};

/** `store`'s second run killed after `ms`, then run again: what's held at the stop, and after. */
const stoppedThenRun = async (store: OneStore, ms: number): Promise<void> => {
  const workspace = await timed.step("a version-1 store made", () => versionOneIn("parity"));
  const hash = await reviewHash(workspace);
  if (store === "evolu") await rebuild(workspace, "sqlite", hash);
  const [own, whole] = [await ownFilesOf(workspace, store), await asItStands(workspace, store)];
  await timed.step(`kill after ${String(ms)} ms`, () =>
    killedAfter(workspace, reviewedArgs(hash), store, ms),
  );
  expect(await lostFrom(workspace, own)).toEqual([]);
  const read = await dalbo(workspace, ["slices", "--author", "devalbo"], {
    DALBO_STORE: store,
  });
  rightOrRefused(read, readsExpected(ROWS, store, []).at(0));
  expect(await reviewedRun(workspace, store, hash)).toMatchObject({ code: 0 });
  expect(await asideOf(workspace, whole)).not.toBeNull();
  if (store === "sqlite") await rebuild(workspace, "evolu", hash);
  expect(await readsOf(workspace, "parity", AUTHORS)).toEqual(
    readsExpected(ROWS, "parity", AUTHORS),
  );
};

/**
 * A stop can fall anywhere, the moment between the two moves with them: the old store out, the new
 * one not yet in. That one moment is held for certain by the unit tests, a move made to fail; these
 * hold, wherever the stop falls, that a read is right or refused, and nothing is lost.
 */
describe("V15: stopped at any moment, nothing lost, and the next run finishes", () => {
  it.each([400, 1_500])(
    "the first run killed after %i ms: no store changed, and run again, rebuilt",
    async (ms) => {
      const workspace = await timed.step("a version-1 store made", () => versionOneIn("parity"));
      const before = await storeFilesOf(workspace);
      await timed.step(`kill after ${String(ms)} ms`, () =>
        killedAfter(workspace, ["facts", "migrate", "--author", "devalbo"], "", ms),
      );
      // Beside them, a stop may leave what SQLite keeps of an open file: nothing of the store's.
      expect(await changedSince(workspace, before)).toEqual([]);
      await migrateEach(workspace, "parity");
      expect(await readsOf(workspace, "parity", AUTHORS)).toEqual(
        readsExpected(ROWS, "parity", AUTHORS),
      );
    },
    SPAWNS_MS,
  );

  const STOPS: readonly (readonly [OneStore, number])[] = [
    ["sqlite", 300],
    ["sqlite", 600],
    ["sqlite", 1_200],
    ["evolu", 300],
    ["evolu", 600],
    ["evolu", 1_200],
    ["evolu", 2_500],
  ];
  it.each(STOPS)(
    "%s's second run killed after %i ms: read right or refused, nothing lost, then finished",
    stoppedThenRun,
    SPAWNS_MS,
  );
});
