import type { Migration, StoreConfig } from "../../src/facts/layout/config.ts";
import { migrationSchema, storeConfigSchema } from "../../src/facts/layout/config.ts";
import { readConfig } from "../../src/facts/layout/configRead.ts";
import type { StoreSeen } from "../../src/facts/layout/version.ts";
import { JSONL_FS } from "../../src/facts/storeWhere.ts";

/**
 * Version 1's five migrations, by name and hash, as drizzle reads them: what the tests judge against,
 * pinned so a migration added later doesn't move them (slice-003a2c's verification, "version 1").
 */
export const VERSION_1: readonly Migration[] = [
  ["20261206015751_facts", "869c136370728765ec78a6b5553a4f162a3efb28f1a87e62c2de4874ff9e3fa5"],
  ["20261206040501_facts", "0e3c58c54ce79f8f52ca44192d41da42eb86f4eaf60dcbf94b653ed54e5c3245"],
  ["20261206042022_facts", "407bc91f56ef49d7dbfab050cc64500ced00e78d876209ac20062a433e5857bb"],
  ["20261206052526_facts", "1c902d81765b77b1ac9652ad8df71a01bf5b2f5839421846b81d38758a61247f"],
  ["20261206171733_facts", "8551454e4fe7b33f2bacf2620b59de46313cc8b1b66f5c0c790c72c10ba9c3cc"],
].map(([name, hash]) => migrationSchema.parse({ name, hash }));

/**
 * This dalbo's migrations (slice-003a2a): version 1's five, then the sixth, which drops version 1's
 * tables and makes the 36 kinds'. Pinned as version 1's are.
 */
export const VERSION_2: readonly Migration[] = [
  ...VERSION_1,
  migrationSchema.parse({
    name: "20261214020800_facts",
    hash: "f9ac036f1c2a046de03803524fb90361a1585a034b9d84c7dc3c1275962b5952",
  }),
];

/**
 * This dalbo's migrations since slice-012c: version 2's six, then the seventh, which puts
 * `slikRelatesTo` in place of `slikAnswers` and `slikWritten.replacesSlikId`. Pinned as the others.
 */
export const VERSION_3: readonly Migration[] = [
  ...VERSION_2,
  migrationSchema.parse({
    name: "20261220162356_facts",
    hash: "054dc3ea86285af498a3b62a8773b4e498375eb303adf441509aaa14d24da451",
  }),
];

/**
 * This dalbo's migrations since slice-033a: version 3's seven, then the eighth, which lets a measure
 * be dalbo's own, `measuredBy` `dalbo`, and a `percent`. Pinned as the others.
 */
export const VERSION_4: readonly Migration[] = [
  ...VERSION_3,
  migrationSchema.parse({
    name: "20261222200353_facts",
    hash: "4efa8e1bc77d20bfda89a93aeb847a7a3dedf439236d7553719ec811f358b60a",
  }),
];

const newest = VERSION_1.at(-1);

const sqlite = {
  id: "sqlite",
  type: "sqlite",
  config: { file: "dalbo-db.sqlite" },
  version: newest,
};
const evolu = { id: "evolu", type: "evolu", config: { folder: "dalbo-db-evolu" }, version: newest };
const parity = { id: "parity", type: "parity", config: { stores: ["sqlite", "evolu"] } };
const json = {
  id: JSONL_FS,
  type: JSONL_FS,
  config: { root: "/records/docs/dalbo/system-of-record" },
};
const trio = { ...parity, config: { stores: ["sqlite", "evolu", JSONL_FS] } };

/** The stores a test's config holds: one, the pair, or the trio (slice-003a3, Design 5). */
export type Held = "sqlite" | "evolu" | typeof JSONL_FS | "parity" | "trio";

const THIS_REPO = { id: "a5e9d7879587", name: "dalbo-mono-repo" };

/**
 * A config as `init` would write it, for the stores given; this repo's, unless `repo` says. At
 * version 1's newest migration, which the fakes know as theirs, unless `version` says: the real
 * dalbo's is `VERSION_4`'s.
 */
export const configOf = (
  stores: Held,
  repo: { readonly id: string; readonly name: string } | null = THIS_REPO,
  version: Migration | undefined = newest,
): StoreConfig =>
  storeConfigSchema.parse({
    format: 1,
    repo,
    stores: {
      sqlite: [{ ...sqlite, version }],
      evolu: [{ ...evolu, version }],
      [JSONL_FS]: [{ ...json, version }],
      parity: [{ ...sqlite, version }, { ...evolu, version }, parity],
      trio: [{ ...sqlite, version }, { ...evolu, version }, { ...json, version }, trio],
    }[stores],
    relay: { folder: "dalbo-db-relay" },
  });

const isRecord = (value: unknown): value is Record<PropertyKey, unknown> =>
  typeof value === "object" && value !== null;

/** The same, as plain data, to break a field of for a test. */
export const rawConfigOf = (stores: Held): Record<PropertyKey, unknown> => {
  const raw: unknown = JSON.parse(JSON.stringify(configOf(stores)));
  if (!isRecord(raw)) throw new Error("a config is an object");
  return raw;
};

/** Leaves a field out, where `changed` is given it. */
export const LEFT_OUT = Symbol("left out");

/** A config with one field changed or left out, by its path: `["stores", 0, "id"]`. */
export const changed = (
  stores: Held,
  path: readonly (string | number)[],
  value: unknown,
): Record<PropertyKey, unknown> => {
  const raw = rawConfigOf(stores);
  const parent = path
    .slice(0, -1)
    .reduce<unknown>((at, part) => (isRecord(at) ? at[part] : at), raw);
  const last = path.at(-1);
  if (!isRecord(parent) || last === undefined) throw new Error(`no field at ${path.join(".")}`);
  if (value === LEFT_OUT) Reflect.deleteProperty(parent, last);
  else parent[last] = value;
  return raw;
};

/** The fake repo: its first commit's start, as the fake `Code` gives it, and its package's name. */
export const FAKE_REPO = { id: "0123456789ab", name: "dalbo-mono-repo" };

/** The pair, set up at version 1 for the fake repo: what most commands' tests run on. */
export const SET_UP: StoreSeen = {
  config: readConfig(JSON.stringify(configOf("parity", FAKE_REPO))),
  sqlite: { migrations: VERSION_1 },
  evolu: "there",
  [JSONL_FS]: "absent",
};

/** No store folder yet: no config, no store (moved from `fakeLayout.ts` at slice-022b, its limit). */
export const NOTHING: StoreSeen = {
  config: { is: "none" },
  sqlite: "absent",
  evolu: "absent",
  [JSONL_FS]: "absent",
};
