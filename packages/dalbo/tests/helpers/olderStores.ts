import { expect } from "vitest";
import type { FilePath } from "../../src/adapters/ports.ts";
import { relayAddressSchema } from "../../src/facts/relayAddress.ts";
import { dalbo, freshWorkspace, type RealRun, storeOf } from "./realDalbo.ts";
import type { Kind } from "./rebuilt.ts";
import { v1SliceFact, v1SliceUpdateFact } from "./v1Facts.ts";
import { type Authored, makeVersionOne } from "./versionOne.ts";

/** The version-1 stores slice-003a2a's checks bring up, and how they read a refusal (cl-rv1's). */

/** Never reached: Evolu writes to its own files, with no relay. */
const NO_RELAY = relayAddressSchema.parse("ws://localhost:9/");

/**
 * Version 1's rows by two authors, a `sliceUpdate` with a state, one with an owner, one with both. No
 * `sliceStarted`: `slices` asks git of a started slice, and these tests never run git. Its rows are
 * the classifier's unit tests' (V18) and E1's.
 */
export const ROWS: readonly Authored[] = [
  { author: "devalbo", fact: v1SliceFact({ slice: "slice-001", name: "first", plan: null }) },
  { author: "cl-x", fact: v1SliceFact({ slice: "slice-002", name: "second", plan: null }) },
  {
    author: "devalbo",
    fact: v1SliceUpdateFact({
      slice: "slice-001",
      state: "building",
      owner: null,
      note: "picked up",
    }),
  },
  {
    author: "devalbo",
    fact: v1SliceUpdateFact({
      slice: "slice-002",
      state: null,
      owner: "cl-x",
      note: null,
      at: "2026-12-06T01:02:03.456Z",
    }),
  },
  {
    author: "cl-x",
    fact: v1SliceUpdateFact({
      slice: "slice-002",
      state: "building",
      owner: "cl-x",
      note: "under way",
      at: "2026-12-06T01:02:04.789Z",
    }),
  },
];
export const AUTHORS = ["devalbo", "cl-x"];
export const KINDS = ["sqlite", "evolu", "parity"] as const;

/** Each spawn of dalbo is a second or two; a case runs a dozen. */
export const SPAWNS_MS = 180_000;

/**
 * A workspace holding a version-1 store of `kind`, set up by `init`, as a person meets it; SQLite at
 * version 1's first `migrations` alone, when given.
 */
export const versionOneIn = async (kind: Kind, migrations?: number): Promise<FilePath> => {
  const workspace = await freshWorkspace();
  await makeVersionOne(storeOf(workspace), kind, NO_RELAY, migrations, ROWS);
  const set = await dalbo(workspace, ["init", "--store", kind, "--author", "devalbo"]);
  expect(set.code, set.stdout + set.stderr).toBe(0);
  return workspace;
};

/** `run` was refused, exit 2, with `code` first and `words` after it. */
export const refusedAs = (run: RealRun, code: string, words = ""): void => {
  expect(run.stdout.startsWith(`dalbo: ${code}: `), run.stdout + run.stderr).toBe(true);
  expect(run.stdout).toContain(words);
  expect(run.code).toBe(2);
};

/**
 * What a read gives after a rebuild is stopped: `right`, once the new store is in; STORE_OLDER while
 * the old one is; STORE_PARTWAY between the two moves, saying nothing is lost (cl-albo1 msg 196).
 */
export const rightOrRefused = (run: RealRun, right: string | undefined): void => {
  if (run.code === 0) {
    expect(run.stdout).toBe(right);
  } else if (run.stdout.startsWith("dalbo: STORE_OLDER: ")) {
    refusedAs(run, "STORE_OLDER");
  } else {
    refusedAs(run, "STORE_PARTWAY", "nothing is lost");
  }
};
