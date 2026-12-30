import type {
  ListDiffers,
  Migration,
  MigrationName,
  StoreProblem,
  StoreSaid,
} from "dalbo-store-interface";
import {
  jsonRootOf,
  type StoreConfig,
  type StoreEntry,
  type StoreId,
  storesHeldBy,
} from "./config.ts";
import type { ConfigLine, ConfigRead, Newer } from "./configRead.ts";
import { FIRST_BROUGHT_UP } from "#src/facts/migrating/steps.ts";
import {
  type HeldStore,
  type RepoId,
  type StoreFolder,
  type StoreType,
  JSONL_FS,
  type JsonRoot,
} from "dalbo-facts";

/**
 * A store folder's version, judged from what was read of it, changing nothing (slice-003a2c, Design
 * 1). Pure: nothing of Node's or Evolu's (Design 5), so every case is a row of a table test.
 */

/** Whether a store's files are there. */
type Presence = "absent" | "there";

/** What was read of a folder: the config, and whether each store is there. No store's opened to say so (slice-062, Design 1). */
export interface StoreSeen {
  readonly config: ConfigRead;
  readonly sqlite: Presence;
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
      readonly why: StoreSaid;
      readonly problem: StoreProblem;
    }
  // a file, and none of dalbo's lists in it: an empty one, or somebody else's
  | { readonly is: "not-dalbos"; readonly store: StoreId }
  // a version, and no file
  | { readonly is: "missing"; readonly stores: readonly StoreId[] }
  // there, and not in the config
  | { readonly is: "unlisted"; readonly stores: readonly StoreType[] };

type Opened = Extract<StoreEntry, { readonly type: "sqlite" | "evolu" | typeof JSONL_FS }>;

const same = (a: Migration, b: Migration): boolean => a.name === b.name && a.hash === b.hash;

type Older = Extract<StoreVersion, { readonly is: "older" }>;
/** Any verdict a store is refused for. */
type NotCurrent = Exclude<StoreVersion, { readonly is: "current" }>;

/** A store behind this dalbo, by the migrations it lacks. */
const olderBy = (store: StoreId, missing: readonly MigrationName[]): Older => ({
  is: "older",
  why: [{ why: "migrations", store, missing }],
});

/** A store's version is the config's claim, for all three alike (slice-062, Design 1): where it is in dalbo's list. */
const claimAgainst = (
  store: StoreId,
  claim: Migration,
  known: readonly Migration[],
): StoreVersion => {
  const at = known.findIndex((migration) => same(migration, claim));
  if (at === -1) return { is: "diverged", unknown: { migration: claim.name } };
  const missing = known.slice(at + 1).map(({ name }) => name);
  return missing.length === 0 ? { is: "current" } : olderBy(store, missing);
};

/** A store whose own list, asked as it was opened, read or written, isn't this dalbo's (slice-062, Design 4). */
export const versionFound = (store: StoreId, differs: ListDiffers): NotCurrent => {
  switch (differs.is) {
    case "older":
      return olderBy(store, differs.missing);
    case "diverged":
      return { is: "diverged", unknown: { migration: differs.unknown } };
    case "missing":
      return differs.found === "none"
        ? { is: "not-dalbos", store }
        : { is: "missing", stores: [store] };
    case "unreadable":
      return { is: "unreadable", store, why: differs.why, problem: differs.problem };
  }
};

/** Whether one of its stores is from before the first migration that this dalbo brings a store up from: only an older dalbo can (slice-062h, Design 7). */
export const isTooOld = (version: StoreVersion): boolean =>
  version.is === "older" && version.why.some(({ missing }) => missing.includes(FIRST_BROUGHT_UP));

/** One that isn't there is missing; but for one that's too old, which an older dalbo may have been stopped as it moved, and only that one can finish. */
const judgeOne = (entry: Opened, seen: StoreSeen, known: readonly Migration[]): StoreVersion => {
  const version = claimAgainst(entry.id, entry.version, known);
  return seen[entry.type] === "absent" && !isTooOld(version)
    ? { is: "missing", stores: [entry.id] }
    : version;
};

/** The worst first: what's said is the first of these a judged store is (Design 1). */
const WORST: readonly StoreVersion["is"][] = [
  "wrong-repo",
  "diverged",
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
