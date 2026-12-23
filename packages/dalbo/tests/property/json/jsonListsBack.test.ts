import { PAGES } from "../../../src/pages/pagesMade.ts";
import { JUST_BUILT } from "../../../src/commands/store/judged.ts";
import type { Message } from "@optique/core/message";
import { describe, expect, it } from "vitest";
import { nodeFileOps } from "../../../src/adapters/node/fileOps.ts";
import { NODE_TIMING } from "../../helpers/locks/timed.ts";
import { nodeLock } from "../../../src/facts/sqlite/nodeLock.ts";
import { type FilePath, filePathSchema } from "../../../src/facts/basics/paths.ts";
import { FACT_TYPES, type DalboFacts, FACTS, type FactOf } from "../../../src/facts/schema.ts";
import { canonicalJson, factId } from "../../../src/facts/factId.ts";
import { jsonRootSchema } from "../../../src/facts/json/jsonFiles.ts";
import { openJsonStore } from "../../../src/facts/json/jsonStore.ts";
import { workspaceConfigAt } from "../../../src/workspace/workspaceConfig.ts";
import { type Agent, agentSchema } from "../../../src/facts/sliceSchema.ts";
import { storeFolderSchema } from "../../../src/facts/storeWhere.ts";
import { loggedIn, rootOf } from "../../helpers/jsonStoreHeld.ts";
import { factOf } from "../../helpers/kindFacts.ts";
import { generatedAsync, type Random } from "dalbo-vitest-preset";
import { sliceAddedFact, stateSetFact } from "../../helpers/sliceFacts.ts";
import { tempFolder } from "dalbo-vitest-preset";
import { TEN_SECONDS } from "../../../src/facts/lockWait.ts";

/**
 * P1 (cl-rv1's verification of slice-003a3, Done when 2): any fact of any kind, kept in a JSON
 * store and listed back, is the same fact under the same id and author, and its line is its
 * canonical form. On real files, through the store's own Node ports; generated from seeds, so a
 * failure names its seed and runs again the same.
 */

const AUTHORS: readonly Agent[] = ["devalbo", "cl-vk7", "cl-rv1"].map((raw) =>
  agentSchema.parse(raw),
);
/** Text with what JSON escapes, and what isn't ASCII. */
const LETTERS = ["a", "b", ",", " ", '"', "\\", "\n", "\t", "é", "😀", " ", "`", "x"];

const pick = <T>(random: Random, from: readonly T[]): T => {
  const picked = from[random.below(from.length)];
  if (picked === undefined) throw new Error("picked from nothing");
  return picked;
};

const text = (random: Random): string =>
  Array.from({ length: 1 + random.below(10) }, () => pick(random, LETTERS)).join("");

/** A time on one of three days, to the millisecond, so the days' logs are several. */
const timeOf = (random: Random): string =>
  new Date(
    Date.UTC(2026, 11, 13 + random.below(3), random.below(24), 0, 0, random.below(1000)),
  ).toISOString();

/** A fact of any of the kinds, or a slice's with text JSON escapes. */
const aFact = (random: Random): FactOf<DalboFacts> => {
  const sliceId = `slice-${String(100 + random.below(5))}`;
  switch (random.below(3)) {
    case 0:
      return sliceAddedFact({ sliceId, sliceName: text(random), atTime: timeOf(random) });
    case 1:
      return stateSetFact({
        sliceId,
        sliceState: "building",
        note: random.below(2) === 0 ? null : text(random),
        atTime: timeOf(random),
      });
    default:
      return factOf(pick(random, FACT_TYPES), { atTime: timeOf(random) });
  }
};

/** A JSON store at `folder`'s root, on Node's own ports, as `author`; what it says, kept in `said`. */
const openedIn = (folder: FilePath, said: Message[], author: Agent) => {
  const root = jsonRootSchema.parse(rootOf(folder));
  return openJsonStore(
    FACTS,
    { root, lockFolder: storeFolderSchema.parse(folder) },
    {
      ops: nodeFileOps,
      lock: nodeLock,
      timing: NODE_TIMING,
      lockWait: TEN_SECONDS,
      said: (words) => {
        said.push(words);
      },
      featureFlags: workspaceConfigAt(nodeFileOps, root).featureFlags,
      pages: PAGES,
      stillCurrent: JUST_BUILT,
    },
    author,
    null,
  );
};

/**
 * 25 seeds of a store written and read back: 2.6 to 6.5 s alone, past the preset's 15 s four times in slice-012d with
 * several checks on the machine at once (its reconciliation's O1). Its own limit, as TX-05 has, never fewer seeds.
 */
const SEEDS_MS = 120_000;

describe("P1, a fact kept in a JSON store lists back the same (property)", () => {
  it(
    "every kind, any author: the same rows under the same ids, each line canonical",
    async () => {
      await generatedAsync(25, async (random) => {
        const folder = filePathSchema.parse(tempFolder("dalbo-json-p1-"));
        const said: Message[] = [];
        const store = await openedIn(folder, said, pick(random, AUTHORS));
        const rows = await Promise.all(
          Array.from({ length: 1 + random.below(12) }, async () => {
            const fact = aFact(random);
            const author = pick(random, AUTHORS);
            return { id: await factId(fact, author), author, fact };
          }),
        );
        await store.keep(rows);
        const listed = [];
        for (const type of FACT_TYPES) {
          for (const row of await store.list(type)) listed.push(canonicalJson({ type, ...row }));
        }
        await store[Symbol.asyncDispose]();
        const kept = new Set(
          rows.map(({ id, author, fact }) => canonicalJson({ ...fact, id, author })),
        );
        expect(listed.toSorted((one, other) => one.localeCompare(other))).toEqual(
          [...kept].toSorted((one, other) => one.localeCompare(other)),
        );
        const logged = await loggedIn(folder);
        expect(logged).toHaveLength(kept.size);
        for (const each of logged) expect(each.line).toBe(canonicalJson(each.fact));
        expect(said).toEqual([]);
      });
    },
    SEEDS_MS,
  );
});
