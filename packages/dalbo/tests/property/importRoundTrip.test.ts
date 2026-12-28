import { describe, expect, it } from "vitest";
import type { generated as eachSeed } from "dalbo-vitest-preset";
import { exportFacts } from "../../src/commands/store/export.ts";
import { importFacts } from "../../src/commands/store/import.ts";
import {
  type DalboFacts,
  type FactOf,
  FACT_TYPES,
  type Agent,
  agentSchema,
  SLICE_STATES,
} from "dalbo-facts";
import { exportedOf, ZIP } from "../helpers/exportZips.ts";
import { path } from "../helpers/fakeContext.ts";
import { NOTHING } from "../helpers/fakeLayout.ts";
import { IN_REPO, READ, IMPORT_ARGS, workspace } from "../helpers/sliceCommands.ts";
import {
  sliceAddedFact,
  sliceStartedOnBranchFact,
  stateSetFact,
  factOf,
} from "dalbo-facts/shared-test";

/**
 * Done-when 2 (slice-003a2d): a store imported from a zip, then exported, gives back the zip, for
 * stores generated from seeds, on each store. Generated here, seeded so a failure is run again by
 * its seed, rather than by a library, which would be a dependency to ask for.
 */

type Seed = Parameters<typeof eachSeed>[0];
const SEEDS: Seed = 40;
const AGAIN = "/repo/packages/p/again.zip";

/** Park and Miller's generator: the same numbers for the same seed, each in (0, 1). */
const randomFrom = (seed: Seed) => {
  let state = seed;
  return () => {
    state = (state * 48_271) % 2_147_483_647;
    return state / 2_147_483_647;
  };
};

/** Text with what a CSV quotes, and what isn't ASCII. */
const LETTERS = ["a", "b", ",", " ", '"', "\n", "\r", "'", "é", "😀", "x", ";", "\t"];
const AUTHORS: readonly Agent[] = ["devalbo", "cl-vk7", "cl-rv1"].map((raw) =>
  agentSchema.parse(raw),
);

/** What a fact is made by: the seed's numbers, each asked for in the order the fact has its fields. */
const makingBy = (random: ReturnType<typeof randomFrom>) => {
  const pick = <T>(from: readonly T[]): T => {
    const picked = from.at(Math.floor(random() * from.length));
    if (picked === undefined) throw new Error("nothing to pick from");
    return picked;
  };
  const text = () =>
    Array.from({ length: 1 + Math.floor(random() * 10) }, () => pick(LETTERS)).join("");
  const at = () => {
    const second = Math.floor(random() * 4);
    return new Date(Date.UTC(2026, 11, 5, 23, 0, second)).toISOString();
  };
  return { random, pick, text, at };
};
type Making = ReturnType<typeof makingBy>;
type SliceId = ReturnType<typeof sliceAddedFact>["sliceId"];
type Make = (making: Making, sliceId: SliceId) => FactOf<DalboFacts>;

const MAKES: readonly Make[] = [
  ({ text, at }, sliceId) => sliceAddedFact({ sliceId, sliceName: text(), atTime: at() }),
  ({ random, pick, text, at }, sliceId) =>
    stateSetFact({
      sliceId,
      sliceState: pick(SLICE_STATES),
      note: random() < 0.5 ? null : text(),
      atTime: at(),
    }),
  ({ text, at }, sliceId) =>
    sliceStartedOnBranchFact({ sliceId, planDraftedIn: text(), atTime: at() }),
  ({ pick, at }) => factOf(pick(FACT_TYPES), { atTime: at() }),
];

/**
 * A generated store's facts, each with its author: a few of the slice kinds, with text a CSV
 * quotes, and of any of the 36 from the kinds' own rows; times often the same.
 */
const generated = (seed: Seed) => {
  const making = makingBy(randomFrom(seed));
  const { random, pick } = making;
  return Array.from({ length: Math.floor(random() * 8) }, () => {
    const { sliceId } = sliceAddedFact({
      sliceId: `slice-${String(100 + Math.floor(random() * 5))}`,
    });
    const make = pick(MAKES);
    return { fact: make(making, sliceId), author: pick(AUTHORS) };
  });
};

type StoreIn = NonNullable<NonNullable<Parameters<typeof workspace>[0]>["store"]>;

describe("facts import, then facts export, gives back the zip (done-when 2)", () => {
  it.each<StoreIn>(["sqlite", "evolu", "parity"])("on %s, for every seed", async (store) => {
    for (const seed of Array.from({ length: SEEDS }, (_, before) => before + 1)) {
      const zip = await exportedOf(generated(seed));
      const fake = workspace({ seen: NOTHING, authors: AUTHORS, store });
      fake.bytes.set(ZIP, zip);
      const imported = await importFacts(fake.ctx, IN_REPO, IMPORT_ARGS, path(ZIP));
      expect(imported, `seed ${String(seed)}`).toMatchObject({ success: true });
      await exportFacts(fake.ctx, IN_REPO, READ, path(AGAIN));
      expect(fake.bytes.get(AGAIN), `seed ${String(seed)}`).toEqual(zip);
    }
  });
});
