import { commandLine, envVar, lineBreak, message, value } from "@optique/core/message";
import type { ShownWords } from "dalbo-brands";
import type { Context } from "../../adapters/ports.ts";
import type { StoreConfig, StoreEntry, StoreId } from "../../facts/layout/config.ts";
import { storeIdSchema } from "../../facts/layout/config.ts";
import type { ConfigRead } from "../../facts/layout/configRead.ts";
import type { JudgedStore, OlderWhy, StoreVersion, Unknown } from "../../facts/layout/version.ts";
import { judge, judgedStoreOf, storesIn, toFillOf } from "../../facts/layout/version.ts";
import type { RepoId, StoreFolder, StoreKind } from "../../facts/storeWhere.ts";
import { STORE_FILES } from "../../facts/storeWhere.ts";
import { type CommandResult, failed, succeeded } from "../result.ts";

/**
 * A command's store judged, once, before anything opens it (slice-003a2c, Design 1; implementation,
 * "Judged once a command"): the repo, the config, `DALBO_STORE` against it, then each store the
 * command opens, and no other. What it gives is what the opens take.
 */

/** What judging gives a command: its store, judged, and which of the config's it opens. */
export interface Judging {
  readonly judged: JudgedStore;
  readonly kind: StoreKind;
}

/** Where a command judges, and as whom: from its `Place`. */
export interface JudgedWhere {
  readonly folder: StoreFolder;
  readonly repo: RepoId | null;
  readonly asMe: ShownWords;
  /** The clock, read only for a file to set aside, named by its time. */
  readonly now: () => number;
}

const NEWER_ADVICE =
  "a newer dalbo's, or a draft's: run dalbo from main's head, or move the store aside";

const wrongRepo = (
  folder: StoreFolder,
  name: string | undefined,
  holds: RepoId,
  repo: RepoId,
): CommandResult<never> =>
  failed(
    "STORE_WRONG_REPO",
    message`the store at ${value(folder)} is ${name ?? "another repo"}'s (${holds}), and this repo's id is ${repo}${lineBreak()}it was copied or renamed into this repo's place: move that folder aside`,
  );

const configInvalid = (folder: StoreFolder, lines: readonly string[]): CommandResult<never> =>
  failed(
    "STORE_CONFIG_INVALID",
    message`${value(`${folder}/${STORE_FILES.config}`)} isn't a store's config${lineBreak()}${lines.join("\n")}${lineBreak()}put it right: dalbo won't change it`,
  );

const unknownWords = (unknown: Unknown): string => {
  if ("migration" in unknown) return `its migration ${unknown.migration}`;
  return "format" in unknown
    ? `its config says format ${String(unknown.format)}`
    : `its config says a store of type ${unknown.storeType}`;
};

/**
 * The folder's config, or null when it has none; refused when it's another repo's, a newer
 * dalbo's or a mistake, another repo's first, whatever else it says (Design 1; cl-rp1's J).
 */
export const configIn = (
  config: ConfigRead,
  folder: StoreFolder,
  repo: RepoId | null,
): CommandResult<StoreConfig | null> => {
  if (config.is === "none") return succeeded(null);
  if (repo !== null && config.repoId !== null && config.repoId !== repo) {
    const name = config.is === "read" ? config.config.repo?.name : undefined;
    return wrongRepo(folder, name, config.repoId, repo);
  }
  if (config.is === "read") return succeeded(config.config);
  return config.is === "newer"
    ? failed(
        "STORE_DIVERGED",
        message`the store at ${value(folder)} is from a dalbo this one doesn't know: ${unknownWords(config.what)}${lineBreak()}${NEWER_ADVICE}`,
      )
    : configInvalid(folder, config.lines);
};

/** The store `DALBO_STORE` names by its id, or, unset, the `parity` entry or the one store there is. */
const entryFor = (
  ctx: Context,
  config: StoreConfig,
  folder: StoreFolder,
): CommandResult<StoreEntry> => {
  const set = ctx.env.store;
  const ids = config.stores.map((entry) => entry.id);
  const id = storeIdSchema.safeParse(set);
  const named =
    set === null
      ? (config.stores.find((entry) => entry.type === "parity") ?? config.stores[0])
      : config.stores.find((entry) => id.success && entry.id === id.data);
  return named === undefined
    ? failed(
        "VALUE_INVALID",
        message`${envVar("DALBO_STORE")}: ${String(set)} isn't a store ${value(`${folder}/${STORE_FILES.config}`)} names${lineBreak()}give ${ids.join(", ")}, or leave it unset`,
      )
    : succeeded(named);
};

/** The stores an entry opens, by their ids: the pair's both. */
const opensOf = (entry: StoreEntry): readonly StoreId[] =>
  entry.type === "parity" ? entry.config.stores : [entry.id];

/** A store's file or folder in the store folder, by its entry's id. */
const fileOf = (config: StoreConfig, id: StoreId): string => {
  const entry = config.stores.find((each) => each.id === id);
  return entry?.type === "evolu" ? STORE_FILES.evolu : STORE_FILES.sqlite;
};

const olderWords = (why: readonly OlderWhy[]): string =>
  why.map((each) => `${each.store} lacks ${each.missing.join(", ")}`).join("; ");

/** What's in a folder with no config, for `STORE_NOT_SET_UP`. */
const notSetUp = (found: readonly string[], { folder, asMe }: JudgedWhere): CommandResult<never> =>
  failed(
    "STORE_NOT_SET_UP",
    message`${value(folder)} has no ${STORE_FILES.config}, ${found.length === 0 ? "and no store" : `and it holds ${found.join(" and ")}, made by an older dalbo`}${lineBreak()}set it up: ${commandLine(`pnpm dalbo init${asMe}`)}`,
  );

/** Another dalbo held the folder's lock past the wait (choice 2). */
export const lockedRefusal = (folder: StoreFolder): CommandResult<never> =>
  failed(
    "STORE_LOCKED",
    message`another dalbo is making or migrating the store at ${value(folder)}${lineBreak()}run this again once it's done`,
  );

/** The config's stores, its pair left out. */
const storesOf = (config: StoreConfig): readonly StoreId[] =>
  config.stores.filter((entry) => entry.type !== "parity").map((entry) => entry.id);

/** A time in a file's name: `20261213T082200Z`. */
const stamp = (now: number): string =>
  new Date(now).toISOString().replaceAll(/[-:]/gu, "").replace(/\.\d+/u, "");

/** Where there's no store to fill from, and no backup yet (backups come with step 6). */
const NO_BACKUP = message`there's no backup${lineBreak()}or start with an empty store: move ${STORE_FILES.config} aside`;

/**
 * A store lost (Design 1): filled from the others by `facts copy`; Evolu's under new secrets, what a
 * relay holds under the old ones lost (cl-vk7's Q4); with none left to fill from, the backup named.
 */
const missingRefusal = (
  stores: readonly StoreId[],
  config: StoreConfig,
  { folder, asMe }: JudgedWhere,
): CommandResult<never> => {
  const files = stores.map((id) => fileOf(config, id));
  const lost = message`${files.join(" and ")} ${files.length === 1 ? "isn't" : "aren't"} in ${value(folder)}, and ${STORE_FILES.config} says it was made`;
  const copy = commandLine(`pnpm dalbo facts copy${asMe}`);
  if (storesOf(config).every((id) => stores.includes(id))) {
    return failed("STORE_MISSING", message`${lost}${lineBreak()}${NO_BACKUP}`);
  }
  return failed(
    "STORE_MISSING",
    files.includes(STORE_FILES.evolu)
      ? message`${lost}${lineBreak()}its secrets went with it, and no backup has them${lineBreak()}or fill it from the others under new secrets, what a relay holds under the old ones lost: ${copy}`
      : message`${lost}${lineBreak()}fill it from the others: ${copy}`,
  );
};

/** Each verdict but current, said as the design says it, with what to do. */
export const refusalFor = (
  version: Exclude<StoreVersion, { readonly is: "current" }>,
  config: StoreConfig,
  where: JudgedWhere,
): CommandResult<never> => {
  const { folder, asMe } = where;
  if (version.is === "older") {
    return failed(
      "STORE_OLDER",
      message`the store at ${value(folder)} was made by an older dalbo: ${olderWords(version.why)}${lineBreak()}bring it up to date, one store a run, the pair refused until both are: ${commandLine(version.why.map((each) => `DALBO_STORE=${each.store} pnpm dalbo facts migrate${asMe}`).join(", then "))}`,
    );
  }
  if (version.is === "diverged") {
    return failed(
      "STORE_DIVERGED",
      message`the store at ${value(folder)} is from a dalbo this one doesn't know: ${unknownWords(version.unknown)}${lineBreak()}${NEWER_ADVICE}`,
    );
  }
  if (version.is === "missing") return missingRefusal(version.stores, config, where);
  if (version.is === "unlisted") {
    return failed(
      "STORE_UNLISTED",
      message`${version.stores.map((type) => (type === "evolu" ? STORE_FILES.evolu : STORE_FILES.sqlite)).join(" and ")} is in ${value(folder)}, and ${STORE_FILES.config} doesn't name it${lineBreak()}put its entry back, or move it out of the folder`,
    );
  }
  if (version.is === "unreadable") {
    const file = `${folder}/${fileOf(config, version.store)}`;
    const aside = `mv "${file}" "${file}-aside-${stamp(where.now())}", then pnpm dalbo facts copy${asMe}`;
    return failed(
      "STORE_UNREADABLE",
      message`${value(file)} isn't a SQLite database: ${version.why}${lineBreak()}${storesOf(config).length === 1 ? NO_BACKUP : message`move it aside and fill it from the other store: ${commandLine(aside)}`}`,
    );
  }
  if (version.is === "not-set-up") return notSetUp(version.found, where);
  return version.is === "wrong-repo"
    ? wrongRepo(folder, undefined, version.holds, where.repo ?? version.holds)
    : configInvalid(folder, version.lines);
};

/** How `facts copy` finds the folder: one store, nothing to copy between; or judged, or to fill. */
export type CopyJudging =
  | { readonly is: "one" }
  | { readonly is: "judged"; readonly judged: JudgedStore }
  | { readonly is: "missing"; readonly judged: JudgedStore; readonly sqlite: boolean };

/**
 * The folder judged for `facts copy`, the pair's (choice 9): with one store there's nothing to copy
 * between, and nothing more is looked at; a store lost is filled, where every other command is
 * refused; any other trouble is refused as it is for them.
 */
export const judgedToCopy = async (
  ctx: Context,
  where: JudgedWhere,
): Promise<CommandResult<CopyJudging>> => {
  const seen = await ctx.facts.look(where.folder);
  const config = configIn(seen.config, where.folder, where.repo);
  if (!config.success) return config;
  const set = config.data;
  if (set === null) return notSetUp(storesIn(seen), where);
  const entry = entryFor(ctx, set, where.folder);
  if (!entry.success) return entry;
  if (entry.data.type !== "parity") return succeeded({ is: "one" });
  const version = judge(seen, ctx.facts.known, where.repo, opensOf(entry.data));
  if (version.is === "current") {
    return succeeded({ is: "judged", judged: judgedStoreOf(where.folder, version) });
  }
  if (version.is !== "missing" || storesOf(set).every((id) => version.stores.includes(id))) {
    return refusalFor(version, set, where);
  }
  const sqlite = version.stores.some((id) => fileOf(set, id) === STORE_FILES.sqlite);
  return succeeded({ is: "missing", judged: toFillOf(where.folder, version), sqlite });
};

/** Judges the folder for the command, once; refused as the first trouble says (Design 1). */
export const judgedFor = async (
  ctx: Context,
  where: JudgedWhere,
): Promise<CommandResult<Judging>> => {
  const seen = await ctx.facts.look(where.folder);
  const config = configIn(seen.config, where.folder, where.repo);
  if (!config.success) return config;
  if (config.data === null) return notSetUp(storesIn(seen), where);
  const entry = entryFor(ctx, config.data, where.folder);
  if (!entry.success) return entry;
  const version = judge(seen, ctx.facts.known, where.repo, opensOf(entry.data));
  return version.is === "current"
    ? succeeded({ judged: judgedStoreOf(where.folder, version), kind: entry.data.type })
    : refusalFor(version, config.data, where);
};
