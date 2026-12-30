import { VERSION_2 } from "dalbo-store-sqlite/shared-test";
import { versionOneIdOf, type Agent, agentSchema, JSONL_FS } from "dalbo-facts";
import type { V1Facts } from "#src/facts/v1/schemas.ts";
import { readConfig } from "#src/facts/layout/configRead.ts";
import type { StoreSeen } from "#src/facts/layout/version.ts";
import type { OldRows } from "#src/facts/migrating/classify.ts";
import { type Fake, fakeContext, type FakeOptions, workspaceFiles } from "./fakeContext.ts";
import { configOf, FAKE_REPO } from "./storeConfigs.ts";
import { v1SliceFact, v1SliceUpdateFact } from "#tests/helpers/older/v1Facts.ts";

/**
 * What `facts migrate`'s two runs are given on the fake (slice-003a2a, implementation 5): a folder set up by
 * version 1, a dalbo that knows version 2, and version-1 rows for each store to read.
 */

export const BUILDER = agentSchema.parse("clanker-d-albo-1");

/** A version-1 fact as its store lists it: its fields, its id version 1's way, and its author. */
export const stored = async <F extends { readonly type: keyof V1Facts }>(
  { type, ...fields }: F,
  author: Agent | null = BUILDER,
) => ({ ...fields, id: await versionOneIdOf({ type, ...fields }), author });

/** Two slices, one of them picked up: three rows, one of them a note read. */
export const oldRows = async (): Promise<OldRows> => {
  const kept = await stored(v1SliceFact());
  return {
    slice: [kept, await stored(v1SliceFact({ slice: "slice-002", name: "second" }))],
    sliceUpdate: [
      await stored(
        v1SliceUpdateFact({ state: "building", owner: null, note: "picked up by cl-vk7" }),
      ),
    ],
    sliceStarted: [],
  };
};

/** A folder set up by version 1, for `kind`. */
export const versionOneSeen = (kind: "sqlite" | "evolu" | "parity"): StoreSeen => ({
  config: readConfig(JSON.stringify(configOf(kind, FAKE_REPO))),
  sqlite: kind === "evolu" ? "absent" : "there",
  evolu: kind === "sqlite" ? "absent" : "there",
  [JSONL_FS]: "absent",
});

/** The fake, a dalbo of version 2 on a folder of version 1 holding `old` in each store. */
export const rebuildFake = (
  old: OldRows,
  kind: "sqlite" | "evolu" | "parity" = "parity",
  more: FakeOptions = {},
): Fake =>
  fakeContext({
    files: workspaceFiles(),
    author: "devalbo",
    seen: versionOneSeen(kind),
    known: VERSION_2,
    clock: [Date.parse("2026-12-14T09:00:00.000Z")],
    ...more,
    rebuild: { old: { sqlite: old, evolu: old }, ...more.rebuild },
  });
