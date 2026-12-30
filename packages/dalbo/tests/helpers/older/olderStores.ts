import { expect } from "vitest";
import { counted, type Inferred } from "dalbo-brands";
import { agentSchema, type FilePath, relayAddressSchema } from "dalbo-facts";
import { z } from "zod";
import type { ErrorCode } from "#src/commands/result.ts";
import { dalbo, freshWorkspace, type RealRun, storeOf } from "#tests/helpers/realDalbo.ts";
import type { Kind } from "#tests/helpers/rebuilt.ts";
import { v1SliceFact, v1SliceUpdateFact } from "./v1Facts.ts";
import { type Authored, makeVersionOne } from "./versionOne.ts";
import { wsAt } from "dalbo-facts/shared-test";

/** The version-1 stores slice-003a2a's checks bring up, and how they read a refusal (cl-rv1's). */

/** Never reached: Evolu writes to its own files, with no relay. */
const NO_RELAY = relayAddressSchema.parse(wsAt("localhost:9/"));

const DEVALBO = agentSchema.parse("devalbo");
const CL_X = agentSchema.parse("cl-x");

/**
 * Version 1's rows by two authors, a `sliceUpdate` with a state, one with an owner, one with both. No
 * `sliceStarted`: `slices` asks git of a started slice, and these tests never run git. Its rows are
 * the classifier's unit tests' (V18) and E1's.
 */
export const ROWS: readonly Authored[] = [
  { author: DEVALBO, fact: v1SliceFact({ slice: "slice-001", name: "first", plan: null }) },
  { author: CL_X, fact: v1SliceFact({ slice: "slice-002", name: "second", plan: null }) },
  {
    author: DEVALBO,
    fact: v1SliceUpdateFact({
      slice: "slice-001",
      state: "building",
      owner: null,
      note: "picked up",
    }),
  },
  {
    author: DEVALBO,
    fact: v1SliceUpdateFact({
      slice: "slice-002",
      state: null,
      owner: "cl-x",
      note: null,
      at: "2026-12-06T01:02:03.456Z",
    }),
  },
  {
    author: CL_X,
    fact: v1SliceUpdateFact({
      slice: "slice-002",
      state: "building",
      owner: "cl-x",
      note: "under way",
      at: "2026-12-06T01:02:04.789Z",
    }),
  },
];
export const AUTHORS = [DEVALBO, CL_X];
export const KINDS = ["sqlite", "evolu", "parity"] as const;

/** Each spawn of dalbo is a second or two; a case runs a dozen. */
export const SPAWNS_MS = 120_000;

const migrationsSchema = counted("how many of version 1's migrations", z.int().positive());

/**
 * A workspace holding a version-1 store of `kind`, set up by `init`, as a person meets it; SQLite at
 * version 1's first `migrations` alone, when given.
 */
export const versionOneIn = async (
  kind: Kind,
  migrations?: Inferred<typeof migrationsSchema>,
): Promise<FilePath> => {
  const workspace = await freshWorkspace();
  await makeVersionOne(storeOf(workspace), kind, NO_RELAY, migrations, ROWS);
  const set = await dalbo(workspace, ["init", "--store", kind, "--author", "devalbo"]);
  expect(set.code, set.stdout + set.stderr).toBe(0);
  return workspace;
};

/** `run` was refused, exit 2, with `code` first and `words` after it. */
export const refusedAs = (run: RealRun, code: ErrorCode, words: string): void => {
  expect(run.stdout.startsWith(`dalbo: ${code}: `), run.stdout + run.stderr).toBe(true);
  expect(run.stdout).toContain(words);
  expect(run.code).toBe(2);
};
