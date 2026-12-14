import { describe, expect, it } from "vitest";
import { relayAddressSchema } from "../../src/facts/relay.ts";
import { dalbo, freshWorkspace, storeOf } from "../helpers/realDalbo.ts";
import { asideOf, migrateEach, readsOf, storeFilesOf } from "../helpers/rebuilt.ts";
import { generatedAsync, type Random } from "../helpers/seeded.ts";
import { sliceFact, sliceUpdateFact } from "../helpers/sliceFacts.ts";
import { type Authored, makeVersionOne } from "../helpers/versionOne.ts";

/**
 * P3 (cl-rv1's verification of slice-003a2a; migration.md 1 to 5): a version-1 store rebuilt by
 * `facts migrate` keeps every row. Over generated stores of each kind, slices and their changes by
 * several authors, a state, an owner or both, with notes or none, at times to the millisecond:
 * every read a person can make, the default and each store as each author, is the same after, and
 * the old store is aside, whole. Through the real binary. Expected to fail until slice-003a2a's
 * code is there: today's dalbo finds such a store current, and moves nothing aside.
 */

const LETTERS = "abcdefghijklmnopqrstuvwxyz".split("");
const AUTHORS = ["devalbo", "cl-albo1", "cl-vk7"] as const;
const KINDS = ["sqlite", "evolu", "parity"] as const;
const STATES = ["planned", "backlog", "building", "dropped"] as const;

/** Never reached: Evolu writes to its own files, with no relay. */
const NO_RELAY = relayAddressSchema.parse("ws://localhost:9/");

const pick = <T>(random: Random, from: readonly T[]): T => {
  const chosen = from[random.below(from.length)];
  if (chosen === undefined) throw new Error("picked from nothing");
  return chosen;
};

const words = (random: Random): string =>
  Array.from({ length: 1 + random.below(3) }, () =>
    Array.from({ length: 1 + random.below(8) }, () => pick(random, LETTERS)).join(""),
  ).join(" ");

/** A time on 2026-12-06, to the millisecond, the `n`th apart from every other. */
const timeOf = (random: Random, n: number): string =>
  new Date(Date.UTC(2026, 11, 6, 1, 0, n, random.below(1000))).toISOString();

const aChange = (random: Random, slice: string, n: number): Authored => {
  const which = random.below(3);
  return {
    author: pick(random, AUTHORS),
    fact: sliceUpdateFact({
      slice,
      state: which === 1 ? null : pick(random, STATES),
      owner: which === 0 ? null : pick(random, AUTHORS),
      note: random.below(2) === 0 ? null : words(random),
      at: timeOf(random, n),
    }),
  };
};

const someRows = (random: Random): readonly Authored[] => {
  const slices = Array.from({ length: 1 + random.below(4) }, (_, at) => ({
    author: pick(random, AUTHORS),
    fact: sliceFact({
      slice: `slice-${String(at + 1).padStart(3, "0")}`,
      name: words(random),
      plan: null,
      at: timeOf(random, at),
    }),
  }));
  const changes = Array.from({ length: random.below(6) }, (_, at) =>
    aChange(random, pick(random, slices).fact.slice, 100 + at),
  );
  return [...slices, ...changes];
};

/** Six cases, each spawning dalbo a dozen times or so. */
const SPAWNS_MS = 600_000;

describe("P3: a version-1 store rebuilt keeps every row (slice-003a2a, migration.md)", () => {
  it.fails(
    "every read the same after, and the old store aside, whole",
    async () => {
      await generatedAsync(6, async (random) => {
        const kind = pick(random, KINDS);
        const rows = someRows(random);
        const workspace = await freshWorkspace();
        await makeVersionOne(storeOf(workspace), kind, NO_RELAY, undefined, rows);
        const set = await dalbo(workspace, ["init", "--store", kind, "--author", "devalbo"]);
        expect(set.code, set.stdout + set.stderr).toBe(0);
        const authors = [...new Set(rows.map((row) => row.author))];
        const before = await storeFilesOf(workspace);
        const readBefore = await readsOf(workspace, kind, authors);
        await migrateEach(workspace, kind);
        expect(await readsOf(workspace, kind, authors)).toEqual(readBefore);
        expect(await asideOf(workspace, before)).not.toBeNull();
      });
    },
    SPAWNS_MS,
  );
});
