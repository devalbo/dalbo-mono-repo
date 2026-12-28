import { type ShownWords, shownWords } from "dalbo-brands";
import { agentSchema, type HeldStore, JSONL_FS } from "dalbo-facts";
import { idOf, sliceAddedFact } from "dalbo-facts/shared-test";
import { vi } from "vitest";
import { type CopyReached, copyReached, type SoFar } from "#src/commands/copying/stopped.ts";
import { type Writing, writingSchema } from "#src/recording/trouble/storeFault.contract.ts";
import type { StoreFault } from "#src/recording/trouble/watch/troublePorts.ts";
import { cli } from "#tests/helpers/cli.ts";
import {
  type Fake,
  fakeContext,
  type FakeOptions,
  workspaceFiles,
} from "#tests/helpers/fakeContext.ts";
import { TRIO_SEEN } from "#tests/helpers/sets/trio.ts";

/** Three stores that each lack something, for `facts copy` to be stopped at (slice-033d2, Design 2). */

export const ME = agentSchema.parse("cl-vk7");
export const IN_JSON = sliceAddedFact();
const IN_PAIR = sliceAddedFact({ sliceId: "slice-002" });

/** Every store lacks one of two facts: SQLite and Evolu the first, the JSON store the second. */
export const eachLacking = async (options: FakeOptions): Promise<Fake> => {
  const fake = fakeContext({ files: workspaceFiles(), author: ME, seen: TRIO_SEEN, ...options });
  const json = await fake.json.open(ME);
  await json.keep([{ id: idOf(IN_JSON, ME), author: ME, fact: IN_JSON }]);
  for (const rows of [fake.rows.sqlite, fake.rows.evolu]) {
    rows.set(idOf(IN_PAIR, ME), { fact: IN_PAIR, author: ME });
  }
  return fake;
};

/** A copy that has got as far as `soFar`, SQLite's file in its place where it isn't apart. */
export const reachedAt = ({ copied, filled, sqliteApart }: SoFar): CopyReached => {
  const reached = copyReached();
  reached.add({ is: "compared", copied, sqliteApart });
  for (const store of filled) reached.add({ is: "filled", store });
  return reached;
};

interface CopyTold {
  readonly code: Awaited<ReturnType<typeof cli>>["code"];
  readonly words: ShownWords;
  readonly told: readonly Parameters<StoreFault>[0][];
}

/** `facts copy` run: how it ended, what it said, and each fault it told. */
export const copyTold = async (fake: Fake): Promise<CopyTold> => {
  const storeFault = vi.fn<StoreFault>();
  const ran = await cli({ ...fake, ctx: { ...fake.ctx, storeFault } }, "facts", "copy");
  return {
    code: ran.code,
    words: shownWords(ran.printed.join("\n")),
    told: storeFault.mock.calls.flat(),
  };
};

/** Which stores hold both. */
export const whole = async (fake: Fake): Promise<readonly HeldStore[]> => {
  const json = await fake.json.open(ME);
  const inJson = await json.list("sliceAdded");
  const held: readonly (readonly [HeldStore, boolean])[] = [
    ["sqlite", fake.rows.sqlite.size === 2],
    ["evolu", fake.rows.evolu.size === 2],
    [JSONL_FS, inJson.length === 2],
  ];
  return held.flatMap(([store, isWhole]) => (isWhole ? [store] : []));
};

type Has = Writing["stores"][number]["has"];

/** Two slices' rows on their way to the three, and which have them. */
export const wroteAs = (sqlite: Has, evolu: Has, json: Has): Writing =>
  writingSchema.parse({
    rows: [{ type: "sliceAdded", many: 2 }],
    stores: [
      { store: "sqlite", lacked: 1, has: sqlite },
      { store: "evolu", lacked: 1, has: evolu },
      { store: JSONL_FS, lacked: 1, has: json },
    ],
  });
