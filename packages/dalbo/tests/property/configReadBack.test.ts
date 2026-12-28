import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { storeConfigSchema } from "../../src/facts/layout/config.ts";
import { writeConfig } from "../../src/facts/layout/make.ts";
import { defaultBranded, type Inferred } from "dalbo-brands";
import { JSONL_FS, STORE_FILES, storeFolderSchema } from "dalbo-facts";
import { readConfig } from "../../src/facts/layout/configRead.ts";
import { generated, generatedAsync, type Random, tempFolder } from "dalbo-vitest-preset";

/**
 * P1 (cl-rv1's verification of slice-003a2c, Design 1): a config the schema takes reads back as
 * written, and one with a field broken is refused in dalbo's words. Over generated configs, by a
 * seeded generator, so a failure names its seed and runs again the same. Extended by slice-003a3
 * (cl-rv1's verification, "Extended, mine"): the JSON store's entry, at an absolute root, alone, in
 * a pair, or in the trio, its parity entry naming every store there is (Design 6, amended).
 */

const madeSchema = defaultBranded("MadeText", z.string()).schema();
type Made = Inferred<typeof madeSchema>;
const made = (text: z.input<typeof madeSchema>): Made => madeSchema.parse(text);

const LETTERS = made("abcdefghijklmnopqrstuvwxyz");
const DIGITS = made("0123456789");
const HEX = made("0123456789abcdef");
const PLAIN = made(`${LETTERS}${DIGITS}`);
const DASHED = made(`${PLAIN}-`);

const of = (random: Random, alphabet: Made, length: ReturnType<Random["below"]>): Made =>
  made(Array.from({ length }, () => alphabet[random.below(alphabet.length)]).join(""));

const anId = (random: Random): Made =>
  made(`${of(random, LETTERS, 1)}${of(random, DASHED, random.below(12))}`);

const aVersion = (random: Random) => ({
  name: `2026${of(random, DIGITS, 10)}_${of(random, made(`${PLAIN}_`), 1 + random.below(8))}`,
  hash: of(random, HEX, 64),
});

const aRepo = (random: Random) =>
  random.below(4) === 0
    ? null
    : { id: of(random, HEX, 12), name: of(random, PLAIN, 1 + random.below(20)) };

/** An entry as generated: loose, so a check can break any field of it. */
const looseConfigSchema = z.strictObject({
  format: z.literal(1),
  repo: z.strictObject({ id: madeSchema, name: madeSchema }).nullable(),
  stores: z.array(z.looseObject({ type: madeSchema })),
  relay: z.strictObject({ folder: madeSchema }),
});
type Config = z.infer<typeof looseConfigSchema>;

/** `items` in an order of `random`'s. */
const shuffled = <T>(random: Random, items: readonly T[]): T[] => {
  const left = [...items];
  const out: T[] = [];
  while (left.length > 0) out.push(...left.splice(random.below(left.length), 1));
  return out;
};

/** An absolute root, as a person gives it (slice-003a3, Design 1). */
const aRoot = (random: Random): Made => {
  const parts = Array.from({ length: 1 + random.below(4) }, () =>
    of(random, DASHED, 1 + random.below(10)),
  );
  return made(`/${parts.join("/")}`);
};

/** A config the schema takes: one store, two or three with a parity entry, ids distinct, a repo or none. */
const aConfig = (random: Random): Config => {
  const ids = new Set<Made>();
  while (ids.size < 4) ids.add(anId(random));
  const [sqliteId, evoluId, parityId, jsonId] = [...ids];
  const sqlite = {
    id: sqliteId,
    type: "sqlite",
    config: { file: "dalbo-db.sqlite" },
    version: aVersion(random),
  };
  const evolu = {
    id: evoluId,
    type: "evolu",
    config: { folder: "dalbo-db-evolu" },
    version: aVersion(random),
  };
  const parity = {
    id: parityId,
    type: "parity",
    config: { stores: random.below(2) === 0 ? [sqliteId, evoluId] : [evoluId, sqliteId] },
  };
  const json = {
    id: jsonId,
    type: JSONL_FS,
    config: { root: aRoot(random) },
    version: aVersion(random),
  };
  const kept = shuffled(random, [sqlite, evolu, json]).slice(0, 1 + random.below(3));
  const named = {
    ...parity,
    config: {
      stores: shuffled(
        random,
        kept.map((entry) => entry.id),
      ),
    },
  };
  const stores = kept.length === 1 ? kept : shuffled(random, [...kept, named]);
  return looseConfigSchema.parse({
    format: 1,
    repo: aRepo(random),
    stores,
    relay: { folder: "dalbo-db-relay" },
  });
};

/** Each a way to break a config that leaves its repo's id readable: the field it breaks, and how. */
const BREAKS: readonly ((config: Config, random: Random) => unknown)[] = [
  (config) => Reflect.deleteProperty(config, "relay"),
  (config) => Reflect.set(config, "extra", true),
  (config) => Reflect.set(config.stores[0] ?? {}, "id", "Ab"),
  (config) => Reflect.set(config.stores[0] ?? {}, "id", "1st"),
  (config, random) =>
    Reflect.set(
      config.stores.find((entry) => entry.type === "sqlite") ?? config.stores[0] ?? {},
      "config",
      {
        file: `../${of(random, LETTERS, 3)}/dalbo-db.sqlite`,
      },
    ),
  (config) => Reflect.set(config.stores.find((entry) => "version" in entry) ?? {}, "version", null),
  (config, random) =>
    Reflect.set(config.stores.find((entry) => "version" in entry) ?? {}, "version", {
      name: of(random, LETTERS, 8),
      hash: of(random, HEX, 64),
    }),
  (config) => {
    const first = config.stores[0];
    if (first !== undefined) config.stores.push(structuredClone(first));
  },
  (config) => {
    config.stores = config.stores.filter((entry) => entry.type === "parity");
  },
  (config) => {
    config.stores = config.stores.filter((entry) => entry.type !== "parity");
    const only = config.stores[0];
    if (config.stores.length === 1 && only !== undefined) config.stores.push(only);
  },
  (config) => Reflect.set(config, "relay", { folder: "elsewhere" }),
  (config, random) =>
    Reflect.set(
      config.stores.find((entry) => entry.type === JSONL_FS) ?? config.stores[0] ?? {},
      "config",
      {
        root: of(random, LETTERS, 1 + random.below(8)),
      },
    ),
  (config) => {
    const parity = config.stores.find((entry) => entry.type === "parity");
    const named: unknown = parity?.["config"];
    if (typeof named === "object" && named !== null) {
      const ids: unknown = Reflect.get(named, "stores");
      if (Array.isArray(ids)) Reflect.set(named, "stores", ids.slice(1));
    } else
      config.stores.push({
        ...structuredClone(config.stores[0] ?? { type: made("") }),
        id: "another",
      });
  },
];

/** dalbo's words: `<field>: <what's wrong>`, never zod's own text. */
const DALBO_LINE = /^(the file|[a-z][\w]*(\[\d+\]|\.[a-z]\w*)*): \S/u;
const ZODS_WORDS = /Invalid input|Expected|Received|invalid_type|too_small/u;

describe("P1, a config read back as written (property)", () => {
  it("reads every generated config back equal", () => {
    generated(300, (random) => {
      const config = aConfig(random);
      const read = readConfig(`${JSON.stringify(config, null, 2)}\n`);
      expect(read).toEqual({ is: "read", config, repoId: config.repo?.id ?? null });
    });
  });

  it("reads back equal each config written as init writes it, to a file", async () => {
    const folder = storeFolderSchema.parse(tempFolder("dalbo-p1-"));
    await generatedAsync(60, async (random) => {
      const config = storeConfigSchema.parse(aConfig(random));
      await writeConfig(folder, config);
      const read = readConfig(await readFile(join(folder, STORE_FILES.config), "utf8"));
      expect(read).toEqual({ is: "read", config, repoId: config.repo?.id ?? null });
    });
  });

  it("refuses each with one field broken, in dalbo's words, its repo still said", () => {
    generated(300, (random) => {
      const config = aConfig(random);
      const repoId = config.repo?.id ?? null;
      const breakIt = BREAKS[random.below(BREAKS.length)];
      breakIt?.(config, random);
      const read = readConfig(JSON.stringify(config, null, 2));
      expect(read.is).toBe("invalid");
      if (read.is !== "invalid") return;
      expect(read.repoId).toBe(repoId);
      expect(read.lines.length).toBeGreaterThan(0);
      for (const line of read.lines) {
        expect(line).toMatch(DALBO_LINE);
        expect(line).not.toMatch(ZODS_WORDS);
      }
    });
  });
});

describe("P1, the trio's parity entry (slice-003a3, property)", () => {
  it("refuses a parity entry that leaves a store out, naming it (slice-003a3, Design 6)", () => {
    generated(300, (random) => {
      const config = aConfig(random);
      const parity = config.stores.find((entry) => entry.type === "parity");
      const named: unknown = parity?.["config"];
      if (typeof named !== "object" || named === null) return;
      const listed: unknown = Reflect.get(named, "stores");
      const ids: readonly unknown[] = Array.isArray(listed) ? listed : [];
      if (ids.length < 3) return;
      const out: unknown = ids[0];
      Reflect.set(named, "stores", ids.slice(1));
      const read = readConfig(JSON.stringify(config, null, 2));
      expect(read.is).toBe("invalid");
      if (read.is !== "invalid") return;
      expect(read.lines).toContain(
        `stores: the parity entry names every store there is: not ${String(out)}`,
      );
    });
  });
});
