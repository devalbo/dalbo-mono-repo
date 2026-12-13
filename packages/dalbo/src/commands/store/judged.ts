import { commandLine, envVar, lineBreak, message, value } from "@optique/core/message";
import type { ShownWords } from "dalbo-brands";
import type { Context } from "../../adapters/ports.ts";
import type { StoreConfig, StoreEntry, StoreId } from "../../facts/layout/config.ts";
import { storeIdSchema } from "../../facts/layout/config.ts";
import type { ConfigRead } from "../../facts/layout/configRead.ts";
import type { JudgedStore, OlderWhy, StoreVersion, Unknown } from "../../facts/layout/version.ts";
import { judge, judgedStoreOf, storesIn } from "../../facts/layout/version.ts";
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
  if (version.is === "missing") {
    return failed(
      "STORE_MISSING",
      message`${version.stores.map((id) => fileOf(config, id)).join(" and ")} isn't in ${value(folder)}, and ${STORE_FILES.config} says it was made${lineBreak()}fill it from the others: ${commandLine(`pnpm dalbo facts copy${asMe}`)}`,
    );
  }
  if (version.is === "unlisted") {
    return failed(
      "STORE_UNLISTED",
      message`${version.stores.map((type) => (type === "evolu" ? STORE_FILES.evolu : STORE_FILES.sqlite)).join(" and ")} is in ${value(folder)}, and ${STORE_FILES.config} doesn't name it${lineBreak()}put its entry back, or move it out of the folder`,
    );
  }
  if (version.is === "unreadable") {
    return failed(
      "STORE_UNREADABLE",
      message`${value(`${folder}/${fileOf(config, version.store)}`)} isn't a SQLite database: ${version.why}${lineBreak()}move it aside and fill it from the other store, then: ${commandLine(`pnpm dalbo facts copy${asMe}`)}`,
    );
  }
  if (version.is === "not-set-up") return notSetUp(version.found, where);
  return version.is === "wrong-repo"
    ? wrongRepo(folder, undefined, version.holds, where.repo ?? version.holds)
    : configInvalid(folder, version.lines);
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
