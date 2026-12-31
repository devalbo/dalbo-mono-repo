import type { z } from "zod";
import { type ListFound, listFoundSchema, type Migration } from "dalbo-store-interface";
import { VERSION_1 } from "dalbo-store-sqlite/shared-test";
import { type StoreConfig, storeConfigSchema } from "#src/facts/layout/config.ts";
import { readConfig } from "#src/facts/layout/configRead.ts";
import type { StoreSeen } from "#src/facts/layout/version.ts";
import { JSONL_FS } from "dalbo-facts";

export const newest = VERSION_1.at(-1);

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

export const THIS_REPO = { id: "a5e9d7879587", name: "dalbo-mono-repo" };

/**
 * A config as `init` would write it, for the stores given, in `repo` and at `version`: `newest`, version
 * 1's newest migration, is the one the fakes know as theirs; the real dalbo's is `VERSION_4`'s.
 */
export const configOf = (
  stores: Held,
  repo: z.input<typeof storeConfigSchema>["repo"],
  version: Migration | undefined,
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

/** A config a test changes: an entry may be at a version its list doesn't have, and it of a newer dalbo's format. */
interface Changed extends Omit<StoreConfig, "stores" | "format"> {
  readonly format: 1 | 2;
  readonly stores: readonly Pick<StoreConfig["stores"][number], "id" | "type" | "config">[];
}

/** `config` as it's read back from its file. */
export const readBack = (config: Changed): StoreSeen["config"] =>
  readConfig(JSON.stringify(config));

const isRecord = (value: unknown): value is Record<PropertyKey, unknown> =>
  typeof value === "object" && value !== null;

/** The same, as plain data, to break a field of for a test. */
export const rawConfigOf = (stores: Held): Record<PropertyKey, unknown> => {
  const raw: unknown = JSON.parse(JSON.stringify(configOf(stores, THIS_REPO, newest)));
  if (!isRecord(raw)) throw new Error("a config is an object");
  return raw;
};

/** Leaves a field out, where `changed` is given it. */
export const LEFT_OUT = Symbol("left out");

/** A config with one field changed or left out, by its path: `["stores", 0, "id"]`. */
export const changed = (
  stores: Held,
  path: readonly PropertyKey[],
  value: unknown,
): Record<PropertyKey, unknown> => {
  const raw = rawConfigOf(stores);
  const parent = path
    .slice(0, -1)
    .reduce<unknown>((at, part) => (isRecord(at) ? at[part] : at), raw);
  const last = path.at(-1);
  if (!isRecord(parent) || last === undefined)
    throw new Error(`no field at ${path.map(String).join(".")}`);
  if (value === LEFT_OUT) Reflect.deleteProperty(parent, last);
  else parent[last] = value;
  return raw;
};

/** The fake repo: its first commit's start, as the fake `Code` gives it, and its package's name. */
export const FAKE_REPO = { id: "0123456789ab", name: "dalbo-mono-repo" };

/** A folder as a test has it: what `look` sees, and SQLite's own list where it isn't what the config says (slice-062). */
export interface FolderSeen extends StoreSeen {
  readonly list?: ListFound;
}

/** SQLite's own list, found: none of dalbo's where there's nothing in it. */
export const listOf = (migrations: readonly Migration[]): ListFound =>
  migrations.length === 0 ? { is: "none" } : { is: "list", migrations };

/** A file SQLite can't read. */
export const UNREADABLE = listFoundSchema.parse({
  is: "unreadable",
  why: "file is not a database",
  problem: { is: "sqlite", number: 26 },
});

/** The pair, set up at version 1 for the fake repo: what most commands' tests run on. */
export const SET_UP: StoreSeen = {
  config: readConfig(JSON.stringify(configOf("parity", FAKE_REPO, newest))),
  sqlite: "there",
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
