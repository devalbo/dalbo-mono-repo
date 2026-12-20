import { describe, expect, it } from "vitest";
import { exportFacts } from "../../src/commands/store/export.ts";
import { importFacts } from "../../src/commands/store/import.ts";
import type { DalboFacts, FactOf } from "../../src/facts/schema.ts";
import { type Agent, agentSchema, SLICE_STATES } from "../../src/facts/sliceSchema.ts";
import { exportedOf, ZIP } from "../helpers/exportZips.ts";
import { path } from "../helpers/fakeContext.ts";
import { NOTHING } from "../helpers/fakeLayout.ts";
import { IN_REPO, READ, IMPORT_ARGS, workspace } from "../helpers/sliceCommands.ts";
import { sliceAddedFact, sliceStartedOnBranchFact, stateSetFact } from "../helpers/sliceFacts.ts";
import { factOf } from "../helpers/kindFacts.ts";
import { FACT_TYPES } from "../../src/commands/factsCopy.ts";

/**
 * Done-when 2 (slice-003a2d): a store imported from a zip, then exported, gives back the zip, for
 * stores generated from seeds, on each store. Generated here, seeded so a failure is run again by
 * its seed, rather than by a library, which would be a dependency to ask for.
 */

const SEEDS = 40;
const AGAIN = "/repo/packages/p/again.zip";

/** Park and Miller's generator: the same numbers for the same seed, each in (0, 1). */
const randomFrom = (seed: number): (() => number) => {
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

/**
 * A generated store's facts, each with its author: a few of the slice kinds, with text a CSV
 * quotes, and of any of the 36 from the kinds' own rows; times often the same.
 */
const generated = (seed: number) => {
  const random = randomFrom(seed);
  const pick = <T>(from: readonly T[]): T => {
    const picked = from.at(Math.floor(random() * from.length));
    if (picked === undefined) throw new Error("nothing to pick from");
    return picked;
  };
  const text = () =>
    Array.from({ length: 1 + Math.floor(random() * 10) }, () => pick(LETTERS)).join("");
  const at = () => new Date(Date.UTC(2026, 11, 5, 23, 0, Math.floor(random() * 4))).toISOString();
  const facts: { fact: FactOf<DalboFacts>; author: Agent }[] = [];
  for (let left = Math.floor(random() * 8); left > 0; left -= 1) {
    const sliceId = `slice-${String(100 + Math.floor(random() * 5))}`;
    const kind = pick(["sliceAdded", "sliceStateSet", "sliceStartedOnBranch", "any"] as const);
    const fact: FactOf<DalboFacts> =
      kind === "sliceAdded"
        ? sliceAddedFact({ sliceId, sliceName: text(), atTime: at() })
        : kind === "sliceStateSet"
          ? stateSetFact({
              sliceId,
              sliceState: pick(SLICE_STATES),
              note: random() < 0.5 ? null : text(),
              atTime: at(),
            })
          : kind === "sliceStartedOnBranch"
            ? sliceStartedOnBranchFact({ sliceId, planDraftedIn: text(), atTime: at() })
            : factOf(pick(FACT_TYPES), { atTime: at() });
    facts.push({ fact, author: pick(AUTHORS) });
  }
  return facts;
};

describe("facts import, then facts export, gives back the zip (done-when 2)", () => {
  it.each(["sqlite", "evolu", "parity"] as const)("on %s, for every seed", async (store) => {
    for (let seed = 1; seed <= SEEDS; seed += 1) {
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
