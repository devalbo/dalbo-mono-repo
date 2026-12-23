import { envValueSchema } from "../../src/adapters/ports.ts";
import { versionOneIdOf } from "../../src/facts/factId.ts";
import { readConfig } from "../../src/facts/layout/configRead.ts";
import type { StoreSeen } from "../../src/facts/layout/version.ts";
import type { OldRows } from "../../src/facts/migrating/classify.ts";
import { type Agent, agentSchema } from "../../src/facts/sliceSchema.ts";
import { cli, type Ran } from "./cli.ts";
import { type Fake, fakeContext, type FakeOptions, workspaceFiles } from "./fakeContext.ts";
import { FAKE_REPO } from "./fakeLayout.ts";
import { configOf, VERSION_1, VERSION_2 } from "./storeConfigs.ts";
import { v1SliceFact, v1SliceUpdateFact } from "./older/v1Facts.ts";
import { JSONL_FS } from "../../src/facts/storeWhere.ts";

/**
 * `facts migrate`'s two runs on the fake (slice-003a2a, implementation 5): a folder set up by
 * version 1, a dalbo that knows version 2, and version-1 rows for each store to read.
 */

export const BUILDER = agentSchema.parse("clanker-d-albo-1");

/** A version-1 fact as its store lists it: its fields, its id version 1's way, and its author. */
export const stored = async <F extends { readonly type: string }>(
  { type, ...fields }: F,
  author: Agent | null = BUILDER,
) => ({ ...fields, id: await versionOneIdOf({ type, ...fields }), author });

/** Two slices, one of them picked up: three rows, one of them a note read. */
export const oldRows = async (): Promise<OldRows> => ({
  slice: [
    await stored(v1SliceFact()),
    await stored(v1SliceFact({ slice: "slice-002", name: "second" })),
  ],
  sliceUpdate: [
    await stored(
      v1SliceUpdateFact({ state: "building", owner: null, note: "picked up by cl-vk7" }),
    ),
  ],
  sliceStarted: [],
});

/** A folder set up by version 1, for `kind`. */
export const versionOneSeen = (kind: "sqlite" | "evolu" | "parity"): StoreSeen => ({
  config: readConfig(JSON.stringify(configOf(kind, FAKE_REPO))),
  sqlite: kind === "evolu" ? "absent" : { migrations: VERSION_1 },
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
    authors: [BUILDER],
    clock: [Date.parse("2026-12-14T09:00:00.000Z")],
    ...more,
    rebuild: { old: { sqlite: old, evolu: old }, ...more.rebuild },
  });

/** `facts migrate` run on the fake, `DALBO_STORE` set to `store`, or unset: its words and code. */
export const migrating = async (
  fake: Fake,
  store: string | null,
  ...more: readonly string[]
): Promise<Ran & { readonly words: string }> => {
  const env = { ...fake.ctx.env, store: store === null ? null : envValueSchema.parse(store) };
  const done = await cli({ ...fake, ctx: { ...fake.ctx, env } }, "facts", "migrate", ...more);
  return { ...done, words: done.printed.join("\n") };
};

/** The hash a first run printed, as `--reviewed` takes it. */
export const hashIn = (words: string): string => /--reviewed ([0-9a-f]+)/u.exec(words)?.[1] ?? "";

/** The first run, then the hash it printed. */
export const reviewed = async (fake: Fake): Promise<string> =>
  hashIn((await migrating(fake, null)).words);
