import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import type { JsonRoot } from "dalbo-store-json";
import type { StoreProblem } from "#src/recording/trouble/trouble.contract.ts";
import {
  jsonRootOf,
  type Migration,
  type MigrationName,
  type StoreConfig,
  type StoreEntry,
  type StoreId,
  storesHeldBy,
} from "./config.ts";
import type { ConfigLine, ConfigRead, Newer } from "./configRead.ts";
import {
  type HeldStore,
  type RepoId,
  type StoreFolder,
  type StoreType,
  JSONL_FS,
} from "dalbo-facts";

/**
 * A store folder's version, judged from what was read of it, changing nothing (slice-003a2c, Design
 * 1). Pure: nothing of Node's or Evolu's (Design 5), so every case is a row of a table test.
 */

/** Why SQLite couldn't read a store's file, in its words, and whether it was waited for. */
export const sqliteWordsSchema = defaultBranded("SqliteWords", z.string().min(1)).schema();
export type SqliteWords = Inferred<typeof sqliteWordsSchema>;

/** A store's file as it was looked at, its inode, size and time: another, and it moved. */
export const fileStampSchema = defaultBranded("FileStamp", z.string().min(1)).schema();
export type FileStamp = Inferred<typeof fileStampSchema>;

/** Whether a store's files are there. */
type Presence = "absent" | "there";

/** What was read of a folder: the config, and whether each store is there, SQLite's own list. */
export interface StoreSeen {
  readonly config: ConfigRead;
  readonly sqlite:
    | "absent"
    | { readonly unreadable: SqliteWords; readonly problem: StoreProblem }
    | { readonly migrations: readonly Migration[] };
  readonly evolu: Presence;
  /** The JSON store's `<root>/store/`, at the root the config's `jsonl-fs` entry names (slice-003a3, part 4). */
  readonly [JSONL_FS]: Presence;
}

export type OlderWhy = {
  readonly why: "migrations";
  readonly store: StoreId;
  readonly missing: readonly MigrationName[];
};

/** What a newer dalbo, or a draft, wrote. */
export type Unknown = { readonly migration: MigrationName } | Newer;

export type StoreVersion =
  // no config; found may be none
  | { readonly is: "not-set-up"; readonly found: readonly StoreType[] }
  | { readonly is: "wrong-repo"; readonly holds: RepoId }
  | { readonly is: "config-invalid"; readonly lines: readonly ConfigLine[] }
  | { readonly is: "current" }
  | { readonly is: "older"; readonly why: readonly OlderWhy[] }
  | { readonly is: "diverged"; readonly unknown: Unknown }
  | {
      readonly is: "unreadable";
      readonly store: StoreId;
      readonly why: SqliteWords;
      readonly problem: StoreProblem;
    }
  // a version, and no file
  | { readonly is: "missing"; readonly stores: readonly StoreId[] }
  // there, and not in the config
  | { readonly is: "unlisted"; readonly stores: readonly StoreType[] };

type Opened = Extract<StoreEntry, { readonly type: "sqlite" | "evolu" | typeof JSONL_FS }>;

const same = (a: Migration, b: Migration): boolean => a.name === b.name && a.hash === b.hash;

/** A store's list against dalbo's: a prefix is older, the whole is current, anything else diverged. */
const listAgainst = (
  store: StoreId,
  list: readonly Migration[],
  known: readonly Migration[],
): StoreVersion => {
  const strange = list.find((migration, at) => {
    const ours = known[at];
    return ours === undefined || !same(migration, ours);
  });
  if (strange !== undefined) return { is: "diverged", unknown: { migration: strange.name } };
  if (list.length === known.length) return { is: "current" };
  const missing = known.slice(list.length).map((migration) => migration.name);
  return { is: "older", why: [{ why: "migrations", store, missing }] };
};

/** Evolu's version is the config's claim (cl-rp1's 6a): where it is in dalbo's list. */
const claimAgainst = (
  store: StoreId,
  claim: Migration,
  known: readonly Migration[],
): StoreVersion => {
  const at = known.findIndex((migration) => same(migration, claim));
  return at === -1
    ? { is: "diverged", unknown: { migration: claim.name } }
    : listAgainst(store, known.slice(0, at + 1), known);
};

const judgeOne = (entry: Opened, seen: StoreSeen, known: readonly Migration[]): StoreVersion => {
  // Evolu's and the JSON store's version are the config's claim (slice-003a3, cl-rp1's 3)
  if (entry.type === "evolu" || entry.type === JSONL_FS) {
    return seen[entry.type] === "absent"
      ? { is: "missing", stores: [entry.id] }
      : claimAgainst(entry.id, entry.version, known);
  }
  if (seen.sqlite === "absent") return { is: "missing", stores: [entry.id] };
  if ("unreadable" in seen.sqlite) {
    const { unreadable: why, problem } = seen.sqlite;
    return { is: "unreadable", store: entry.id, why, problem };
  }
  return listAgainst(entry.id, seen.sqlite.migrations, known);
};

/** The worst first: what's said is the first of these a judged store is (Design 1). */
const WORST: readonly StoreVersion["is"][] = [
  "wrong-repo",
  "diverged",
  "unreadable",
  "unlisted",
  "older",
  "missing",
  "current",
];

/** Two of the same kind are said together, so one run says every store that's older or missing. */
const together = (a: StoreVersion, b: StoreVersion): StoreVersion => {
  if (a.is === "older" && b.is === "older") return { is: "older", why: [...a.why, ...b.why] };
  if (a.is === "missing" && b.is === "missing") {
    return { is: "missing", stores: [...a.stores, ...b.stores] };
  }
  return WORST.indexOf(b.is) < WORST.indexOf(a.is) ? b : a;
};

/**
 * The stores in a folder, by their type: a file or folder there, whether or not it reads. The JSON
 * store is looked for only where a config names its root, so it's never found unlisted.
 */
export const storesIn = (seen: StoreSeen): readonly StoreType[] => {
  const found: StoreType[] = [];
  if (seen.sqlite !== "absent") found.push("sqlite");
  if (seen.evolu !== "absent") found.push("evolu");
  if (seen[JSONL_FS] !== "absent") found.push(JSONL_FS);
  return found;
};

/**
 * Judges a folder for a command that opens `opens` (Design 1: the stores it opens, and no other),
 * against this dalbo's migrations, `known`, for the repo `repo` (null under `TEST_DALBO_STORE_DIR`,
 * where it isn't checked). Another repo's is said first, whatever else the file says (cl-rp1's J);
 * a folder with no config is judged no further; a store there and not in the config is unlisted,
 * whichever the command opens.
 */
export const judge = (
  seen: StoreSeen,
  known: readonly Migration[],
  repo: RepoId | null,
  opens: readonly StoreId[],
): StoreVersion => {
  const { config } = seen;
  if (config.is === "none") return { is: "not-set-up", found: storesIn(seen) };
  if (repo !== null && config.repoId !== null && config.repoId !== repo) {
    return { is: "wrong-repo", holds: config.repoId };
  }
  if (config.is === "newer") return { is: "diverged", unknown: config.what };
  if (config.is === "invalid") return { is: "config-invalid", lines: config.lines };
  const entries = config.config.stores.filter((entry): entry is Opened => entry.type !== "parity");
  const listed: readonly StoreType[] = entries.map((entry) => entry.type);
  const unlisted = storesIn(seen).filter((type) => !listed.includes(type));
  const judged = entries
    .filter((entry) => opens.includes(entry.id))
    .map((entry) => judgeOne(entry, seen, known));
  const start: StoreVersion =
    unlisted.length === 0 ? { is: "current" } : { is: "unlisted", stores: unlisted };
  return judged.reduce((sofar, next) => together(sofar, next), start);
};

/**
 * A store folder judged current for the stores a command opens: what the opens take in place of a
 * folder, so none is opened unjudged (implementation, choice 5). A class with a private field, so
 * an object shaped like one isn't one; only `judgedStoreOf` makes one.
 */
class Judged {
  readonly #folder: StoreFolder;
  readonly #jsonRoot: JsonRoot | null;
  readonly #holds: readonly HeldStore[];

  constructor(folder: StoreFolder, config: StoreConfig | null) {
    this.#folder = folder;
    this.#holds = config === null ? [] : storesHeldBy(config);
    this.#jsonRoot = config === null ? null : jsonRootOf(config);
  }

  get folder(): StoreFolder {
    return this.#folder;
  }

  /**
   * The JSON store's root, as the config judged names it, or null with no `jsonl-fs` entry: so the JSON
   * store is never opened at a root that wasn't judged (slice-003a3, chosen 9).
   */
  get jsonRoot(): JsonRoot | null {
    return this.#jsonRoot;
  }

  /** The stores the config judged holds, one, or the two or three `parity` is over; none with no config. */
  get holds(): readonly HeldStore[] {
    return this.#holds;
  }
}

export type JudgedStore = Judged;

/**
 * A store dalbo has just made, current by its making: `facts copy`'s filling (choice 9), and
 * `import`'s; with the config it's made under, or none yet.
 */
export const madeStoreOf = (folder: StoreFolder, config: StoreConfig | null): JudgedStore =>
  new Judged(folder, config);

/**
 * A folder whose one trouble is a store lost, judged for `facts copy`, which fills it (choice 9):
 * the stores there are current, and Evolu's folder lost is made again as it opens.
 */
export const toFillOf = (
  folder: StoreFolder,
  _missing: Extract<StoreVersion, { readonly is: "missing" }>,
  config: StoreConfig,
): JudgedStore => new Judged(folder, config);

/** The folder as a judged store: given only for a version judged current, which the type holds. */
export const judgedStoreOf = (
  folder: StoreFolder,
  _current: Extract<StoreVersion, { readonly is: "current" }>,
  config: StoreConfig,
): JudgedStore => new Judged(folder, config);
