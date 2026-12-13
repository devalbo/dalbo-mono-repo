import { spawn } from "node:child_process";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { FilePath } from "../../src/adapters/ports.ts";
import { relayAddressSchema } from "../../src/facts/relay.ts";
import { dalbo, freshWorkspace, storeOf } from "../helpers/realDalbo.ts";
import {
  asideOf,
  migrateEach,
  readsOf,
  snapshotOf,
  storeFilesOf,
  zipsUnder,
} from "../helpers/rebuilt.ts";
import { sliceFact, sliceUpdateFact } from "../helpers/sliceFacts.ts";
import { type Authored, makeVersionOne } from "../helpers/versionOne.ts";

/**
 * slice-003a2a's `facts migrate` (cl-rv1's verification, V12, V14, V15, V5b; migration.md 1 to 5): a
 * version-1 store exported, classified and rebuilt into a new store, the old one moved aside whole.
 * Through the real binary, seen from outside: what `slices` lists, as each author and through each
 * store, and what's on disk. Each expected to fail until slice-003a2a's code is there: today's
 * dalbo finds a version-1 store current, and moves nothing aside.
 */

/** Never reached: Evolu writes to its own files, with no relay. */
const NO_RELAY = relayAddressSchema.parse("ws://localhost:9/");

/**
 * Version 1's rows by two authors, a `sliceUpdate` with a state, one with an owner, one with both. No
 * `sliceStarted`: `slices` asks git of a started slice, and these tests never run git. Its rows are
 * the classifier's unit tests' (V18) and E1's.
 */
const FACTS: readonly Authored[] = [
  { author: "devalbo", fact: sliceFact({ slice: "slice-001", name: "first", plan: null }) },
  { author: "cl-x", fact: sliceFact({ slice: "slice-002", name: "second", plan: null }) },
  {
    author: "devalbo",
    fact: sliceUpdateFact({
      slice: "slice-001",
      state: "building",
      owner: null,
      note: "picked up",
    }),
  },
  {
    author: "devalbo",
    fact: sliceUpdateFact({
      slice: "slice-002",
      state: null,
      owner: "cl-x",
      note: null,
      at: "2026-12-06T01:02:03.456Z",
    }),
  },
  {
    author: "cl-x",
    fact: sliceUpdateFact({
      slice: "slice-002",
      state: "building",
      owner: "cl-x",
      note: "under way",
      at: "2026-12-06T01:02:04.789Z",
    }),
  },
];
const AUTHORS = ["devalbo", "cl-x"];
const KINDS = ["sqlite", "evolu", "parity"] as const;

/** Each spawn of dalbo is a second or two; a case runs a dozen. */
const SPAWNS_MS = 180_000;

/** A workspace holding a version-1 store of `kind`, set up by `init`, as a person meets it. */
const versionOneIn = async (kind: (typeof KINDS)[number]): Promise<FilePath> => {
  const workspace = await freshWorkspace();
  await makeVersionOne(storeOf(workspace), kind, NO_RELAY, undefined, FACTS);
  const set = await dalbo(workspace, ["init", "--store", kind, "--author", "devalbo"]);
  expect(set.code, set.stdout + set.stderr).toBe(0);
  return workspace;
};

describe("V12, V14: a version-1 store rebuilt (migration.md 1 to 5)", () => {
  it.fails.each(KINDS)(
    "%s: every read the same after, the old store aside whole, the zip kept, then current",
    async (kind) => {
      const workspace = await versionOneIn(kind);
      const before = await storeFilesOf(workspace);
      const readBefore = await readsOf(workspace, kind, AUTHORS);
      await migrateEach(workspace, kind);
      expect(await readsOf(workspace, kind, AUTHORS)).toEqual(readBefore);
      expect(await asideOf(workspace, before)).not.toBeNull();
      expect(await zipsUnder(workspace)).not.toHaveLength(0);
      const settled = await snapshotOf(workspace);
      await migrateEach(workspace, kind);
      expect(await snapshotOf(workspace)).toEqual(settled);
    },
    SPAWNS_MS,
  );

  it.fails.each(["evolu", "parity"] as const)(
    "%s: each author's secret new, readable by this user alone; the old ones aside",
    async (kind) => {
      const workspace = await versionOneIn(kind);
      const before = await storeFilesOf(workspace);
      await migrateEach(workspace, kind);
      const after = await storeFilesOf(workspace);
      const secrets = [...after].filter(([path]) => path.endsWith(".secret"));
      expect(secrets.length).toBeGreaterThan(0);
      for (const [path, seen] of secrets) {
        expect(seen.endsWith(" 600"), path).toBe(true);
        expect(seen, path).not.toBe(before.get(path));
      }
      expect(await asideOf(workspace, before)).not.toBeNull();
    },
    SPAWNS_MS,
  );
});

const BIN = join(import.meta.dirname, "..", "..", "bin", "dalbo.ts");

/** `facts migrate` of `store`, killed after `ms`, as a power cut or a ^C would stop it. */
const migrateKilledAfter = async (workspace: FilePath, store: string, ms: number) => {
  const child = spawn(process.execPath, [BIN, "facts", "migrate", "--author", "devalbo"], {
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

describe("V15: stopped at each step, nothing lost", () => {
  it.fails.each([150, 400, 800, 1_500, 3_000])(
    "killed after %i ms, then run again: every read the same, the old store aside whole",
    async (ms) => {
      const workspace = await versionOneIn("parity");
      const before = await storeFilesOf(workspace);
      const readBefore = await readsOf(workspace, "parity", AUTHORS);
      await migrateKilledAfter(workspace, "sqlite", ms);
      await migrateEach(workspace, "parity");
      expect(await readsOf(workspace, "parity", AUTHORS)).toEqual(readBefore);
      expect(await asideOf(workspace, before)).not.toBeNull();
    },
    SPAWNS_MS,
  );
});

describe("V5b: a value over its maximum, refused through a command (Design 3)", () => {
  it.fails(
    "slice add with a name of 100,000 characters: VALUE_INVALID, both numbers, nothing written",
    async () => {
      const workspace = await freshWorkspace();
      const set = await dalbo(workspace, ["init", "--store", "parity", "--author", "devalbo"]);
      expect(set.code).toBe(0);
      const name = "n".repeat(100_000);
      const run = await dalbo(workspace, ["slice", "add", "--name", name, "--author", "devalbo"]);
      expect(run.code).toBe(2);
      const words = run.stdout + run.stderr;
      expect(words).toMatch(
        /VALUE_INVALID: --name is 100,000 characters, and the most is [\d,]+\n/u,
      );
      expect(words).not.toContain(name);
      const listed = await dalbo(workspace, ["slices", "--author", "devalbo"]);
      expect(listed.stdout).toBe("");
    },
    SPAWNS_MS,
  );
});
