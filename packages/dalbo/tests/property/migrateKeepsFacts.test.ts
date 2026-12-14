import { describe, expect, it } from "vitest";
import { relayAddressSchema } from "../../src/facts/relayAddress.ts";
import { dalbo, freshWorkspace, storeOf } from "../helpers/realDalbo.ts";
import { generatedAsync, type Random } from "../helpers/seeded.ts";
import { v1SliceFact } from "../helpers/v1Facts.ts";
import { VERSION_1 } from "../helpers/storeConfigs.ts";
import { type Authored, makeVersionOne } from "../helpers/versionOne.ts";

/**
 * P2 (cl-rv1's verification of slice-003a2c, Design 2): `facts migrate` keeps every fact. Over
 * generated stores, each a migration behind, with slices by several authors: once SQLite is brought
 * up, `slices` lists every one, as it was written. Through the real binary, as a person runs it.
 */

const LETTERS = "abcdefghijklmnopqrstuvwxyz";
const AUTHORS = ["devalbo", "cl-albo1", "cl-vk7", "cl-x"] as const;

/** Never reached: SQLite alone is made, and Evolu never opened. */
const NO_RELAY = relayAddressSchema.parse("ws://localhost:9/");

const aName = (random: Random): string =>
  Array.from({ length: 1 + random.below(3) }, () =>
    Array.from({ length: 1 + random.below(8) }, () => LETTERS[random.below(LETTERS.length)]).join(
      "",
    ),
  ).join(" ");

/** Slices alone, each with its author: what `slices` lists one line each. */
type SliceRow = Authored & { readonly fact: ReturnType<typeof v1SliceFact> };

const someFacts = (random: Random): readonly SliceRow[] =>
  Array.from({ length: 1 + random.below(6) }, (_, at) => ({
    author: AUTHORS[random.below(AUTHORS.length)] ?? "devalbo",
    fact: v1SliceFact({
      slice: `slice-${String(at + 1).padStart(3, "0")}`,
      name: aName(random),
      plan: null,
    }),
  }));

/** Ten cases, each spawning dalbo three times. */
const SPAWNS_MS = 300_000;

describe("P2: facts migrate keeps every fact (slice-003a2c, Design 2)", () => {
  it(
    "lists each slice written before, by its id and name, once SQLite is brought up",
    async () => {
      await generatedAsync(10, async (random) => {
        const workspace = await freshWorkspace();
        const facts = someFacts(random);
        await makeVersionOne(storeOf(workspace), "sqlite", NO_RELAY, VERSION_1.length - 1, facts);
        const set = await dalbo(workspace, ["init", "--store", "sqlite", "--author", "devalbo"]);
        expect(set.code, set.stdout).toBe(0);
        const migrated = await dalbo(workspace, ["facts", "migrate", "--author", "devalbo"], {
          DALBO_STORE: "sqlite",
        });
        expect(migrated.code, migrated.stdout).toBe(0);
        const listed = await dalbo(workspace, ["slices", "--author", "devalbo"]);
        expect(listed.code, listed.stdout).toBe(0);
        const lines = listed.stdout.split("\n").filter(Boolean);
        expect(lines).toHaveLength(facts.length);
        for (const { fact } of facts) {
          expect(lines).toContainEqual(
            expect.stringMatching(new RegExp(`^${fact.slice} +- +- +${fact.name}$`, "u")),
          );
        }
      });
    },
    SPAWNS_MS,
  );
});
