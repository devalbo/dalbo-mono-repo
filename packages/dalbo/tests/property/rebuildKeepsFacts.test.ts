import { describe, expect, it } from "vitest";
import { counted, type Inferred } from "dalbo-brands";
import { agentSchema, relayAddressSchema } from "dalbo-facts";
import { z } from "zod";
import { dalbo, freshWorkspace, storeOf } from "#tests/helpers/realDalbo.ts";
import { migrateEach, readsExpected, readsOf } from "#tests/helpers/rebuilt.ts";
import { generatedAsync, type Random } from "dalbo-vitest-preset";
import { v1SliceFact, v1SliceUpdateFact } from "#tests/helpers/older/v1Facts.ts";
import { type Authored, makeVersionOne } from "#tests/helpers/older/versionOne.ts";
import { wsAt } from "dalbo-facts/shared-test";

/**
 * P3 (cl-rv1's verification of slice-003a2a; migration.md 1 to 5): a version-1 store rebuilt by
 * `facts migrate` keeps every row. Over generated stores of each kind, slices and their changes by
 * several authors, a state, an owner or both, with notes or none, at times to the millisecond:
 * every read a person can make, the default and each store as each author, gives the rows written, and
 * each old store is aside, whole. Through the real binary.
 */

const LETTERS = "abcdefghijklmnopqrstuvwxyz".split("");
const AUTHORS = ["devalbo", "cl-albo1", "cl-vk7"].map((name) => agentSchema.parse(name));
const KINDS: readonly Parameters<typeof makeVersionOne>[1][] = ["sqlite", "evolu", "parity"];
const STATES = ["planned", "backlog", "building", "dropped"];

/** Never reached: Evolu writes to its own files, with no relay. */
const NO_RELAY = relayAddressSchema.parse(wsAt("localhost:9/"));

const pick = <T>(random: Random, from: readonly T[]): T => {
  const chosen = from[random.below(from.length)];
  if (chosen === undefined) throw new Error("picked from nothing");
  return chosen;
};

const words = (random: Random) =>
  Array.from({ length: 1 + random.below(3) }, () =>
    Array.from({ length: 1 + random.below(8) }, () => pick(random, LETTERS)).join(""),
  ).join(" ");

const secondSchema = counted("a second of the hour", z.int().nonnegative());
type Second = Inferred<typeof secondSchema>;

/** A time on 2026-12-06, to the millisecond, the `n`th apart from every other. */
const timeOf = (random: Random, n: Second) =>
  new Date(Date.UTC(2026, 11, 6, 1, 0, n, random.below(1000))).toISOString();

const aChange = (
  random: Random,
  slice: ReturnType<typeof v1SliceFact>["slice"],
  n: Second,
): Authored => {
  const which = random.below(3);
  return {
    author: pick(random, AUTHORS),
    fact: v1SliceUpdateFact({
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
    fact: v1SliceFact({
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
const SPAWNS_MS = 120_000;

describe("P3: a version-1 store rebuilt keeps every row (slice-003a2a, migration.md)", () => {
  it(
    "every read gives the rows written, and each old store is aside, whole",
    async ({ annotate }) => {
      // Act, Assert
      await generatedAsync(6, async (random) => {
        const kind = pick(random, KINDS);
        const rows = someRows(random);
        const workspace = await freshWorkspace();
        await makeVersionOne(storeOf(workspace), kind, NO_RELAY, undefined, rows);
        const set = await dalbo(workspace, ["init", "--store", kind, "--author", "devalbo"]);
        expect(set.code, set.stdout + set.stderr).toBe(0);
        const authors = [...new Set(rows.map((row) => row.author))];
        await migrateEach(workspace, kind);
        const reads = await readsOf(workspace, kind, authors);
        expect(reads).toStrictEqual(readsExpected(rows, kind, authors));
        await annotate("one more store rebuilt");
      });
    },
    SPAWNS_MS,
  );
});
